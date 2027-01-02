// Checks for app/api/register/route.ts's adult/youth tracks and the
// registration email. No test framework is installed, so this is a plain
// Node script:
//
//   node scripts/check-register-route.mjs
//
// Drives the real POST handler with a fake Stripe client and a fake fetch
// standing in for the Sheets webhook and Resend; nothing leaves the process.
// Exits 1 if any check fails.
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const FAKE_STRIPE_MODULE = "data:text/javascript,export const getStripeClient = () => globalThis.__fakeStripe;";
const FAKE_SUPABASE_MODULE = "data:text/javascript,export const createServiceClient = () => globalThis.__fakeSupabase();";
// The real after() only works inside a Next.js request: run the work once the
// current turn is over and keep its promise.
const NEXT_SERVER_URL = pathToFileURL(path.join(root, "node_modules/next/server.js")).href;
const FAKE_NEXT_SERVER = `data:text/javascript,import next from "${NEXT_SERVER_URL}"; export const NextResponse = next.NextResponse; export const after = (task) => globalThis.__after(task);`;
const afterWork = [];
globalThis.__after = (task) => { afterWork.push(new Promise((r) => setTimeout(r, 0)).then(task)); };
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server" && context.parentURL?.endsWith("/api/register/route.ts")) return { url: FAKE_NEXT_SERVER, shortCircuit: true };
    if (specifier === "@/lib/stripe") return { url: FAKE_STRIPE_MODULE, shortCircuit: true };
    if (specifier === "@/lib/supabase/server") return { url: FAKE_SUPABASE_MODULE, shortCircuit: true };
    if (specifier === "next/server" || specifier === "next/headers") return next(`${specifier}.js`, context);
    // Next's bundler provides "server-only"; plain Node has no such package.
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    let target = null;
    if (specifier.startsWith("@/")) target = path.join(root, specifier.slice(2));
    else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !path.extname(specifier)) {
      target = path.join(path.dirname(new URL(context.parentURL).pathname.replace(/^\/(\w:)/, "$1")), specifier);
    }
    if (target && !path.extname(target) && existsSync(`${target}.ts`)) {
      return next(pathToFileURL(`${target}.ts`).href, context);
    }
    return next(specifier, context);
  },
});

const SHEETS_URL = "https://sheets.invalid/hook";
process.env.SHEETS_WEBHOOK = SHEETS_URL;
process.env.RESEND_API_KEY = "re_check_script_only";
process.env.REGISTRATION_SIGNING_SECRET = "check-script-only-secret";
delete process.env.SHEETS_WEBHOOK_SECRET;
delete process.env.STRIPE_SECRET_KEY;
process.env.SUPABASE_SERVICE_ROLE_KEY = "check-script-only";

// Fake service-role client: records every insert / upsert by table, and
// every delete with its filter. dbFailTable makes that table's writes fail
// with an error code.
const dbWrites = [];
const dbDeletes = [];
let dbFailTable = null;
// What a read of checkin_people finds: rows, or an error code.
let dbPeople = [];
let dbReadError = null;
let dbReadHangs = false; // only an abort ends the read
globalThis.__fakeSupabase = () => ({
  from: (table) => {
    const write = (rows) => ({
      abortSignal: async () => {
        if (table === dbFailTable) return { error: { code: "42P01", message: "would echo values" } };
        dbWrites.push({ table, rows });
        return { error: null };
      },
    });
    const del = () => ({
      eq: (col, val) => ({ abortSignal: async () => { dbDeletes.push({ table, col, val }); return { error: null }; } }),
    });
    // Reads * the way PostgREST does: as "anything", like %.
    const select = () => ({ eq: (_col, year) => ({ ilike: (col, pattern) => ({ abortSignal: async (signal) => {
      if (dbReadHangs) await new Promise((_, reject) => {
        const giveUp = setTimeout(() => reject(new Error("never aborted")), 1000);
        signal.addEventListener("abort", () => { clearTimeout(giveUp); reject(signal.reason); });
      });
      if (dbReadError) return { data: null, error: { code: dbReadError } };
      const source = pattern.replace(/\\(.)|([*%])|(_)|([^])/g, (_m, esc, any, one, lit) => any ? ".*" : one ? "." : `\\u${(esc ?? lit).charCodeAt(0).toString(16).padStart(4, "0")}`);
      return { data: dbPeople.filter((p) => p.year === year && new RegExp(`^${source}$`, "i").test(p[col])), error: null };
    } }) }) });
    return { insert: write, upsert: write, delete: del, select };
  },
});
const careRowsWritten = () => dbWrites.filter((w) => w.table === "child_care_details").flatMap((w) => w.rows);

const created = [];
let stripeDown = false; // true: sessions.create throws, like a Stripe outage
let stripeError = null; // what it throws, when set
globalThis.__fakeStripe = {
  checkout: { sessions: { create: async (params) => {
    if (stripeDown) throw stripeError ?? new Error("fake Stripe outage");
    created.push(params); return { id: `cs_test_${created.length}`, url: "https://checkout.invalid/s" };
  } } },
};
const rows = [];
const emails = []; // every Resend send attempt, failed ones included
let resendFailure = null; // null | "error" (Resend answers 500) | "throw" (network failure)
// "ok" | "slow" (answers after 60ms) | "refuse" (HTTP 200, ok: false) | "half" (refuses Kid Age22) | "hang" (only an abort ends it) | "late" (saves the row, then the connection drops)
let sheetMode = "ok";
let turnstileCodes = null; // Cloudflare's error codes for a refused token
const realFetchDelay = (ms) => new Promise((r) => setTimeout(r, ms));
globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  if (url === SHEETS_URL) {
    const row = JSON.parse(init.body);
    if (sheetMode === "slow") await realFetchDelay(60);
    if (sheetMode === "hang") {
      await new Promise((_, reject) => {
        // Give up after 1s so a missing bound fails the check instead of stalling the script.
        const giveUp = setTimeout(() => reject(new Error("never aborted")), 1000);
        init.signal?.addEventListener("abort", () => { clearTimeout(giveUp); reject(init.signal.reason); });
      });
    }
    if (sheetMode === "refuse" || (sheetMode === "half" && row.Name === "Kid Age22")) return Response.json({ ok: false, error: "fake refusal" });
    rows.push(row);
    if (sheetMode === "late" && !/^NOT REGISTERED/.test(row.Status)) throw new Error("fake dropped connection");
    return Response.json({ ok: true });
  }
  if (url.startsWith("https://challenges.cloudflare.com/")) return Response.json({ success: false, "error-codes": turnstileCodes });
  if (url.startsWith("https://api.resend.com/")) {
    emails.push(JSON.parse(init.body));
    if (resendFailure === "throw") throw new Error("fake network failure");
    if (resendFailure === "error") return Response.json({ name: "application_error", message: "fake" }, { status: 500 });
    return Response.json({ id: "email_1" });
  }
  throw new Error(`unexpected fetch ${url}`);
};

const { POST } = await import("../app/api/register/route.ts");
const { FORM_HEADER } = await import("../lib/spam.ts");
const { openRegistrationToken } = await import("../lib/registrationToken.ts");
const { resolveRegistrationConfirmation } = await import("../lib/registrationConfirmation.ts");
const { decodeSummary, unchunkFromMetadata, STRIPE_METADATA_MAX_KEYS } = await import("../lib/checkoutSummary.ts");
const { sendRegistrationConfirmationEmail } = await import("../lib/registrationEmail.ts");
const { checkinCodesFor, isWellFormedCheckinCode } = await import("../lib/checkinCode.ts");
const lastColumn = (row) => Object.keys(row ?? {}).filter((k) => k !== "formName" && k !== "secret").at(-1);
// The person's (escaped) name row, then directly a row of its own holding
// their large "Check-in code" block.
const codeBesideName = (html, name, code) =>
  new RegExp(`>${name}</td><td[^>]*>[^<]*</td></tr><tr><td[^>]*><div[^>]*>Check-in code</div><div[^>]*>${code}</div>`).test(html ?? "");

let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
}
// logToSheet and the free youth confirmation email are fire-and-forget, so
// the email gets a longer wait.
const settle = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const settleEmail = () => settle(300);
const recipients = (e) => [].concat(e.to);
const tokenOf = (res) => new URL(res.body.checkoutUrl ?? "http://x/").searchParams.get("t") ?? "";

let ip = 0; // a fresh rate-limit bucket per request
async function post(body, { header = true, from = `10.0.0.${++ip}`, raw } = {}) {
  const headers = { "content-type": "application/json", "x-real-ip": from };
  if (header) headers[FORM_HEADER] = "1";
  const res = await POST(new Request("http://localhost/api/register", { method: "POST", headers, body: raw ?? JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
}

const adult = (category) => ({
  registrationType: "individual", churchName: "CAC Example", contactName: "A Adult", contactEmail: "a@example.com",
  contactPhone: "4435550100", dccZone: "Zone 3", registrants: [{ firstName: "A", lastName: "Adult", category, meals: ["tue_lunch"] }],
});
const adultPerson = (i, extra = {}) => ({ firstName: "Adult", lastName: `Person${i}`, category: "adult", meals: ["tue_lunch", "fri_dinner"], ...extra });
const adultBody = (registrants, extra = {}) => ({
  track: "adult", registrationType: "individual", churchName: null, contactName: "A Adult", contactEmail: "a@example.com",
  contactPhone: "4435550100", dccZone: "Zone 3", registrants, ...extra,
});
const youth = (registrants, extra = {}) => ({
  track: "youth", contactName: "Parent Name", contactEmail: "parent@example.com", contactPhone: "(443) 555-0100",
  churchName: "CAC Example", youthLeaderName: "Leader", dccZone: "Zone 1", guardianConfirmed: true, registrants,
  childCare: familyCare(), ...extra,
});
// Children 12 and under carry care details (lib/childCare.ts). The marker
// strings must never reach a sheet row, an email, Stripe or the URL token.
const CARE_MARKERS = ["SesameCARE", "AsthmaCARE", "InhalerCARE", "AuntieCARE", "PickupCARE"];
const childCare = (extra = {}) => ({
  hasAllergies: true, allergies: [{ type: "food", name: "SesameCARE", severity: "severe" }],
  medicalNotes: "AsthmaCARE", medications: "InhalerCARE", dietaryNeeds: "", specialNeeds: "", photoConsent: true, ...extra,
});
function familyCare(extra = {}) {
  return { emergencyName: "AuntieCARE", emergencyPhone: "443-555-0199", emergencyRelationship: "Aunt",
    pickups: [{ name: "PickupCARE", phone: "443-555-0123" }], consent: true, ...extra };
}
const kid = (age, extra = {}) => ({
  firstName: "Kid", lastName: `Age${age}`, age, meals: ["tue_lunch", "fri_dinner"],
  ...(typeof age === "number" && age >= 1 && age <= 12 ? { care: childCare() } : {}), ...extra,
});

// Adult track accepts category "adult" only.
for (const c of ["child", "young_adult"]) {
  const r = await post(adult(c));
  check(`adult track rejects category ${c} with 400`, r.status === 400 && /under 30/.test(r.body.error));
}
const adultTrackExplicit = await post({ ...adult("child"), track: "adult" });
check("explicit track 'adult' rejects category child", adultTrackExplicit.status === 400);
check("unknown track rejected", (await post({ ...adult("adult"), track: "kids" })).status === 400);

// Adult DCC / Zone, meals and allergies: validated on the server.
created.length = 0;
for (const [label, body] of [
  ["missing DCC / Zone", adultBody([adultPerson(1)], { dccZone: undefined })],
  ["blank DCC / Zone", adultBody([adultPerson(1)], { dccZone: "   " })],
  ["over-long DCC / Zone", adultBody([adultPerson(1)], { dccZone: "D".repeat(121) })],
]) {
  const r = await post(body);
  check(`adult ${label} rejected with 400`, r.status === 400 && /DCC . Zone|characters or fewer/.test(r.body.error ?? ""));
}
check("adult group without DCC / Zone rejected too",
  (await post(adultBody([adultPerson(1)], { registrationType: "group", churchName: "CAC X", dccZone: "" }))).status === 400);
check("adult individual with no meal choice rejected with 400",
  /choose at least one meal/.test((await post(adultBody([adultPerson(1, { meals: [] })]))).body.error ?? ""));
check("adult individual with meals and noMeals both rejected",
  (await post(adultBody([adultPerson(1, { noMeals: true })]))).status === 400);
check("adult individual unknown meal slot rejected", (await post(adultBody([adultPerson(1, { meals: ["sat_breakfast"] })]))).status === 400);
check("adult individual allergies over 200 chars rejected",
  /200 characters/.test((await post(adultBody([adultPerson(1, { allergies: "A".repeat(201) })]))).body.error ?? ""));
check("rejected adult requests create no Stripe session", created.length === 0);

// Paid adult individual: zone, meals and allergies travel in the summary; price and fee unchanged.
created.length = 0;
const adultPaid = await post(adultBody([adultPerson(1, { allergies: "  Gluten  " }), adultPerson(2, { meals: [], noMeals: true })], { dccZone: "  Zone 3  " }));
const adultParams = created[0];
const adultMeta = decodeSummary(unchunkFromMetadata(adultParams?.metadata, "d"));
check("paid adult individual reaches Stripe with zone, meals and trimmed allergies in the summary",
  adultPaid.status === 200 && adultMeta?.dcc === "Zone 3" && adultMeta.registrants[0].m === 129 &&
  adultMeta.registrants[0].l === "Gluten" && adultMeta.registrants[1].m === 0 && !("l" in adultMeta.registrants[1]) && !adultMeta.youth);
check("adult pricing and processing fee unchanged by the new fields",
  adultMeta?.totalAmountCents === 2 * adultParams.line_items[0].price_data.unit_amount &&
  adultParams.metadata.subtotal_cents === String(adultMeta.totalAmountCents) && adultParams.line_items.length === 3 &&
  adultParams.line_items.at(-1).price_data.product_data.name === "Processing fee");

check("the adult card reply names the Stripe session, so only its own confirmation clears the kept answers", adultPaid.body.sessionId === "cs_test_1");

// Group mode is names-only: meals / allergies sent anyway are ignored.
created.length = 0;
await post(adultBody([adultPerson(1, { allergies: "Nuts" }), adultPerson(2)], { registrationType: "group", churchName: "CAC Group" }));
const groupMeta = decodeSummary(unchunkFromMetadata(created[0]?.metadata, "d"));
check("adult group summary carries the zone but no meals or allergies",
  groupMeta?.dcc === "Zone 3" && groupMeta.registrants.every((r) => !("m" in r) && !("l" in r)));

// Largest allowed adult registration: 30 people, every field maxed, all meals.
created.length = 0;
const maxAdults = Array.from({ length: 30 }, (_, i) => adultPerson(i, {
  firstName: "F".repeat(120), lastName: "L".repeat(118) + String(i).padStart(2, "0"), meals: ["tue_lunch", "tue_dinner", "wed_lunch", "wed_dinner", "thu_lunch", "thu_dinner", "fri_lunch", "fri_dinner"], allergies: "A".repeat(200),
}));
const maxAdultRes = await post(adultBody(maxAdults, { contactName: "N".repeat(120), dccZone: "D".repeat(120), contactPhone: "5".repeat(120) }));
// ASCII-only it just fits; either way it must never reach Stripe over the limit.
check(`30-person maxed adult registration fits (${Object.keys(created[0]?.metadata ?? {}).length}/${STRIPE_METADATA_MAX_KEYS} keys) or is refused, never over the limit`,
  (maxAdultRes.status === 200 && created.length === 1 && Object.keys(created[0].metadata).length <= STRIPE_METADATA_MAX_KEYS) ||
  (maxAdultRes.status === 400 && /split it/.test(maxAdultRes.body.error ?? "") && created.length === 0));
// Multi-byte allergy notes (still 200 characters) push it past 50 keys: refused with a clear message.
created.length = 0;
const wideRes = await post(adultBody(maxAdults.map((p) => ({ ...p, allergies: "é".repeat(200) })), { contactName: "N".repeat(120), dccZone: "D".repeat(120), contactPhone: "5".repeat(120) }));
check("oversize adult registration (multi-byte allergies) is refused with the split message, creating no Stripe session",
  wideRes.status === 400 && /split it into two smaller registrations/.test(wideRes.body.error ?? "") && created.length === 0);
created.length = 0;
const typical = Array.from({ length: 30 }, (_, i) => adultPerson(i, { firstName: "Christopher", lastName: `Johnson-Williams${i}`, meals: ["tue_lunch", "tue_dinner", "wed_lunch", "wed_dinner", "thu_lunch", "thu_dinner", "fri_lunch", "fri_dinner"], allergies: "No dairy or shellfish, please" }));
const typicalRes = await post(adultBody(typical));
check(`30-person adult registration with all meals and allergy notes fits Stripe metadata (${Object.keys(created[0]?.metadata ?? {}).length}/${STRIPE_METADATA_MAX_KEYS} keys)`,
  typicalRes.status === 200 && created.length === 1 && Object.keys(created[0].metadata).length <= STRIPE_METADATA_MAX_KEYS);

// Adult email shows the zone and each person's meals and allergies.
emails.length = 0;
await sendRegistrationConfirmationEmail({ ...adultMeta, ref: "adult-ref" }, "https://example.invalid/c", true);
const adultHtml = emails[0]?.html ?? "";
check("adult email shows DCC / Zone, each person's meals and allergies",
  adultHtml.includes("DCC / Zone: Zone 3") && adultHtml.includes("Meals: Tuesday Lunch — 7/13, Friday Dinner — 7/16") &&
  adultHtml.includes("Meals: None") && adultHtml.includes("Allergies: Gluten"));

// Youth validation.
for (const age of [0, 30, "abc", 5.5]) {
  check(`youth age ${JSON.stringify(age)} rejected with 400`, (await post(youth([kid(age)]))).status === 400);
}
check("youth unknown meal slot rejected with 400", (await post(youth([kid(5, { meals: ["sat_breakfast"] })]))).status === 400);
check("youth minor without guardian confirmation rejected", (await post(youth([kid(14)], { guardianConfirmed: false }))).status === 400);
check("youth complimentary request refused with 403", (await post(youth([kid(5)], { isComplimentary: true }))).status === 403);

// Bot guards return a silent success and record nothing.
rows.length = 0;
check("youth without the form header: silent success",
  (await post(youth([kid(5)]), { header: false })).body.success === true);
check("youth with the honeypot filled: silent success",
  (await post(youth([kid(5)], { company_website: "x" }))).body.success === true);
await settle();
check("bot-guarded youth posts log no rows", rows.length === 0);

// Free path: everyone 19 or under.
rows.length = 0; emails.length = 0; created.length = 0;
dbWrites.length = 0;
const free = await post(youth([kid(5, { allergies: "Peanuts5" }), kid(14, { meals: [], noMeals: true, allergies: "Peanuts" })]));
await settleEmail();
const token = new URL(free.body.checkoutUrl ?? "http://x/").searchParams.get("t");
check("free youth registration succeeds with a sealed confirmation link", free.status === 200 && !!token && /\/register\/confirmation\?t=/.test(free.body.checkoutUrl));
check("free youth registration logs one row per person to the youth tab",
  rows.length === 2 && rows.every((r) => r.formName === "Youth & Child Registration — CACNA 2027"));
const r5 = rows.find((r) => r.Name === "Kid Age5");
const r14 = rows.find((r) => r.Name === "Kid Age14");
check("youth rows carry age, group, fee category, meals and allergies",
  r5?.Age === "5" && r5["Age Group"] === "Child (1–10)" && r5["Fee Category"] === "child" &&
  r5.Meals === "Tuesday Lunch — 7/13; Friday Dinner — 7/16" && r5.Allergies === "" && r14.Allergies === "Peanuts" &&
  r14?.["Age Group"] === "Youth (11–19)" && r14.Meals === "None" && r14["Guardian Confirmed"] === "Yes" &&
  r14["Youth Leader"] === "Leader" && r14["DCC / Zone"] === "Zone 1" && r14.Status === "free (email unverified)" &&
  r5.Ref && r5.Ref === r14.Ref);
check("free youth path creates no Stripe session", created.length === 0);
check("free youth rows carry no processing fee columns", rows.every((r) => !("Processing Fee" in r) && !("Amount Charged" in r)));
const freeHtml0 = emails[0]?.html ?? "";
check("free youth registration sends exactly one email, to the contact address",
  emails.length === 1 && recipients(emails[0]).length === 1 && recipients(emails[0])[0] === "parent@example.com");
check("free youth email names each person with their meals and allergies, and no Payment Options",
  freeHtml0.includes("Kid Age5") && freeHtml0.includes("Kid Age14") &&
  freeHtml0.includes("Meals: Tuesday Lunch — 7/13, Friday Dinner — 7/16") && freeHtml0.includes("Meals: None") &&
  freeHtml0.includes("Allergies: Peanuts") && !freeHtml0.includes("Payment Options"));
check("a child's free-text allergy note (12 and under) is dropped from the sheet, email and check-in rows",
  rows.every((r) => !JSON.stringify(r).includes("Peanuts5")) && !freeHtml0.includes("Peanuts5") &&
  !JSON.stringify(dbWrites.filter((w) => w.table === "checkin_people")).includes("Peanuts5"));
const careFree = careRowsWritten();
check("free youth registration stores one care row, for the child 12 and under only, under the registration's ref",
  careFree.length === 1 && careFree[0].idx === 0 && careFree[0].age === 5 && careFree[0].child_name === "Kid Age5" &&
  careFree[0].ref === r5?.Ref && careFree[0].max_allergy_severity === "severe" && careFree[0].emergency_name === "AuntieCARE" &&
  careFree[0].pickups[0].name === "PickupCARE" && careFree[0].guardian_name === "Parent Name" && careFree[0].photo_consent === true);
check("care details reach no sheet row, email or URL token",
  CARE_MARKERS.every((m) => !JSON.stringify(rows).includes(m) && !JSON.stringify(emails).includes(m) && !(free.body.checkoutUrl ?? "").includes(m)));
const opened = openRegistrationToken(token ?? "");
check("free youth token records that an email was attempted", opened?.emailed === true);
check("sealed token keeps age and meals but leaves allergies out",
  opened?.registrants?.length === 2 && opened.registrants.every((r) => !("l" in r)) && opened.registrants[0].a === 5 &&
  opened.registrants[0].m === 129 && opened.youth?.guardian === true);
const confirmation = await resolveRegistrationConfirmation({ year: 2027, token, retrieveSession: async () => { throw new Error("no"); } });
check("free youth token renders as a free confirmation", confirmation?.isFree === true && confirmation.summary.registrants.length === 2);

// Check-in codes: one per person, derived from the sealed ref and order, so
// the sheet rows, the email and the confirmation page all show the same code.
const freeCodes = checkinCodesFor({ ref: opened?.ref ?? "", year: 2027, registrants: [{}, {}] });
check("free youth rows: each person has their own well-formed check-in code, as the last column",
  r5?.["Check-in Code"] === freeCodes[0] && r14?.["Check-in Code"] === freeCodes[1] && freeCodes[0] !== freeCodes[1] &&
  freeCodes.every(isWellFormedCheckinCode) && lastColumn(r5) === "Check-in Code" && lastColumn(r14) === "Check-in Code");
check("free youth email shows each person's check-in code next to their name",
  codeBesideName(freeHtml0, "Kid Age5", freeCodes[0]) && codeBesideName(freeHtml0, "Kid Age14", freeCodes[1]));
check("free youth confirmation page derives the same codes from the sealed token",
  JSON.stringify(checkinCodesFor(confirmation?.summary ?? { ref: "", year: 0, registrants: [] })) === JSON.stringify(freeCodes));

// Free-path email cap: 3 per recipient address per day (case-insensitive).
// The 4th registration still succeeds and is logged, but sends nothing.
emails.length = 0; rows.length = 0;
const capped = [];
for (const addr of ["cap@example.com", "cap@example.com", "cap@example.com", "Cap@Example.COM"]) {
  capped.push(await post(youth([kid(6)], { contactEmail: addr })));
  await settleEmail();
}
check("first 3 free registrations for one address each send one email",
  emails.length === 3 && emails.every((e) => recipients(e)[0] === "cap@example.com"));
check("4th free registration for the same address within the window succeeds, is logged, and sends none",
  capped[3].status === 200 && /\/register\/confirmation\?t=/.test(capped[3].body.checkoutUrl) && rows.length === 4 &&
  openRegistrationToken(tokenOf(capped[3]))?.emailed === undefined);

// A failed send never fails the registration.
for (const mode of ["error", "throw"]) {
  emails.length = 0; rows.length = 0; resendFailure = mode;
  const res = await post(youth([kid(7)], { contactEmail: `fail-${mode}@example.com` }));
  await settleEmail();
  resendFailure = null;
  check(`Resend failure (${mode}) still returns a successful free youth registration`,
    res.status === 200 && /\/register\/confirmation\?t=/.test(res.body.checkoutUrl) && emails.length === 1 && rows.length === 1);
}

// A spam-looking submission sends no email (and, as before, logs nothing).
emails.length = 0; rows.length = 0;
const spam = await post(youth([kid(8, { allergies: "http://a.invalid http://b.invalid http://c.invalid" })], { contactEmail: "spam@example.com" }));
await settleEmail();
check("spam-looking free youth submission sends no email", spam.body.success === true && emails.length === 0 && rows.length === 0);

// Without Resend configured the email is skipped silently, and the page is not told one was sent.
emails.length = 0;
delete process.env.RESEND_API_KEY;
const noResend = await post(youth([kid(9)], { contactEmail: "noresend@example.com" }));
await settleEmail();
process.env.RESEND_API_KEY = "re_check_script_only";
check("free youth registration without RESEND_API_KEY succeeds, sends none, and seals no emailed flag",
  noResend.status === 200 && emails.length === 0 && openRegistrationToken(tokenOf(noResend))?.emailed === undefined);

emails.length = 0;
const bigGroup = await post(youth(Array.from({ length: 30 }, (_, i) => kid(5 + (i % 10), { firstName: "Christopher" + i, lastName: "Johnson-Williams" })), { contactEmail: "biggroup@example.com" }));
await settleEmail();
const bigCodes = checkinCodesFor(openRegistrationToken(tokenOf(bigGroup)) ?? { ref: "", year: 0, registrants: [] });
check("a 30-person free group gets one confirmation email",
  bigGroup.status === 200 && emails.length === 1 && recipients(emails[0])[0] === "biggroup@example.com");
check("the 30-person group email shows all 30 distinct codes, each under its own person's name",
  bigCodes.length === 30 && new Set(bigCodes).size === 30 &&
  bigCodes.every((code, i) => codeBesideName(emails[0]?.html, `Christopher${i} Johnson-Williams`, code)));

emails.length = 0;
const prompt = await post(youth([kid(7)], { contactEmail: "prompt@example.com" }));
check("the free youth email has been sent by the time the response returns (not left to run after it)",
  prompt.status === 200 && emails.length === 1);

// Paid path: anyone 20-29.
created.length = 0; rows.length = 0;
const paid = await post(youth([kid(22, { allergies: "Shellfish" }), kid(8)]));
await settle();
const params = created[0];
check("paid youth registration creates a Stripe session", paid.status === 200 && paid.body.checkoutUrl === "https://checkout.invalid/s" && !!params);
const feeLines = (params?.line_items ?? []).filter((li) => li.price_data.product_data.name === "Processing fee");
const realLines = (params?.line_items ?? []).filter((li) => li.price_data.product_data.name !== "Processing fee");
check("only the young adult is a registration line item, at the young_adult rate",
  realLines.length === 1 && realLines[0].price_data.unit_amount === 10000 &&
  realLines[0].price_data.product_data.name.endsWith("Kid Age22 (young_adult)"));
// ceil((10000 + 30) / 0.971) = 10330, so the fee on a $100.00 subtotal is $3.30.
check("paid youth session has exactly one 'Processing fee' line item, after the registration lines, for $3.30",
  feeLines.length === 1 && feeLines[0].price_data.unit_amount === 330 && feeLines[0].quantity === 1 &&
  params.line_items.at(-1) === feeLines[0]);
check("paid youth metadata records subtotal_cents and processing_fee_cents",
  params?.metadata.subtotal_cents === "10000" && params.metadata.processing_fee_cents === "330");
check("paid youth cancel_url returns to the youth registration page", params?.cancel_url.endsWith("/events/cacna-2027/register/youth"));
const meta = decodeSummary(unchunkFromMetadata(params?.metadata, "d"));
check("paid youth metadata carries the full summary, allergies included",
  meta?.youth?.leader === "Leader" && meta.registrants[0].l === "Shellfish" && meta.registrants[0].c === "young_adult" &&
  meta.registrants[1].c === "child" && meta.totalAmountCents === 10000);
check("paid youth path logs no rows before payment", rows.length === 0);
check("care details never ride in the Stripe session", CARE_MARKERS.every((m) => !JSON.stringify(params ?? {}).includes(m)));
const paidConfirmation = await resolveRegistrationConfirmation({
  year: 2027, sessionId: "cs_test_paidyouth",
  retrieveSession: async () => ({ metadata: params?.metadata, payment_status: "paid", amount_total: 10330 }),
});
check("paid youth confirmation reads back the fee and keeps age and meals",
  paidConfirmation?.processingFeeCents === 330 && paidConfirmation.summary.totalAmountCents === 10000 &&
  paidConfirmation.summary.registrants[0].a === 22 && paidConfirmation.summary.registrants[0].m === 129);

// A 10-person, every-field-maxed paid registration still fits Stripe metadata.
created.length = 0;
const big = Array.from({ length: 10 }, (_, i) => ({
  firstName: "F".repeat(120), lastName: "L".repeat(119) + i, age: 20 + i,
  meals: ["tue_lunch", "tue_dinner", "wed_lunch", "wed_dinner", "thu_lunch", "thu_dinner", "fri_lunch", "fri_dinner"],
  allergies: "A".repeat(200),
}));
const bigRes = await post(youth(big, { contactName: "N".repeat(120), churchName: "C".repeat(120), youthLeaderName: "Y".repeat(120), dccZone: "D".repeat(120) }));
check(`10-person maxed registration passes fitsStripeMetadata and reaches Stripe (${Object.keys(created[0]?.metadata ?? {}).length}/${STRIPE_METADATA_MAX_KEYS} keys)`,
  bigRes.status === 200 && created.length === 1 && Object.keys(created[0].metadata).length <= STRIPE_METADATA_MAX_KEYS);

// 30 people with every field maxed need more summary chunks than fit beside
// kind, convention_year and the two fee keys (50 keys max), so the guard (which
// must count the fee keys) refuses it before Stripe would.
created.length = 0;
const huge = Array.from({ length: 30 }, (_, i) => ({ ...big[0], lastName: "L".repeat(118) + String(i).padStart(2, "0"), age: 20 + (i % 10) }));
const hugeRes = await post(youth(huge, { contactEmail: `${"e".repeat(108)}@example.com`, contactPhone: "5".repeat(120), contactName: "N".repeat(120), churchName: "C".repeat(120), youthLeaderName: "Y".repeat(120), dccZone: "D".repeat(120) }));
check("30-person maxed paid registration is refused with the split message and creates no Stripe session",
  hugeRes.status === 400 && /split it/.test(hugeRes.body.error ?? "") && created.length === 0);

// Email: per-person details, escaped, and Payment Options only when owed.
emails.length = 0;
const emailSummary = {
  ref: "r", year: 2027, registrationType: "group", churchName: "CAC <b>Example</b>", contactName: "Parent",
  contactEmail: "parent@example.com", contactPhone: "", totalAmountCents: 10000, isComplimentary: false,
  registrants: [
    { n: "Kid <i>One</i>", c: "young_adult", a: 22, m: 129, l: "<script>alert(1)</script>" },
    { n: "Kid Two", c: "child", a: 8, m: 0 },
  ],
  youth: { leader: "Leader", dcc: "Zone", guardian: true },
};
await sendRegistrationConfirmationEmail(emailSummary, "https://example.invalid/c", true);
await sendRegistrationConfirmationEmail({ ...emailSummary, totalAmountCents: 0 }, "https://example.invalid/c", true);
const [paidHtml, freeHtml] = emails.map((e) => e.html);
check("email lists each person's age group and meals",
  paidHtml?.includes("Young Adult (20–29)") && paidHtml.includes("Child (1–10)") &&
  paidHtml.includes("Tuesday Lunch — 7/13, Friday Dinner — 7/16") && paidHtml.includes("Meals: None"));
check("email escapes names and allergy notes",
  paidHtml?.includes("Allergies: &lt;script&gt;alert(1)&lt;/script&gt;") && paidHtml.includes("Kid &lt;i&gt;One&lt;/i&gt;") && !paidHtml.includes("<script>"));
const paidCodes = checkinCodesFor(emailSummary);
check("paid email shows each person's check-in code for this ref next to their name",
  codeBesideName(paidHtml, "Kid &lt;i&gt;One&lt;/i&gt;", paidCodes[0]) && codeBesideName(paidHtml, "Kid Two", paidCodes[1]));
check("a paid email says nothing more to send, with no Payment Options",
  paidHtml?.includes("There is nothing more to send") && !paidHtml.includes("Payment Options"));
emails.length = 0;
await sendRegistrationConfirmationEmail(emailSummary, "https://example.invalid/c", false);
check("email shows Payment Options only when money is still owed",
  emails[0]?.html.includes("Payment Options") && freeHtml !== undefined && !freeHtml.includes("Payment Options") && !freeHtml.includes("nothing more to send"));
emails.length = 0;
await sendRegistrationConfirmationEmail(emailSummary, "https://example.invalid/c", true, undefined, 330);
const feeHtml = emails[0]?.html ?? "";
check("paid youth email shows Subtotal, Processing fee and the charged total, and keeps age groups and meals",
  feeHtml.includes("Subtotal") && feeHtml.includes("$100.00") && feeHtml.includes("Processing fee") && feeHtml.includes("$3.30") &&
  feeHtml.includes("$103.30") && feeHtml.includes("Young Adult (20–29)") && feeHtml.includes("Tuesday Lunch — 7/13"));
check("free youth email has no processing fee row", !freeHtml?.includes("Processing fee"));

// Children's Ministry care details: required for 12 and under, fail closed.
const careErr = async (body) => (await post(body)).body.error ?? "";
check("a child 12 and under without care details is refused with 400",
  /care details/.test(await careErr(youth([kid(7, { care: undefined })]))));
check("a child's registration without the family emergency contact is refused",
  /emergency contact/i.test(await careErr(youth([kid(7)], { childCare: undefined }))));
check("a child's registration without the guardian's care consent is refused",
  /consent/i.test(await careErr(youth([kid(7)], { childCare: familyCare({ consent: false }) }))));
check("a 13-year-old needs no care details or family block",
  (await post(youth([kid(13)], { childCare: undefined }))).status === 200);
rows.length = 0; emails.length = 0; created.length = 0; dbWrites.length = 0;
dbFailTable = "child_care_details";
const careDown = await post(youth([kid(6), kid(22)], { contactEmail: "care-down@example.com" }));
await settleEmail();
check("when care details cannot be saved the registration is refused with 503 and nothing else happens",
  careDown.status === 503 && /nothing was registered/.test(careDown.body.error ?? "") &&
  rows.length === 0 && emails.length === 0 && created.length === 0 && dbWrites.length === 0);
dbFailTable = null;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
check("without the service-role key a child's registration is refused (fail closed)",
  (await post(youth([kid(6)], { contactEmail: "no-key@example.com" }))).status === 503);
process.env.SUPABASE_SERVICE_ROLE_KEY = "check-script-only";

// Orphan care rows: a registration that fails after the care rows are saved
// deletes them again, and one refused for its size never saves them.
rows.length = 0; emails.length = 0; created.length = 0; dbWrites.length = 0; dbDeletes.length = 0;
stripeDown = true;
const stripeFailed = await post(youth([kid(6), kid(22)], { contactEmail: "stripe-down@example.com" }));
stripeDown = false;
const orphanRef = careRowsWritten()[0]?.ref;
check("when the Stripe session cannot be created the saved care rows are deleted again (by ref)",
  stripeFailed.status === 500 && !!orphanRef &&
  dbDeletes.some((d) => d.table === "child_care_details" && d.col === "ref" && d.val === orphanRef));
dbWrites.length = 0; dbDeletes.length = 0; created.length = 0;
// Accented names: two UTF-8 bytes per letter, so 30 people overflow the 50 metadata keys.
const NAMES = ["Élise", "Zoë", "Renée", "Andrés", "José", "Noémie", "Chloé", "Björn", "Inès", "Søren"];
const longName = (i, salt) => Array.from({ length: 30 }, (_, j) => NAMES[(i * 7 + j * 3 + salt) % NAMES.length]).join(" ").slice(0, 120);
const careBigGroup = [kid(6), ...Array.from({ length: 29 }, (_, i) => kid(22, {
  firstName: longName(i, 1), lastName: longName(i, 5), allergies: `Allergy note ${longName(i, 2)} ${longName(i, 4)}`.slice(0, 200),
}))];
const tooBig = await post(youth(careBigGroup, { contactEmail: "too-big@example.com" }));
check("a registration too large for Stripe metadata is refused before any care row is saved",
  tooBig.status === 400 && /too many details/.test(tooBig.body.error ?? "") &&
  dbWrites.every((w) => w.table !== "child_care_details") && dbDeletes.length === 0 && created.length === 0);

// ---------- Rate limit, rejection log, and nothing lost between sheet and check-in ----------
const { rateLimit } = await import("../lib/rateLimit.ts");
const { conventionYears } = await import("../lib/conventions.ts");
const logs = [];
const realLog = { warn: console.warn, error: console.error };
console.warn = console.error = (...args) => { logs.push(args.map((a) => (a instanceof Error ? `${a.name}: ${a.message}` : String(a))).join(" ")); };
const reset = () => { rows.length = 0; emails.length = 0; created.length = 0; dbWrites.length = 0; dbDeletes.length = 0; logs.length = 0; afterWork.length = 0; };
const registerLogs = () => logs.filter((l) => l.startsWith("[register]"));

// Rate limit: 10 a minute per connection, in this route's own bucket.
reset();
const wifi = [];
for (let i = 0; i < 11; i++) wifi.push(await post(adultBody([adultPerson(i)]), { from: "10.9.0.1" }));
check("10 families on one connection all get through within a minute", wifi.slice(0, 10).every((r) => r.status === 200) && created.length === 10);
check("the 11th is a 429 with reason rate-limit, saying to wait one minute and that nothing was sent",
  wifi[10].status === 429 && wifi[10].body.reason === "rate-limit" && /wait one minute/i.test(wifi[10].body.error) && /nothing was sent/i.test(wifi[10].body.error));
check("the 429 logs one line with no IP", logs.length === 1 && logs[0] === "[register] rejected: rate limit");
for (let i = 0; i < 20; i++) rateLimit("10.9.0.2", 5, 60_000);
check("tries on other forms from the same connection don't count against registration",
  (await post(adultBody([adultPerson(1)]), { from: "10.9.0.2" })).status === 200);

// Every rejection: one fixed line, nothing typed.
const TYPED = "Zzyzx";
const typedAdult = (extra = {}, person = {}) => adultBody([adultPerson(1, { lastName: TYPED, ...person })], { contactName: TYPED, contactEmail: `${TYPED}@example.com`, ...extra });
const typedYouth = (people, extra = {}) => youth(people, { contactName: TYPED, contactEmail: `${TYPED}@example.com`, ...extra });
const links = "http://a.invalid http://b.invalid http://c.invalid";
const rejections = [
  ["no form header", "no form header", 200, typedAdult(), { header: false }],
  ["a body that is not JSON", "not JSON", 400, null, { raw: `{${TYPED}` }],
  ["a filled honeypot", "honeypot", 200, typedAdult({ company_website: TYPED })],
  ["an unknown track", "validation: track", 400, typedAdult({ track: TYPED })],
  ["a made-up adult category (its message repeats it)", "validation: adult details", 400, typedAdult({}, { category: TYPED })],
  ["a made-up adult meal (its message repeats it)", "validation: meals or allergies", 400, typedAdult({}, { meals: [TYPED] })],
  ["a bad adult gift", "validation: gift", 400, typedAdult({ donationCents: TYPED })],
  ["adult link spam", "spam links", 200, typedAdult({}, { allergies: links })],
  ["a complimentary request", "complimentary", 403, typedAdult({ isComplimentary: true })],
  ["a gift with Zelle", "validation: gift without card", 400, typedAdult({ donationCents: 5000, paymentMethod: "zelle" })],
  ["a gift with a bank deposit", "validation: gift without card", 400, typedAdult({ donationCents: 5000, paymentMethod: "deposit" })],
  ["an adult group too big for Stripe", "too many details for Stripe", 400, adultBody(maxAdults.map((p) => ({ ...p, allergies: "é".repeat(200) })), { contactName: "N".repeat(120), dccZone: "D".repeat(120), contactPhone: "5".repeat(120) })],
  ["a made-up youth meal (its message repeats it)", "validation: youth details", 400, typedYouth([kid(14, { meals: [TYPED] })])],
  ["a bad youth payment method", "validation: payment method", 400, typedYouth([kid(22)], { paymentMethod: TYPED })],
  ["missing child care details", "validation: child care details", 400, typedYouth([kid(7, { care: undefined })])],
  ["youth link spam", "spam links", 200, typedYouth([kid(14, { allergies: links })])],
];
for (const [label, reason, status, body, options] of rejections) {
  reset();
  const r = await post(body, options);
  await settle();
  check(`${label}: ${status}, logged once as "${reason}", with nothing typed${status === 200 ? ", fake success, nothing recorded" : ""}`,
    r.status === status && logs.length === 1 && logs[0] === `[register] rejected: ${reason}` &&
    (status !== 200 || (JSON.stringify(r.body) === '{"success":true}' && rows.length + emails.length + created.length + dbWrites.length === 0)));
}

// Robot check: the reason reaches the form and the log.
process.env.TURNSTILE_SECRET_KEY = "check-script-only";
turnstileCodes = ["timeout-or-duplicate"];
for (const [label, token, line] of [
  ["missing", undefined, "turnstile missing"],
  ["refused", TYPED, "turnstile rejected (timeout-or-duplicate)"],
]) {
  reset();
  const r = await post({ ...typedAdult(), turnstileToken: token });
  check(`a ${label} robot check is a 400 with reason turnstile, logged as "${line}"`,
    r.status === 400 && r.body.reason === "turnstile" && /not a robot/.test(r.body.error) && logs.length === 1 && logs[0] === `[register] rejected: ${line}`);
}
delete process.env.TURNSTILE_SECRET_KEY;

// Stripe errors: type and code only. Stripe's own message repeats the email.
stripeDown = true;
for (const [label, body] of [["adult", typedAdult()], ["youth", typedYouth([kid(22)])]]) {
  reset();
  stripeError = Object.assign(new Error(`Invalid email address: ${TYPED}@example.com`), { type: "StripeInvalidRequestError", code: "email_invalid" });
  const r = await post(body);
  check(`${label}: a Stripe error is logged by type and code only`,
    r.status === 500 && logs.length === 1 && logs[0] === "[register] rejected: Stripe session failed (StripeInvalidRequestError email_invalid)");
}
stripeDown = false;
stripeError = null;

// The sheet row and the checkin_people row: either one is enough, neither is a 503.
const tiers2027 = conventionYears.find((cy) => cy.year === 2027).pricingTiers;
const adultPrices = tiers2027.map((t) => t.priceCents);
const PATHS = [
  // No adult price is $0 today, so the free adult path needs one for the check.
  { name: "free adult", people: 1, emailed: 0, free: true, body: (email) => adultBody([adultPerson(1)], { contactEmail: email }) },
  { name: "Zelle adult", people: 1, emailed: 1, body: (email) => adultBody([adultPerson(1)], { contactEmail: email, paymentMethod: "zelle" }) },
  { name: "free youth", people: 2, emailed: 1, care: true, body: (email) => youth([kid(6), kid(14)], { contactEmail: email }) },
  { name: "Zelle youth", people: 2, emailed: 1, care: true, body: (email) => youth([kid(6), kid(22)], { contactEmail: email, paymentMethod: "zelle" }) },
  { name: "deposit adult", people: 1, emailed: 1, body: (email) => adultBody([adultPerson(1)], { contactEmail: email, paymentMethod: "deposit" }) },
  { name: "deposit youth", people: 2, emailed: 1, care: true, body: (email) => youth([kid(6), kid(22)], { contactEmail: email, paymentMethod: "deposit" }) },
];
const realTimeout = AbortSignal.timeout;
let n = 0;
for (const p of PATHS) {
  if (p.free) tiers2027.forEach((t) => { t.priceCents = 0; });
  const send = () => post(p.body(`save-${++n}@example.com`));
  // Sheet rows: one per person on the youth track, one per registration on the adult track.
  const confirmed = (r) => r.status === 200 && /confirmation\?t=/.test(r.body.checkoutUrl ?? "");
  const refused = async (r) => { await Promise.all(afterWork); return r.status === 503 && /not registered/.test(r.body.error ?? "") && emails.length === 0 &&
    registerLogs().includes("[register] rejected: not saved") &&
    // A check-in insert that landed after its time limit is removed too.
    dbDeletes.filter((d) => d.table === "checkin_people" && d.col === "ref" && d.val).length === 1 &&
    dbDeletes.length === (p.care ? 2 : 1) &&
    (!p.care || dbDeletes.every((d) => d.val === careRowsWritten()[0]?.ref)); };

  reset(); sheetMode = "slow";
  const slow = await send();
  const pending = afterWork.length;
  await Promise.all(afterWork);
  check(`${p.name}: with check-in saved, a slow sheet doesn't hold the visitor and is finished by after()`,
    confirmed(slow) && pending === 1 && rows.length === p.people && logs.length === 0);

  reset(); sheetMode = "refuse";
  const noSheet = await send();
  await Promise.all(afterWork);
  const savedRef = dbWrites.find((w) => w.table === "checkin_people")?.rows[0].ref;
  check(`${p.name}: a refused sheet row still registers, and is logged by ref only`,
    confirmed(noSheet) && emails.length === p.emailed && dbDeletes.length === 0 && !!savedRef &&
    registerLogs().length === 1 && registerLogs()[0] === `[register] ${p.people} of ${p.people} sheet rows failed for ref ${savedRef}`);

  dbFailTable = "checkin_people";
  reset(); sheetMode = "slow";
  const noCheckin = await send();
  check(`${p.name}: with check-in down, the visitor waits for the sheet row and is registered`,
    confirmed(noCheckin) && rows.length === p.people && emails.length === p.emailed && dbDeletes.length === 0);

  reset(); sheetMode = "refuse";
  check(`${p.name}: with both down, 503, no email${p.care ? ", care details deleted" : ""}`, await refused(await send()));

  reset(); sheetMode = "ok"; delete process.env.SHEETS_WEBHOOK;
  check(`${p.name}: no sheet configured and check-in down is a 503 too`, await refused(await send()));
  process.env.SHEETS_WEBHOOK = SHEETS_URL;

  reset(); sheetMode = "hang";
  const waits = [];
  AbortSignal.timeout = (ms) => { waits.push(ms); return realTimeout(Math.min(ms, 30)); };
  const hung = await send();
  const answeredFirst = waits.length;
  await Promise.all(afterWork);
  AbortSignal.timeout = realTimeout;
  check(`${p.name}: a sheet that never answers is given up on (within 30s), then 503`,
    (await refused(hung)) && Math.max(...waits) <= 30_000 && logs.some((l) => /TimeoutError/.test(l)));

  check(`${p.name}: rows that may still land late are cancelled, after the visitor has the answer`, answeredFirst < waits.length && afterWork.length === 1);

  reset(); sheetMode = "late";
  await refused(await send());
  const live = rows.filter((r) => !/^NOT REGISTERED/.test(r.Status));
  const notes = rows.filter((r) => /^NOT REGISTERED/.test(r.Status));
  check(`${p.name}: a row the sheet saved without answering is marked not registered`,
    live.length === p.people && live.every((r) => notes.some((c) => c["Check-in Code"] === r["Check-in Code"])));

  dbFailTable = null; sheetMode = "ok";
  tiers2027.forEach((t, i) => { t.priceCents = adultPrices[i]; });
}
dbFailTable = "checkin_people"; sheetMode = "half";
for (const [method, column] of [["zelle", "Zelle Reference"], ["deposit", "Deposit Reference"]]) {
reset();
const half = await post(youth([kid(6), kid(22)], { contactEmail: `half-${method}@example.com`, paymentMethod: method }));
check(`${method}: with check-in down, a family with one person's sheet row lost is refused, not confirmed`,
  half.status === 503 && emails.length === 0 && (await Promise.all(afterWork), dbDeletes.length === 2));
const [landed, note] = rows;
const noteHas = Object.entries(note ?? {}).filter(([k, v]) => v && k !== "formName").map(([k]) => k).sort().join();
check(`${method}: the row that did land is followed by one saying to ignore it, without care details, meals or amounts`,
  rows.length === 2 && landed.Name === "Kid Age6" && note.formName === landed.formName && /^NOT REGISTERED/.test(note.Status) &&
  note["Check-in Code"] === landed["Check-in Code"] && Object.keys(note).join() === Object.keys(landed).join() &&
  noteHas === ["Check-in Code", "Contact Email", "Contact Name", "Name", "Ref", "Status", column].sort().join());
}

// A save that failed sent no email, so it uses none of the address's daily ones.
for (const p of PATHS.filter((x) => x.emailed)) {
  const email = `outage-${++n}@example.com`;
  dbFailTable = "checkin_people"; sheetMode = "refuse";
  for (let i = 0; i < 4; i++) await post(p.body(email));
  dbFailTable = null; sheetMode = "ok"; reset();
  const sent = [];
  for (let i = 0; i < 4; i++) { const was = emails.length; await post(p.body(email)); await settleEmail(); sent.push(emails.length - was); }
  check(`${p.name}: after four failed saves the address still gets its three confirmation emails, and no more`, sent.join() === "1,1,1,0");
}
dbFailTable = null; sheetMode = "ok";

// Someone already registered with the same email: asked once, nothing recorded.
const person = (full_name, contact_email = "family@example.com", year = 2027) => ({ full_name, contact_email, year });
const nothingRecorded = () => rows.length + emails.length + created.length + dbWrites.length + dbDeletes.length === 0;
const asked = (r, ...names) => r.status === 409 && r.body.reason === "repeat" && r.body.names.join() === names.join() && nothingRecorded() &&
  logs.length === 1 && logs[0] === "[register] rejected: asked about a repeat";
const from = (email) => ({ contactEmail: email });
const family = from("Family@Example.com");
const REPEATS = [
  ["adult by card", (extra) => adultBody([adultPerson(1)], { ...family, ...extra }), "Adult Person1"],
  ["adult by Zelle", (extra) => adultBody([adultPerson(1)], { ...family, paymentMethod: "zelle", ...extra }), "Adult Person1"],
  ["adult by bank deposit", (extra) => adultBody([adultPerson(1)], { ...family, paymentMethod: "deposit", ...extra }), "Adult Person1"],
  ["free child, care details included", (extra) => youth([kid(6)], { ...family, ...extra }), "Kid Age6"],
  ["young adult by card", (extra) => youth([kid(22)], { ...family, ...extra }), "Kid Age22"],
];
for (const [label, body, name] of REPEATS) {
  dbPeople = [person(name.toUpperCase().split(" ").reverse().join("  "))];
  reset();
  check(`${label}: a person already registered is asked about, and nothing is recorded or charged`, asked(await post(body()), name));
  reset();
  const anyway = await post(body({ registerAnyway: [name] }));
  await settle();
  check(`${label}: register anyway goes through`, anyway.status === 200 && !!anyway.body.checkoutUrl && !nothingRecorded());
}
dbPeople = [person("Adult Person1"), person("Adult Person2")];
reset();
check("register anyway covers only the names that were shown",
  asked(await post(adultBody([adultPerson(1), adultPerson(2), adultPerson(3)], { ...family, registerAnyway: ["Adult Person1"] })), "Adult Person1", "Adult Person2"));
for (const [label, body] of [
  ["a new person with the same email", adultBody([adultPerson(3)], family)],
  ["the same name with another email", adultBody([adultPerson(1)], from("other@example.com"))],
  ["an email of wildcards", adultBody([adultPerson(1)], from("*@*.*"))],
  ["part of the email and a wildcard", adultBody([adultPerson(1)], from("fam*@example.com"))],
  ["an underscore in place of a letter", adultBody([adultPerson(1)], from("famil_@example.com"))],
]) {
  reset();
  const r = await post(body);
  check(`${label}: not asked, no names shown`, r.status === 200 && !r.body.names && created.length === 1);
}
dbPeople = [person("Adult Person1", "family@example.com", 2026)];
reset();
check("registered for another year: not asked", (await post(adultBody([adultPerson(1)], family))).status === 200);
dbPeople = [person("Adult Person1")];
dbReadError = "57014";
reset();
check("a failed lookup is logged and never stops a registration",
  (await post(adultBody([adultPerson(1)], family))).status === 200 && logs.some((l) => l === "[checkin] repeat check failed: 57014"));
dbReadError = null; dbReadHangs = true;
reset();
const lookupWaits = [];
AbortSignal.timeout = (ms) => { lookupWaits.push(ms); return realTimeout(Math.min(ms, 30)); };
const slowLookup = await post(adultBody([adultPerson(1)], family));
AbortSignal.timeout = realTimeout;
check("a lookup that never answers is given up on within 3s, and the registration goes ahead",
  slowLookup.status === 200 && lookupWaits[0] <= 3000 && logs.some((l) => l === "[checkin] repeat check failed: TimeoutError"));
dbReadHangs = false; dbPeople = [];
Object.assign(console, realLog);

console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
