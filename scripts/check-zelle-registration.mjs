// Checks for paying a convention registration by Zelle (paymentMethod
// "zelle" on POST /api/register): no Stripe, no processing fee, a sealed
// confirmation token marked pay "zelle", sheet rows and check-in rows marked
// awaiting Zelle, and the admin "Mark paid" action. Bank deposit
// (paymentMethod "deposit") takes the same path and is checked here too. Plain Node script:
//
//   node scripts/check-zelle-registration.mjs
//
// Drives the real POST handler with a fake Stripe client, a fake fetch for
// the Sheets webhook and Resend (request bodies captured) and a fake
// Supabase service client; nothing leaves the process. Exits 1 if any check fails.
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(import.meta.dirname, "..");
const FAKE_STRIPE_MODULE = "data:text/javascript,export const getStripeClient = () => globalThis.__fakeStripe;";
const FAKE_SUPABASE_MODULE = "data:text/javascript,export const createServiceClient = () => globalThis.__fakeSupabase;";
// The real after() only works inside a Next.js request: run the work once the
// current turn is over and keep its promise.
const NEXT_SERVER_URL = pathToFileURL(path.join(root, "node_modules/next/server.js")).href;
const FAKE_NEXT_SERVER = `data:text/javascript,import next from "${NEXT_SERVER_URL}"; export const NextResponse = next.NextResponse; export const after = (task) => globalThis.__after(task);`;
const afterWork = [];
globalThis.__after = (task) => { afterWork.push(Promise.resolve().then(task)); };
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server" && context.parentURL?.endsWith("/api/register/route.ts")) return { url: FAKE_NEXT_SERVER, shortCircuit: true };
    if (specifier === "@/lib/stripe") return { url: FAKE_STRIPE_MODULE, shortCircuit: true };
    if (specifier === "@/lib/supabase/server") return { url: FAKE_SUPABASE_MODULE, shortCircuit: true };
    if (specifier === "next/server" || specifier === "next/headers") return next(`${specifier}.js`, context);
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    let target = null;
    if (specifier.startsWith("@/")) target = path.join(root, specifier.slice(2));
    else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !path.extname(specifier)) {
      target = path.join(path.dirname(new URL(context.parentURL).pathname.replace(/^\/(\w:)/, "$1")), specifier);
    }
    if (target && !path.extname(target) && existsSync(`${target}.ts`)) return next(pathToFileURL(`${target}.ts`).href, context);
    return next(specifier, context);
  },
});

const SHEETS_URL = "https://sheets.invalid/hook";
process.env.SHEETS_WEBHOOK = SHEETS_URL;
process.env.RESEND_API_KEY = "re_check_script_only";
process.env.REGISTRATION_SIGNING_SECRET = "check-script-only-secret";
process.env.SUPABASE_SERVICE_ROLE_KEY = "service-check-script-only";
delete process.env.SHEETS_WEBHOOK_SECRET;
delete process.env.STRIPE_SECRET_KEY;

const created = [];
globalThis.__fakeStripe = {
  checkout: { sessions: { create: async (params) => { created.push(params); return { url: "https://checkout.invalid/s" }; } } },
};
const stored = [];
globalThis.__fakeSupabase = {
  from: (table) => {
    const write = (rows) => { stored.push({ table, rows }); return { abortSignal: async () => ({ error: null }) }; };
    // insert: the Children's Ministry care rows (lib/childCareStore.ts).
    return { upsert: write, insert: write };
  },
};
const checkinStored = () => stored.find((w) => w.table === "checkin_people");
const rows = [];
const emails = [];
globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  if (url === SHEETS_URL) { rows.push(JSON.parse(init.body)); return Response.json({ ok: true }); }
  if (url.startsWith("https://api.resend.com/")) { emails.push(JSON.parse(init.body)); return Response.json({ id: "email_1" }); }
  throw new Error(`unexpected fetch ${url}`);
};

const { POST } = await import("../app/api/register/route.ts");
const { FORM_HEADER } = await import("../lib/spam.ts");
const { SITE_URL } = await import("../lib/site.ts");
const { openRegistrationToken } = await import("../lib/registrationToken.ts");
const { resolveRegistrationConfirmation } = await import("../lib/registrationConfirmation.ts");
const { depositReferenceFor, zelleReferenceFor, isWellFormedDepositReference, isWellFormedZelleReference } = await import("../lib/zelleReference.ts");
const { checkinCodesFor } = await import("../lib/checkinCode.ts");
const { bankDeposit, depositReceiptMailto } = await import("../lib/registrationInfo.ts");
const { sealRegistrationToken } = await import("../lib/registrationToken.ts");

let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
}
const settle = () => new Promise((r) => setTimeout(r, 30));
const lastColumn = (row) => Object.keys(row ?? {}).filter((k) => k !== "formName" && k !== "secret").at(-1);
const columns = (row) => Object.keys(row ?? {}).filter((k) => k !== "formName" && k !== "secret");
const tokenOf = (res) => new URL(res.body.checkoutUrl ?? "http://x/").searchParams.get("t") ?? "";
const noSession = async () => { throw new Error("no session"); };

let ip = 0;
async function post(body) {
  const headers = { "content-type": "application/json", "x-real-ip": `10.1.0.${++ip}`, [FORM_HEADER]: "1" };
  const res = await POST(new Request("http://localhost/api/register", { method: "POST", headers, body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
}
const reset = () => { created.length = 0; rows.length = 0; stored.length = 0; emails.length = 0; };

const adultPerson = (i, extra = {}) => ({ firstName: "Adult", lastName: `Person${i}`, category: "adult", meals: ["tue_lunch"], ...extra });
const adultBody = (extra = {}) => ({
  track: "adult", registrationType: "individual", churchName: "CAC Example", contactName: "A Adult", contactEmail: "zelle-adult@example.com",
  contactPhone: "4435550100", dccZone: "Zone 3", registrants: [adultPerson(1, { allergies: "Gluten" }), adultPerson(2)], ...extra,
});
const youth = (registrants, extra = {}) => ({
  track: "youth", contactName: "Parent Name", contactEmail: "zelle-parent@example.com", contactPhone: "(443) 555-0100",
  churchName: "CAC Example", youthLeaderName: "Leader", dccZone: "Zone 1", guardianConfirmed: true, registrants,
  childCare: { emergencyName: "Aunt", emergencyPhone: "443-555-0199", pickups: [], consent: true }, ...extra,
});
// Children 12 and under also send Children's Ministry care details (lib/childCare.ts).
const care = { hasAllergies: false, allergies: [], photoConsent: true };
const kid = (age, extra = {}) => ({ firstName: "Kid", lastName: `Age${age}`, age, meals: ["tue_lunch"], ...(age <= 12 ? { care } : {}), ...extra });
const confirmationPrefix = `${SITE_URL}/events/cacna-2027/register/confirmation?t=`;

// ---------- Reference helper ----------
const zr = zelleReferenceFor("some-ref");
check("zelleReferenceFor is deterministic, ZEL- plus 8 Crockford characters, and differs per ref",
  isWellFormedZelleReference(zr) && zr === zelleReferenceFor("some-ref") && zr !== zelleReferenceFor("other-ref") &&
  /^ZEL-[0-9A-HJKMNP-TV-Z]{8}$/.test(zr));

// ---------- Card path unchanged ----------
reset();
const card = await post(adultBody());
check("adult with paymentMethod absent still returns the Stripe URL", card.status === 200 && card.body.checkoutUrl === "https://checkout.invalid/s" && created.length === 1);
reset();
const cardExplicit = await post(adultBody({ paymentMethod: "card" }));
check("adult with paymentMethod 'card' returns the Stripe URL with the processing fee line",
  cardExplicit.body.checkoutUrl === "https://checkout.invalid/s" && created[0]?.line_items.at(-1).price_data.product_data.name === "Processing fee");
reset();
const youthCard = await post(youth([kid(22)]));
check("paid youth with paymentMethod absent still returns the Stripe URL", youthCard.body.checkoutUrl === "https://checkout.invalid/s" && created.length === 1);
check("an unknown paymentMethod is rejected with 400 on both tracks",
  (await post(adultBody({ paymentMethod: "cash" }))).status === 400 && (await post(youth([kid(22)], { paymentMethod: "cash" }))).status === 400);

// ---------- Adult Zelle ----------
reset();
const az = await post(adultBody({ paymentMethod: "zelle" }));
await settle();
const azToken = tokenOf(az);
const azOpened = openRegistrationToken(azToken);
check("adult Zelle returns a confirmation URL on this site with ?t=", az.status === 200 && az.body.checkoutUrl?.startsWith(confirmationPrefix) && azToken !== "");
check("adult Zelle never calls Stripe", created.length === 0);
const azRow = rows[0];
check("adult Zelle logs one row with Status awaiting Zelle, Total = subtotal, $0.00 fee, blank Amount Charged",
  rows.length === 1 && azRow.Status === "awaiting Zelle (unverified email)" && azRow.Total === `$${(azOpened?.totalAmountCents / 100).toFixed(2)}` &&
  azOpened?.totalAmountCents > 0 && azRow["Processing Fee"] === "$0.00" && azRow["Amount Charged"] === "" && azRow["Stripe Session"] === "");
check("adult Zelle row: Zelle Reference just before Check-in Code, which stays last",
  azRow?.["Zelle Reference"] === zelleReferenceFor(azOpened?.ref ?? "") && lastColumn(azRow) === "Check-in Code" &&
  columns(azRow).at(-2) === "Zelle Reference" && azRow.Allergies === "Adult Person1: Gluten");
check("adult Zelle token: pay zelle, its reference, emailed, no allergies, no fee",
  azOpened?.pay === "zelle" && azOpened.zelleRef === azRow?.["Zelle Reference"] && azOpened.emailed === true &&
  azOpened.registrants.every((r) => !("l" in r)) && azOpened.registrants[0].m === 1);
check("adult Zelle check-in rows are awaiting_zelle with the reference",
  stored.length === 1 && stored[0].table === "checkin_people" && stored[0].rows.length === 2 &&
  stored[0].rows.every((r) => r.payment_status === "awaiting_zelle" && r.zelle_ref === azOpened?.zelleRef && r.stripe_session === null));
check("adult Zelle sends exactly one email, to the contact, with the ZEL- reference and Awaiting payment",
  emails.length === 1 && emails[0].to === "zelle-adult@example.com" && typeof emails[0].html === "string" &&
  emails[0].html.includes(zelleReferenceFor(azOpened?.ref ?? "")) && emails[0].html.includes("Awaiting payment"));
const azConf = await resolveRegistrationConfirmation({ year: 2027, token: azToken, retrieveSession: noSession });
check("adult Zelle token opens via registrationConfirmation as awaiting_zelle, not paid",
  azConf?.payment === "awaiting_zelle" && azConf.zelleRef === azOpened?.zelleRef && azConf.isPaid === false && azConf.isFree === false &&
  azConf.processingFeeCents === 0 && azConf.summary.totalAmountCents === azOpened?.totalAmountCents);
const tampered = azToken.slice(0, -2) + (azToken.at(-2) === "A" ? "B" : "A") + azToken.at(-1);
check("a tampered Zelle token is rejected",
  (await resolveRegistrationConfirmation({ year: 2027, token: tampered, retrieveSession: noSession })) === null);
check("a Zelle token for another year is rejected",
  (await resolveRegistrationConfirmation({ year: 2026, token: azToken, retrieveSession: noSession })) === null);

// ---------- Youth Zelle ----------
reset();
const yz = await post(youth([kid(22, { allergies: "Shellfish" }), kid(8)], { paymentMethod: "zelle" }));
await settle();
const yzOpened = openRegistrationToken(tokenOf(yz));
const yzCodes = checkinCodesFor(yzOpened ?? { ref: "", year: 0, registrants: [] });
check("youth Zelle returns a confirmation URL and never calls Stripe", yz.body.checkoutUrl?.startsWith(confirmationPrefix) && created.length === 0);
check("youth Zelle logs one row per person, awaiting Zelle, fee $0.00 on the first row only, no Amount Charged",
  rows.length === 2 && rows.every((r) => r.Status === "awaiting Zelle (unverified email)" && r["Amount Charged"] === "") &&
  rows[0]["Processing Fee"] === "$0.00" && rows[1]["Processing Fee"] === "");
check("youth Zelle rows carry the Zelle Reference before Check-in Code, which stays last",
  rows.every((r, i) => r["Zelle Reference"] === yzOpened?.zelleRef && columns(r).at(-2) === "Zelle Reference" &&
    lastColumn(r) === "Check-in Code" && r["Check-in Code"] === yzCodes[i]));
check("youth Zelle token is pay zelle with the subtotal and no allergies",
  yzOpened?.pay === "zelle" && yzOpened.totalAmountCents === 10000 && yzOpened.registrants.every((r) => !("l" in r)));
check("youth Zelle check-in rows are awaiting_zelle",
  checkinStored()?.rows.length === 2 && checkinStored().rows.every((r) => r.payment_status === "awaiting_zelle" && r.zelle_ref === yzOpened?.zelleRef));
check("youth Zelle token opens as awaiting_zelle",
  (await resolveRegistrationConfirmation({ year: 2027, token: tokenOf(yz), retrieveSession: noSession }))?.payment === "awaiting_zelle");

// ---------- Bank deposit, both tracks ----------
const dr = depositReferenceFor("some-ref");
check("a deposit reference is the same code as the Zelle one with DEP- first, and neither passes for the other",
  dr === zr.replace("ZEL-", "DEP-") && isWellFormedDepositReference(dr) && !isWellFormedDepositReference(zr) && !isWellFormedZelleReference(dr) &&
  !isWellFormedDepositReference("DEP-ILOU0000") && !isWellFormedDepositReference(undefined));
for (const [label, people, send] of [
  ["adult", 2, () => post(adultBody({ paymentMethod: "deposit", contactEmail: "deposit-adult@example.com" }))],
  ["youth", 2, () => post(youth([kid(22, { allergies: "Shellfish" }), kid(8)], { paymentMethod: "deposit", contactEmail: "deposit-youth@example.com" }))],
]) {
  reset();
  const res = await send();
  await settle();
  const opened = openRegistrationToken(tokenOf(res));
  const reference = depositReferenceFor(opened?.ref ?? "");
  check(`${label} deposit: a confirmation page on this site, never Stripe`, res.status === 200 && res.body.checkoutUrl?.startsWith(confirmationPrefix) && created.length === 0);
  check(`${label} deposit: sheet rows say awaiting bank deposit, no fee, with the Deposit Reference just before Check-in Code`,
    rows.length === (label === "adult" ? 1 : people) && rows[0]["Processing Fee"] === "$0.00" &&
    rows.every((r) => r.Status === "awaiting bank deposit (unverified email)" && r["Amount Charged"] === "" && r["Deposit Reference"] === reference &&
      !("Zelle Reference" in r) && columns(r).at(-2) === "Deposit Reference" && lastColumn(r) === "Check-in Code"));
  check(`${label} deposit: check-in rows are awaiting_deposit with the reference`,
    checkinStored()?.rows.length === people && checkinStored().rows.every((r) => r.payment_status === "awaiting_deposit" && r.zelle_ref === reference && r.stripe_session === null));
  const html = emails[0]?.html ?? "";
  check(`${label} deposit: one email with the account, the amount, the reference and the receipt step, and nothing about Zelle`,
    emails.length === 1 && /make your bank deposit/.test(emails[0].subject) && html.includes(bankDeposit.accountNumber) && html.includes(bankDeposit.accountName) &&
    html.includes(reference) && html.includes(`$${(opened.totalAmountCents / 100).toFixed(2)}`) && /photo of the receipt/.test(html) && html.includes("Awaiting payment") && !/zelle/i.test(html));
  const conf = await resolveRegistrationConfirmation({ year: 2027, token: tokenOf(res), retrieveSession: noSession });
  check(`${label} deposit: the link opens as awaiting a deposit, never as paid or free, without allergies`,
    conf?.payment === "awaiting_deposit" && conf.depositRef === reference && conf.zelleRef === undefined && !conf.isPaid && !conf.isFree &&
    conf.summary.registrants.every((r) => !("l" in r)));
  check(`${label} deposit: the link is refused for another year`, (await resolveRegistrationConfirmation({ year: 2026, token: tokenOf(res), retrieveSession: noSession })) === null);
  for (const [what, change] of [["a Zelle reference", { depositRef: zr }], ["no reference", { depositRef: undefined }], ["nothing owed", { totalAmountCents: 0 }]]) {
    check(`${label} deposit: a link with ${what} is refused`,
      (await resolveRegistrationConfirmation({ year: 2027, token: sealRegistrationToken({ ...opened, ...change }), retrieveSession: noSession })) === null);
  }
}
reset();
for (let i = 0; i < 4; i++) await post(youth([kid(22)], { paymentMethod: i % 2 ? "zelle" : "deposit", contactEmail: "mixed-cap@example.com" }));
await settle();
check("Zelle and deposit share one daily email allowance per address", emails.length === 3);
const mail = new URL(depositReceiptMailto("DEP-7K3Q9XPD", 12500));
check("the receipt email opens to the receipts address with the reference and the amount",
  mail.pathname === bankDeposit.receiptEmail && mail.searchParams.get("subject") === "Deposit receipt DEP-7K3Q9XPD" && /DEP-7K3Q9XPD[\s\S]*Name registered[\s\S]*\$125\.00/.test(mail.searchParams.get("body")));

// ---------- $0 with paymentMethod zelle behaves exactly as before ----------
reset();
const free = await post(youth([kid(5)], { paymentMethod: "zelle", contactEmail: "zelle-free@example.com" }));
await settle();
const freeOpened = openRegistrationToken(tokenOf(free));
check("$0 youth with paymentMethod zelle: free path (free status, no Zelle columns, no pay in token)",
  free.body.checkoutUrl?.startsWith(confirmationPrefix) && created.length === 0 && rows.length === 1 &&
  rows[0].Status === "free (email unverified)" && !("Zelle Reference" in rows[0]) && !("Processing Fee" in rows[0]) &&
  freeOpened && !("pay" in freeOpened) && !("zelleRef" in freeOpened) &&
  checkinStored()?.rows.every((r) => r.payment_status === "free" && !("zelle_ref" in r)));
const freeConf = await resolveRegistrationConfirmation({ year: 2027, token: tokenOf(free), retrieveSession: noSession });
check("$0 youth token still opens as free", freeConf?.payment === "free" && freeConf.isFree === true);

// ---------- Zelle email cap (own key) ----------
reset();
const cappedRes = [];
for (let i = 0; i < 4; i++) cappedRes.push(await post(youth([kid(22)], { paymentMethod: "zelle", contactEmail: "zelle-cap@example.com" })));
const capped = cappedRes.map((res) => openRegistrationToken(tokenOf(res)));
check("Zelle: first 3 per address per day seal emailed, the 4th does not",
  capped.slice(0, 3).every((t) => t?.emailed === true) && capped[3]?.emailed === undefined && capped[3]?.pay === "zelle");
check("Zelle: 4 registrations from one address send exactly 3 emails, and all 4 still get a confirmation URL",
  emails.length === 3 && emails.every((e) => e.to === "zelle-cap@example.com") &&
  cappedRes.every((res) => res.status === 200 && res.body.checkoutUrl?.startsWith(confirmationPrefix)));

// ---------- Padded or cased addresses share one cap and are used trimmed ----------
reset();
const paddedRes = [];
for (const contactEmail of ["v@x.com", " v@x.com", "V@X.COM ", "v@x.com\t"]) {
  paddedRes.push(await post(adultBody({ paymentMethod: "zelle", contactEmail, contactName: " A Adult\t", churchName: " CAC Example ", contactPhone: " 4435550100 " })));
}
await settle();
const paddedTokens = paddedRes.map((res) => openRegistrationToken(tokenOf(res)));
check("adult Zelle: \"v@x.com\", \" v@x.com\", \"V@X.COM \", \"v@x.com\\t\" share one cap: 3 emails in total, the 4th not emailed",
  paddedRes.every((res) => res.status === 200 && res.body.checkoutUrl?.startsWith(confirmationPrefix)) &&
  emails.length === 3 && paddedTokens.slice(0, 3).every((t) => t?.emailed === true) && paddedTokens[3]?.emailed === undefined);
check("adult Zelle: emails, sheet rows, check-in rows and tokens carry the trimmed address, name, church and phone",
  emails.every((e) => e.to.toLowerCase() === "v@x.com") &&
  rows.length === 4 && rows.every((r) => r["Contact Email"].toLowerCase() === "v@x.com" && r["Contact Name"] === "A Adult" &&
    r["Church Name"] === "CAC Example" && r["Contact Phone"] === "4435550100") &&
  stored.length === 4 && stored.every((s) => s.rows.every((r) => r.contact_email.toLowerCase() === "v@x.com" && r.contact_name === "A Adult")) &&
  paddedTokens.every((t) => t?.contactEmail.toLowerCase() === "v@x.com" && t.contactName === "A Adult"));
reset();
await post(adultBody({ contactEmail: "  card-pad@example.com\t" }));
check("adult card: Stripe customer_email is the trimmed address", created.length === 1 && created[0].customer_email === "card-pad@example.com");
reset();
const badEmails = ["<v@x.com>", "a@x.com,b@x.com", "a,b@x.com", "a;b@x.com", "v @x.com", "v@x.com>"];
const badRes = [];
for (const contactEmail of badEmails) badRes.push(await post(adultBody({ paymentMethod: "zelle", contactEmail })));
check("adult: \"<v@x.com>\", \"a@x.com,b@x.com\" and addresses with , ; > or inner whitespace are 400s; nothing logged, stored or sent",
  badRes.every((res) => res.status === 400 && res.body.error === "Please enter a valid email address") &&
  rows.length === 0 && stored.length === 0 && emails.length === 0 && created.length === 0);
const badYouth = [];
for (const contactEmail of ["<v@x.com>", "a,b@x.com"]) badYouth.push(await post(youth([kid(22)], { paymentMethod: "zelle", contactEmail })));
check("youth: \"<v@x.com>\" and \"a,b@x.com\" are 400s too", badYouth.every((res) => res.status === 400) && rows.length === 0 && emails.length === 0);

// ---------- Apps Script (docs copy): new columns go before a trailing Check-in Code ----------
// Runs the repo's sheets-webhook.gs appendRow against an in-memory sheet.
const gs = {};
vm.runInNewContext(readFileSync(path.join(root, "docs/google-apps-script/sheets-webhook.gs"), "utf8"), gs);
function fakeSheet(grid) {
  return {
    grid,
    getLastColumn: () => Math.max(0, ...grid.map((r) => r.length)),
    getRange: (row, col, nr = 1, nc = 1) => ({
      getValues: () => grid.slice(row - 1, row - 1 + nr).map((r) => Array.from({ length: nc }, (_, j) => r[col - 1 + j] ?? "")),
      setValues: (vals) => vals.forEach((v, i) => v.forEach((x, j) => { grid[row - 1 + i][col - 1 + j] = x; })),
    }),
    insertColumnsBefore: (col, n) => grid.forEach((r) => { if (r.length >= col) r.splice(col - 1, 0, ...Array(n).fill("")); }),
    appendRow: (r) => { grid.push(r); },
  };
}
const existing = fakeSheet([["Timestamp", "Status", "Check-in Code"], ["t0", "paid", "AB12"]]);
gs.appendRow(existing, { Status: "awaiting", "Zelle Reference": "ZEL-1", "Check-in Code": "CD34", Extra: "=HYPERLINK(1)" });
check("sheets-webhook.gs: on a tab ending in Check-in Code, new headers go just before it and old rows shift with it",
  JSON.stringify(existing.grid[0]) === JSON.stringify(["Timestamp", "Status", "Zelle Reference", "Extra", "Check-in Code"]) &&
  JSON.stringify(existing.grid[1]) === JSON.stringify(["t0", "paid", "", "", "AB12"]) &&
  JSON.stringify(existing.grid[2].slice(1)) === JSON.stringify(["awaiting", "ZEL-1", "'=HYPERLINK(1)", "CD34"]));
const plain = fakeSheet([["Timestamp", "Name"]]);
gs.appendRow(plain, { Name: "x", "=Odd": "y" });
check("sheets-webhook.gs: on any other tab new headers are appended at the end, formula guard kept",
  JSON.stringify(plain.grid[0]) === JSON.stringify(["Timestamp", "Name", "'=Odd"]) && JSON.stringify(plain.grid[1].slice(1)) === JSON.stringify(["x", "y"]));

// ---------- Admin action and page (source) ----------
const tsCode = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const read = (rel) => tsCode(readFileSync(path.join(root, rel), "utf8"));
const actions = read("app/admin/(protected)/check-in/actions.ts");
const mark = actions.split("export async function markPaymentReceived")[1]?.split("export async function")[0] ?? "";
check("markPaymentReceived calls await requireAdmin() first, then validates the id",
  /^\(id: string, formData\?: FormData\) \{\s*const \{ supabase \} = await requireAdmin\(\);\s*if \(!isCheckinId\(id\)\) throw new Error\(/.test(mark));
check("markPaymentReceived looks up the clicked awaiting row's ref (maybeSingle), failing closed on error",
  /\.select\("ref"\)\s*\.eq\("id", id\)\s*\.in\("payment_status", AWAITING\)\s*\.maybeSingle\(\);\s*if \(lookupError\) \{\s*console\.error\(`\[check-in\] markPaymentReceived failed for id \$\{id\}`\);\s*throw new Error\(/.test(mark));
check("markPaymentReceived marks the whole registration paid: update keyed on ref, still only where awaiting Zelle or a deposit, never on id",
  /const AWAITING = \["awaiting_zelle", "awaiting_deposit"\];/.test(actions) &&
  /if \(row\) \{\s*const \{ error \} = await supabase\s*\.from\("checkin_people"\)\s*\.update\(\{ payment_status: "paid" \}\)\s*\.eq\("ref", row\.ref\)\s*\.in\("payment_status", AWAITING\);/.test(mark) &&
  !/\.update\([^)]*\)\s*\.eq\("id"/.test(mark));
check("markPaymentReceived logs the id only, revalidates and redirects back like checkInPerson",
  /console\.error\(`\[check-in\] markPaymentReceived failed for id \$\{id\}`\);/.test(mark) && /revalidatePath\("\/admin\/check-in"\);/.test(mark) &&
  /redirect\(checkinPageHref\(formData\?\.get\("q"\), formData\?\.get\("year"\)\), RedirectType\.replace\);/.test(mark));
const page = read("app/admin/(protected)/check-in/page.tsx");
check("check-in page still calls await requireAdmin()", /await requireAdmin\(\)/.test(page));
check("page shows the Mark registration paid button, the warning and the badge only for awaiting_zelle or awaiting_deposit",
  /const byDeposit = person\.payment_status === "awaiting_deposit";\s*const awaiting = byDeposit \|\| person\.payment_status === "awaiting_zelle";/.test(page) &&
  /\{awaiting && \([\s\S]*Payment not received yet[\s\S]*markPaymentReceived\.bind\(null, person\.id\)[\s\S]*Mark registration paid[\s\S]*\)\}/.test(page) &&
  /awaiting \? byDeposit \? "Awaiting bank deposit" : "Awaiting Zelle payment"/.test(page) && /person\.zelle_ref/.test(page) && /zelle_ref/.test(page.match(/const COLUMNS =[^;]*;/)?.[0] ?? ""));
const migration = readFileSync(path.join(root, "supabase/migrations/0016_checkin_awaiting_zelle.sql"), "utf8").replace(/--.*$/gm, "");
check("migration 0016 replaces the payment_status check to allow awaiting_zelle and adds zelle_ref",
  /drop constraint checkin_people_payment_status_check;/.test(migration) &&
  /check \(payment_status in \('free', 'paid', 'awaiting_zelle'\)\)/.test(migration) && /add column zelle_ref text/.test(migration));
const depositMigration = readFileSync(path.join(root, "supabase/migrations/0030_checkin_awaiting_deposit.sql"), "utf8").replace(/--.*$/gm, "");
check("migration 0030 only widens the two checks: every older status and ZEL- references stay allowed",
  /check \(payment_status in \('free', 'paid', 'awaiting_zelle', 'awaiting_deposit'\)\)/.test(depositMigration) &&
  new RegExp(/~ '([^']+)'/.exec(depositMigration)[1]).test(dr) && new RegExp(/~ '([^']+)'/.exec(depositMigration)[1]).test(zr) &&
  (depositMigration.match(/drop constraint \w+/g) ?? []).join() === "drop constraint checkin_people_payment_status_allowed,drop constraint checkin_people_zelle_ref_check" && !/drop column|delete|update |truncate/i.test(depositMigration));

console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
