import { NextResponse, after } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { checkoutModeParams, checkoutResponseBody } from "@/lib/stripeEmbed";
import { writeToSheet } from "@/lib/sheetsWebhook";
import { clientIp, rateLimit, refundRateLimit } from "@/lib/rateLimit";
import { SITE_URL } from "@/lib/site";
import { currentOrNextConvention, activePricing, priceForCategory, type RegistrantCategory } from "@/lib/conventions";
import { encodeSummary, chunkForMetadata, fitsStripeMetadata, type RegistrationSummary } from "@/lib/checkoutSummary";
import { sealRegistrationToken } from "@/lib/registrationToken";
import { checkinCodesFor, checkinCodeSheetCell } from "@/lib/checkinCode";
import { deleteCheckinPeople, recordCheckinPeople, registeredNames } from "@/lib/checkinStore";
import { repeatedNames } from "@/lib/repeatRegistration";
import { depositReferenceFor, zelleReferenceFor } from "@/lib/zelleReference";
import { sendRegistrationConfirmationEmail } from "@/lib/registrationEmail";
import { FORM_HEADER, HONEYPOT_FIELD, looksLikeSpam } from "@/lib/spam";
import { TURNSTILE_ERROR, checkTurnstile } from "@/lib/turnstile";
import { processingFeeLineItem, processingFeeMetadata } from "@/lib/processingFee";
import { giftLineItems, parseGiftCents } from "@/lib/registrationGift";
import { adultSheetExtras, categoryForAge, EMAIL_RE, encodeMeals, parseMealsAndAllergies, parseYouthRegistration, youthSheetName, youthSheetRows } from "@/lib/youthRegistration";
import { childCareRows, needsChildCare, parseRegistrationCare } from "@/lib/childCare";
import { deleteChildCare, saveChildCare } from "@/lib/childCareStore";

/** Room for the sheet rows still being written after the response is sent. */
export const maxDuration = 60;

type RegisterRequestBody = {
  registrationType: "individual" | "group";
  churchName: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  /** Required, one per registration (both modes). */
  dccZone: string;
  /** Individual mode also sends meals / noMeals / allergies per person
   *  (parsed by parseMealsAndAllergies); group mode's are ignored. */
  registrants: { firstName: string; lastName: string; category: RegistrantCategory }[];
  isComplimentary?: boolean;
  staffPasscode?: string;
  /** Absent means "card". Ignored when the total is $0. */
  paymentMethod?: PaymentMethod;
};

type PaymentMethod = "zelle" | "card" | "deposit";

const VALID_CATEGORIES: RegistrantCategory[] = ["adult", "young_adult", "child"];
const VALID_REGISTRATION_TYPES: RegisterRequestBody["registrationType"][] = ["individual", "group"];
const MAX_REGISTRANTS = 30;
const MAX_FIELD_LENGTH = 120;
/** Free Youth & Child confirmation emails per recipient address per day. */
const YOUTH_CONFIRM_MAX = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
/** A per-address confirmation cap key: one allowance per address however it
 *  was padded or cased. */
const confirmCapKey = (prefix: string, email: string) => `${prefix}:${email.trim().toLowerCase()}`;
const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;
/** How long a sheet row may take. The Apps Script writes one row at a time, so
 *  a 30-person registration needs most of this. */
const SHEET_TIMEOUT_MS = 20_000;
/** The two ways to pay after registering. `status` is the sheet's until staff
 *  mark the registration paid. */
const TRANSFERS = {
  zelle: { status: "awaiting Zelle (unverified email)", checkin: "awaiting_zelle", column: "Zelle Reference", referenceFor: zelleReferenceFor },
  deposit: { status: "awaiting bank deposit (unverified email)", checkin: "awaiting_deposit", column: "Deposit Reference", referenceFor: depositReferenceFor },
} as const;
type TransferMethod = keyof typeof TRANSFERS;

// Every turned-away request logs one line saying why, from a fixed list: never
// anything the visitor typed (an error message can repeat it) and no IP.
const logRejected = (reason: string) => console.warn(`[register] rejected: ${reason}`);

function turnAway(reason: string, status: number, error: string, extra?: { reason: string; names?: string[] }): Response {
  logRejected(reason);
  return NextResponse.json({ error, ...extra }, { status });
}

/** Bots get a normal-looking success; nothing is recorded or priced. */
function fakeSuccess(reason: string): Response {
  logRejected(reason);
  return NextResponse.json({ success: true });
}

/** Stripe's error type and code. Its message can repeat the customer's email. */
function stripeErrorLabel(err: unknown): string {
  const { type, code } = (err ?? {}) as { type?: unknown; code?: unknown };
  const label = [type, code].filter((v) => typeof v === "string" && v !== "").join(" ");
  return label || (err instanceof Error ? err.name : "unknown");
}

type SheetWrite = {
  /** True only when a sheet is configured and every row landed. Never rejects. */
  saved: Promise<boolean>;
  /** The registration is being refused: says so below each row that landed, or still may. */
  cancel: () => Promise<void>;
};

// What a cancelling row repeats, so staff can tell which row it is about. The
// rest stays blank: no second copy of anyone's details, no amount to add up.
const CANCEL_KEEPS = new Set(["Ref", "Name", "Registrants", "Contact Name", "Contact Email", "Zelle Reference", "Deposit Reference", "Check-in Code"]);
const CANCELLED_STATUS = "NOT REGISTERED: the site could not save this in full and asked them to try again. Ignore the row with this check-in code.";

/** Writes a registration's sheet rows in parallel. The sheet can only be added
 *  to, so a row that has to be taken back gets another one saying so. */
function writeSheetRows(ref: string, formName: string, rows: Record<string, string>[]): SheetWrite {
  if (!process.env.SHEETS_WEBHOOK) return { saved: Promise.resolve(false), cancel: async () => {} };
  const results = Promise.all(rows.map((row) => writeToSheet(formName, row, SHEET_TIMEOUT_MS)));
  return {
    saved: results.then((outcomes) => {
      const lost = outcomes.filter((o) => o !== "saved").length;
      if (lost > 0) console.error(`[register] ${lost} of ${rows.length} sheet rows failed for ref ${ref}`);
      return lost === 0;
    }),
    cancel: async () => {
      const outcomes = await results;
      const cancelled = await Promise.all(
        rows.filter((_, i) => outcomes[i] !== "refused").map((row) => {
          const note = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, CANCEL_KEEPS.has(k) ? v : ""]));
          return writeToSheet(formName, { ...note, Status: CANCELLED_STATUS }, SHEET_TIMEOUT_MS);
        })
      );
      if (cancelled.some((o) => o !== "saved")) console.error(`[register] refused ref ${ref} may have sheet rows that do not say so`);
    },
  };
}

/** Whether anything holds this registration. When checkin_people does, the
 *  visitor need not wait for the sheet: after() keeps the function alive until
 *  the rows are written. Otherwise the sheet is the only record, so wait. When
 *  neither does, whatever did land is taken back: the visitor is told they are
 *  not registered, and their next try starts over. That happens in after(), so
 *  the form gets its answer before it gives up waiting. */
async function isRecorded(ref: string, inCheckin: boolean, sheet: SheetWrite): Promise<boolean> {
  if (inCheckin) {
    after(() => sheet.saved);
    return true;
  }
  if (await sheet.saved) return true;
  after(() => Promise.all([deleteCheckinPeople(ref), sheet.cancel()]));
  return false;
}

const notSaved = () =>
  turnAway("not saved", 503, "We couldn't save your registration just now, so you are not registered yet. Please try again in a minute.");

/** Someone on this registration is already registered with this email: ask
 *  before anything is saved or a payment page opens. The form sends the names
 *  back as registerAnyway to go ahead. Null when there is nothing to ask. */
async function askAboutRepeats(summary: RegistrationSummary, body: unknown): Promise<Response | null> {
  const names = repeatedNames(
    summary.registrants.map((r) => r.n),
    await registeredNames(summary.year, summary.contactEmail),
    (body as Record<string, unknown>).registerAnyway
  );
  if (names.length === 0) return null;
  // The text is for a page opened before the form could ask.
  return turnAway(
    "asked about a repeat",
    409,
    "Someone on this form is already registered with this email address, so nothing was sent and nothing was charged. Reload this page to see who, or to register them anyway.",
    { reason: "repeat", names }
  );
}

const PAYMENT_METHOD_ERROR = "paymentMethod must be 'zelle', 'card' or 'deposit'";

/** The body's paymentMethod ("card" when absent), or null if it is invalid. */
function parsePaymentMethod(body: unknown): PaymentMethod | null {
  const value = (body as Record<string, unknown>).paymentMethod;
  if (value === undefined) return "card";
  return value === "zelle" || value === "card" || value === "deposit" ? value : null;
}

// Zelle or bank deposit (either track, total > 0): no Stripe session and no processing fee,
// so the amount due is the subtotal. Like the free paths, the visitor goes
// straight to a confirmation page carrying a sealed token, here with
// pay and the registration's reference (lib/zelleReference.ts)
// so the page can show what to send and the reference to put on it. Nobody has proven
// they own contactEmail, the same risk as the free youth path, so the same
// per-address daily cap (own key) decides whether `emailed` is sealed.
// `logRows` writes the track's own sheet row(s) with the status and reference.
async function confirmByTransfer(
  method: TransferMethod,
  summary: RegistrationSummary,
  sealedRegistrants: RegistrationSummary["registrants"],
  logRows: (status: string, referenceColumn: Record<string, string>) => SheetWrite
): Promise<Response> {
  const transfer = TRANSFERS[method];
  const capKey = confirmCapKey("transfer-confirm", summary.contactEmail);
  const emailed = !!process.env.RESEND_API_KEY && rateLimit(capKey, YOUTH_CONFIRM_MAX, DAY_MS);
  let reference: string;
  let token: string;
  try {
    reference = transfer.referenceFor(summary.ref);
    token = sealRegistrationToken({
      ...summary,
      registrants: sealedRegistrants,
      pay: method,
      ...(method === "zelle" ? { zelleRef: reference } : { depositRef: reference }),
      ...(emailed ? { emailed: true } : {}),
    });
  } catch {
    return turnAway("confirmation link not sealed", 500, "Registration is temporarily unavailable");
  }
  const sheetRows = logRows(transfer.status, { [transfer.column]: reference });
  const inCheckin = await recordCheckinPeople(summary, { paymentStatus: transfer.checkin, zelleRef: reference });
  if (!(await isRecorded(summary.ref, inCheckin, sheetRows))) {
    if (emailed) refundRateLimit(capKey); // no email goes out
    return notSaved();
  }
  const checkoutUrl = `${SITE_URL}/events/cacna-${summary.year}/register/confirmation?t=${token}`;
  if (emailed) {
    // Awaited like the free youth path so the function cannot be suspended
    // mid-send. The helper never throws; a failed send is only logged.
    const sent = await sendRegistrationConfirmationEmail(summary, checkoutUrl, false, undefined, 0, { method, reference });
    if (!sent) console.error(`[register] ${method} confirmation email failed for ref ${summary.ref}`);
  }
  return NextResponse.json({ checkoutUrl });
}

// Plain, explicit checks rather than a schema library -- matches
// app/api/contact/route.ts's existing hand-rolled validation style.
function validateRequestBody(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return "Request body must be a JSON object";
  }

  const b = body as Partial<RegisterRequestBody>;

  if (typeof b.registrationType !== "string" || !VALID_REGISTRATION_TYPES.includes(b.registrationType)) {
    return "registrationType must be 'individual' or 'group'";
  }
  if (typeof b.contactName !== "string" || b.contactName.trim() === "") {
    return "contactName is required";
  }
  if (typeof b.contactEmail !== "string" || b.contactEmail.trim() === "") {
    return "contactEmail is required";
  }
  if (!EMAIL_RE.test(b.contactEmail.trim())) {
    return "Please enter a valid email address";
  }
  if (b.churchName != null && typeof b.churchName !== "string") {
    return "churchName must be a string";
  }
  if (b.contactPhone != null && typeof b.contactPhone !== "string") {
    return "contactPhone must be a string";
  }
  // One "DCC / Zone / Church" field: people who do not know their DCC or zone
  // enter their church name there.
  if (typeof b.dccZone !== "string" || b.dccZone.trim() === "") {
    return "DCC / Zone / Church is required";
  }
  if (typeof b.contactPhone !== "string" || (b.contactPhone.match(/\d/g) ?? []).length < 7) {
    return "Please enter a phone number we can reach you on";
  }
  for (const value of [b.contactName, b.contactEmail, b.churchName ?? "", b.contactPhone ?? "", b.dccZone]) {
    if (value.length > MAX_FIELD_LENGTH) {
      return `Each field must be ${MAX_FIELD_LENGTH} characters or fewer`;
    }
  }
  if (!Array.isArray(b.registrants) || b.registrants.length === 0) {
    return "registrants must be a non-empty array";
  }
  if (b.registrants.length > MAX_REGISTRANTS) {
    return `A registration can include at most ${MAX_REGISTRANTS} people. Please split larger groups into separate registrations.`;
  }
  for (const registrant of b.registrants) {
    if (!registrant || typeof registrant !== "object") {
      return "Each registrant must be an object";
    }
    const r = registrant as Partial<{ firstName: string; lastName: string; category: RegistrantCategory }>;
    if (typeof r.firstName !== "string" || r.firstName.trim() === "") {
      return "Each registrant must have a first name";
    }
    if (typeof r.lastName !== "string" || r.lastName.trim() === "") {
      return "Each registrant must have a last name (surname)";
    }
    if (r.firstName.length > MAX_FIELD_LENGTH || r.lastName.length > MAX_FIELD_LENGTH) {
      return `Each name must be ${MAX_FIELD_LENGTH} characters or fewer`;
    }
    if (typeof r.category !== "string" || !VALID_CATEGORIES.includes(r.category as RegistrantCategory)) {
      return `Invalid registrant category: ${String(r.category)}`;
    }
    // Everyone under 30 registers through the youth track, which derives the
    // fee category from their age on the server.
    if (r.category !== "adult") {
      return "This form is for adults 30 and over. Please register anyone under 30 through Youth & Child registration.";
    }
  }
  if (b.isComplimentary !== undefined && typeof b.isComplimentary !== "boolean") {
    return "isComplimentary must be a boolean";
  }
  if (parsePaymentMethod(b) === null) {
    return PAYMENT_METHOD_ERROR;
  }
  return null;
}

export async function POST(request: Request) {
  // 10 a minute: many families register over one church wifi.
  if (!rateLimit(`register:${clientIp(request.headers)}`, 10, 60_000)) {
    return turnAway(
      "rate limit",
      429,
      "Too many registrations came from this connection in the last minute. Nothing was sent. Please wait one minute, then try again.",
      { reason: "rate-limit" }
    );
  }

  // Same bot guards as app/api/contact: a direct API post that skips our own
  // form code (no FORM_HEADER), a filled honeypot, or a link-stuffed
  // submission gets a normal-looking success and is never recorded or priced.
  if (!request.headers.get(FORM_HEADER)) {
    return fakeSuccess("no form header");
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return turnAway("not JSON", 400, "Invalid JSON body");
  }

  const honeypot = rawBody && typeof rawBody === "object" ? (rawBody as Record<string, unknown>)[HONEYPOT_FIELD] : undefined;
  if (typeof honeypot === "string" && honeypot !== "") {
    return fakeSuccess("honeypot");
  }

  const turnstileToken = rawBody && typeof rawBody === "object" ? (rawBody as Record<string, unknown>).turnstileToken : undefined;
  const robot = await checkTurnstile(turnstileToken, clientIp(request.headers));
  if (!robot.ok) {
    return turnAway(
      robot.reason === "missing" ? "turnstile missing" : `turnstile rejected (${robot.codes})`,
      400,
      TURNSTILE_ERROR,
      { reason: "turnstile" }
    );
  }

  const track = rawBody && typeof rawBody === "object" ? ((rawBody as Record<string, unknown>).track ?? "adult") : "adult";
  if (track !== "adult" && track !== "youth") {
    return turnAway("validation: track", 400, "track must be 'adult' or 'youth'");
  }
  if (track === "youth") {
    return registerYouth(rawBody);
  }

  const validationError = validateRequestBody(rawBody);
  if (validationError) {
    return turnAway("validation: adult details", 400, validationError);
  }

  // The contact fields are trimmed once here, as the youth track's parser
  // does, so every writer below (cap key, sheet, check-in rows, Stripe,
  // email) sees the address the validator checked.
  const raw = rawBody as RegisterRequestBody;
  const body: RegisterRequestBody = {
    ...raw,
    contactName: raw.contactName.trim(),
    contactEmail: raw.contactEmail.trim(),
    churchName: typeof raw.churchName === "string" ? raw.churchName.trim() : null,
    contactPhone: (raw.contactPhone ?? "").trim(),
  };
  const dccZone = body.dccZone.trim();
  const giftParsed = parseGiftCents((rawBody as Record<string, unknown>).donationCents);
  if (!giftParsed.ok) return turnAway("validation: gift", 400, giftParsed.error);
  const gift = giftParsed.cents;

  // Individual mode: each person's meals (an explicit choice) and allergy
  // notes, under the youth track's rule. Group mode is a names-only list, so
  // anything sent there is ignored and its rows leave Meals / Allergies blank.
  const extras: { m: number; l?: string }[] = [];
  if (body.registrationType === "individual") {
    for (const [i, registrant] of body.registrants.entries()) {
      const who = body.registrants.length > 1 ? `Person ${i + 1}` : "This person";
      const choice = parseMealsAndAllergies(registrant as unknown as Record<string, unknown>, who);
      if (!choice.ok) return turnAway("validation: meals or allergies", 400, choice.error);
      extras.push({ m: encodeMeals(choice.meals), ...(choice.allergies ? { l: choice.allergies } : {}) });
    }
  }

  if (
    looksLikeSpam([
      body.contactName,
      body.contactEmail,
      body.churchName ?? "",
      body.contactPhone ?? "",
      dccZone,
      ...body.registrants.flatMap((r) => [r.firstName, r.lastName]),
      ...extras.map((e) => e.l ?? ""),
    ])
  ) {
    return fakeSuccess("spam links");
  }
  const isComplimentary = body.isComplimentary === true;

  // Complimentary (zero-price) registrations were removed. Reject any request
  // that still asks for one rather than quietly pricing it as a normal booking.
  if (isComplimentary) {
    return turnAway("complimentary", 403, "Complimentary registration is not available");
  }

  const cy = currentOrNextConvention();
  const tiers = activePricing(cy);

  if (!isComplimentary && tiers.length === 0) {
    return turnAway("registration not open", 409, "Registration is not open");
  }

  // Re-price every registrant from the server-side tiers looked up above --
  // any price the client sent is read nowhere below and is discarded
  // entirely. Child is always free per the fixed business rule, and a
  // Complimentary submission zeroes every registrant regardless of
  // category, so neither ever goes through the tier lookup -- the
  // Complimentary tab still works even when a category has no active tier
  // configured yet (e.g. a staff member testing the flow before pricing
  // goes live).
  const pricedRegistrants: { fullName: string; category: RegistrantCategory; priceCents: number }[] = [];
  for (const registrant of body.registrants) {
    const fullName = `${registrant.firstName.trim()} ${registrant.lastName.trim()}`;
    if (isComplimentary || registrant.category === "child") {
      pricedRegistrants.push({ fullName, category: registrant.category, priceCents: 0 });
      continue;
    }
    const price = priceForCategory(tiers, registrant.category);
    if (price === null) {
      return turnAway("no active price", 400, `No active price for category ${registrant.category}`);
    }
    pricedRegistrants.push({ fullName, category: registrant.category, priceCents: price });
  }

  const totalAmountCents = pricedRegistrants.reduce((sum, r) => sum + r.priceCents, 0);
  // A gift rides on a card payment for a paid registration; Zelle and free
  // registrations have no Stripe session to carry it.
  if (gift > 0 && (totalAmountCents === 0 || parsePaymentMethod(body) !== "card")) {
    return turnAway("validation: gift without card", 400, "A gift can be added when paying by card");
  }
  const ref = crypto.randomUUID();

  const summary: RegistrationSummary = {
    ref,
    year: cy.year,
    registrationType: body.registrationType,
    churchName: body.churchName ?? null,
    contactName: body.contactName,
    contactEmail: body.contactEmail,
    contactPhone: body.contactPhone || "",
    registrants: pricedRegistrants.map((r, i) => ({ n: r.fullName, c: r.category, ...extras[i] })),
    totalAmountCents,
    ...(gift > 0 ? { gift } : {}),
    isComplimentary,
    dcc: dccZone,
  };
  const question = await askAboutRepeats(summary, rawBody);
  if (question) return question;
  const encoded = encodeSummary(summary);

  // If every registrant is a child there's nothing for Stripe to charge --
  // log it now instead of waiting on a webhook, and send the visitor
  // straight to their confirmation (with each person's check-in code). The link carries
  // a server-sealed token (lib/registrationToken.ts), never the readable
  // summary, and the page re-verifies it.
  //
  // No email is sent on this path: nobody has proven they own contactEmail,
  // so emailing it would let anyone send church-branded mail to any address
  // for free. The confirmation page itself is the receipt, and the sheet row
  // is marked unverified so staff know the email was never confirmed.
  if (totalAmountCents === 0) {
    let token: string;
    try {
      // Allergy notes stay out of the token (it lives in the URL), as on
      // the youth track; the sheet row has them.
      token = sealRegistrationToken({ ...summary, registrants: summary.registrants.map((r) => ({ n: r.n, c: r.c, ...(r.m !== undefined ? { m: r.m } : {}) })) });
    } catch {
      return turnAway("confirmation link not sealed", 500, "Registration is temporarily unavailable");
    }
    const sheetRows = writeSheetRows(ref, `Registration — CACNA ${cy.year}`, [{
      "Registration Type": body.registrationType,
      "Church Name": body.churchName ?? "",
      "Contact Name": body.contactName,
      "Contact Email": body.contactEmail,
      "Contact Phone": body.contactPhone || "",
      "Registrants": summary.registrants.map((r) => `${r.n} (${r.c})`).join("; "),
      "Total": "$0.00",
      "Stripe Session": "",
      "Status": "free (email unverified)",
      ...adultSheetExtras(summary, cy.startIso),
      "Check-in Code": checkinCodeSheetCell(summary),
    }]);
    // Awaited so the serverless function cannot be suspended mid-write. The
    // registration fails only when the sheet write failed too.
    const inCheckin = await recordCheckinPeople(summary, { paymentStatus: "free" });
    if (!(await isRecorded(ref, inCheckin, sheetRows))) return notSaved();
    const checkoutUrl = `${SITE_URL}/events/cacna-${cy.year}/register/confirmation?t=${token}`;
    return NextResponse.json({ checkoutUrl });
  }

  const paymentMethod = parsePaymentMethod(body);
  if (paymentMethod === "zelle" || paymentMethod === "deposit") {
    return confirmByTransfer(
      paymentMethod,
      summary,
      summary.registrants.map((r) => ({ n: r.n, c: r.c, ...(r.m !== undefined ? { m: r.m } : {}) })),
      (status, referenceColumn) => writeSheetRows(ref, `Registration — CACNA ${cy.year}`, [{
        "Registration Type": body.registrationType,
        "Church Name": body.churchName ?? "",
        "Contact Name": body.contactName,
        "Contact Email": body.contactEmail,
        "Contact Phone": body.contactPhone || "",
        "Registrants": summary.registrants.map((r) => `${r.n} (${r.c})`).join("; "),
        "Total": dollars(totalAmountCents),
        "Processing Fee": dollars(0),
        "Amount Charged": "",
        "Stripe Session": "",
        "Status": status,
        ...adultSheetExtras(summary, cy.startIso),
        // New columns go before "Check-in Code" so it stays last.
        ...referenceColumn,
        "Check-in Code": checkinCodeSheetCell(summary),
      }])
    );
  }

  // The full summary (meals and allergies included) rides in the session
  // metadata for the webhook's sheet row and email. Refuse up front if it
  // cannot fit rather than let Stripe reject the session (4 = kind,
  // convention_year, subtotal_cents, processing_fee_cents).
  if (!fitsStripeMetadata(encoded, 4)) {
    return turnAway(
      "too many details for Stripe",
      400,
      "This registration has too many details to process in one payment. Please split it into two smaller registrations."
    );
  }

  const stripe = getStripeClient();
  // $0 line items (free child registrants mixed in with paid ones) aren't
  // sent to Stripe -- their names/categories travel in the encoded summary
  // instead, since they'd otherwise vanish once Stripe becomes the source
  // of truth for this registration.
  const payableRegistrants = pricedRegistrants.filter((r) => r.priceCents > 0);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Pinned to card: the processing fee is sized for cards, so a method
      // with a different cost (bank debit) must not appear here until the fee
      // follows it.
      payment_method_types: ["card"],
      line_items: [...payableRegistrants.map((r) => ({
        price_data: {
          currency: "usd",
          unit_amount: r.priceCents,
          product_data: { name: `CACNA ${cy.year} Convention registration — ${r.fullName} (${r.category})` },
        },
        quantity: 1,
      })), processingFeeLineItem(totalAmountCents), ...giftLineItems(gift)],
      customer_email: body.contactEmail,
      // Only the opaque session id travels in the URL; the confirmation page
      // reads the registration back from this session's own metadata.
      ...checkoutModeParams(`${SITE_URL}/events/cacna-${cy.year}/register/confirmation?session_id={CHECKOUT_SESSION_ID}`, `${SITE_URL}/events/cacna-${cy.year}/register`),
      metadata: {
        kind: "registration",
        convention_year: String(cy.year),
        ...chunkForMetadata("d", encoded),
        // totalAmountCents (and the summary) stay the subtotal; the fee is
        // its own line item and recorded separately here.
        ...processingFeeMetadata(totalAmountCents),
      },
    });

    return NextResponse.json({ ...checkoutResponseBody(session), sessionId: session.id });
  } catch (err) {
    return turnAway(`Stripe session failed (${stripeErrorLabel(err)})`, 500, "Failed to create checkout session");
  }
}

// Youth & Child track (everyone under 30). POST has already applied the rate
// limit, FORM_HEADER and honeypot guards. Each person's fee category comes
// from their age (lib/youthRegistration.ts), never from the client.
async function registerYouth(rawBody: unknown): Promise<Response> {
  const parsed = parseYouthRegistration(rawBody, { maxRegistrants: MAX_REGISTRANTS, maxFieldLength: MAX_FIELD_LENGTH });
  if (!parsed.ok) {
    return turnAway("validation: youth details", 400, parsed.error);
  }
  const complimentary = (rawBody as Record<string, unknown>).isComplimentary;
  if (complimentary !== undefined && typeof complimentary !== "boolean") {
    return turnAway("validation: complimentary", 400, "isComplimentary must be a boolean");
  }
  const paymentMethod = parsePaymentMethod(rawBody);
  if (paymentMethod === null) {
    return turnAway("validation: payment method", 400, PAYMENT_METHOD_ERROR);
  }
  const input = parsed.value;
  // Children's Ministry care details for everyone 12 and under
  // (lib/childCare.ts). Saved below, before anything else is written, and
  // kept out of the summary so they never reach the URL token, Stripe, the
  // sheet or the email.
  const careParsed = parseRegistrationCare(rawBody, input.registrants.map((r) => r.age));
  if (!careParsed.ok) {
    return turnAway("validation: child care details", 400, careParsed.error);
  }
  const care = careParsed.value;
  const giftParsed = parseGiftCents((rawBody as Record<string, unknown>).donationCents);
  if (!giftParsed.ok) return turnAway("validation: gift", 400, giftParsed.error);
  const gift = giftParsed.cents;

  if (
    looksLikeSpam([
      input.contactName,
      input.contactEmail,
      input.contactPhone,
      input.churchName,
      input.youthLeaderName,
      input.dccZone,
      ...input.registrants.flatMap((r) => [r.firstName, r.lastName, r.allergies]),
    ])
  ) {
    return fakeSuccess("spam links");
  }

  // Same rule as the adult track: complimentary registration was removed.
  if (complimentary === true) {
    return turnAway("complimentary", 403, "Complimentary registration is not available");
  }

  const cy = currentOrNextConvention();
  const tiers = activePricing(cy);
  if (tiers.length === 0) {
    return turnAway("registration not open", 409, "Registration is not open");
  }

  const priced: { registrant: RegistrationSummary["registrants"][number]; priceCents: number }[] = [];
  for (const r of input.registrants) {
    const category = categoryForAge(r.age);
    const price = category === "child" ? 0 : priceForCategory(tiers, category);
    if (price === null) {
      return turnAway("no active price", 400, `No active price for category ${category}`);
    }
    priced.push({
      registrant: {
        n: `${r.firstName} ${r.lastName}`,
        c: category,
        a: r.age,
        m: encodeMeals(r.meals),
        // A child's allergies live in the care details instead; a free-text
        // note sent for them anyway is dropped, never forwarded.
        ...(r.allergies && !needsChildCare(r.age) ? { l: r.allergies } : {}),
      },
      priceCents: price,
    });
  }

  const totalAmountCents = priced.reduce((sum, p) => sum + p.priceCents, 0);
  if (gift > 0 && (totalAmountCents === 0 || paymentMethod !== "card")) {
    return turnAway("validation: gift without card", 400, "A gift can be added when paying by card");
  }
  const summary: RegistrationSummary = {
    ref: crypto.randomUUID(),
    year: cy.year,
    registrationType: priced.length > 1 ? "group" : "individual",
    churchName: input.churchName,
    contactName: input.contactName,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone,
    registrants: priced.map((p) => p.registrant),
    totalAmountCents,
    ...(gift > 0 ? { gift } : {}),
    isComplimentary: false,
    youth: { leader: input.youthLeaderName, dcc: input.dccZone, guardian: input.guardianConfirmed },
  };
  // Before the care details are saved, so a question leaves nothing behind.
  const question = await askAboutRepeats(summary, rawBody);
  if (question) return question;

  // The full summary (allergies included) rides in the card path's session
  // metadata for the webhook's sheet rows and email. Refuse up front if it
  // cannot fit rather than let Stripe reject the session (4 = kind,
  // convention_year, subtotal_cents, processing_fee_cents). Checked before the
  // care details are saved, so this refusal leaves no care rows behind.
  const encoded = encodeSummary(summary);
  if (totalAmountCents > 0 && paymentMethod === "card" && !fitsStripeMetadata(encoded, 4)) {
    return turnAway(
      "too many details for Stripe",
      400,
      "This registration has too many details to process in one payment. Please split it into two smaller registrations."
    );
  }

  // Fail closed: a registration whose care details could not be stored is
  // refused before any sheet row, check-in row, email or payment, so a parent
  // never believes the ministry has their child's allergies when it does not.
  // Every later failure below deletes the rows again (discardCare), so a retry
  // leaves no orphans. A row left by a card checkout that is then abandoned
  // has no check-in row: the admin pages only show care rows that do, and the
  // purge query in migration 0026 removes them.
  const careRows = childCareRows({
    ref: summary.ref,
    year: cy.year,
    registrants: input.registrants.map((r) => ({ name: `${r.firstName} ${r.lastName}`, age: r.age })),
    care,
    guardian: { name: input.contactName, phone: input.contactPhone },
    now: new Date(),
  });
  if (!(await saveChildCare(summary.ref, careRows))) {
    return turnAway(
      "care details not saved",
      503,
      "We couldn't save your children's care details just now, so nothing was registered. Please try again in a minute."
    );
  }
  const discardCare = async () => {
    if (careRows.length > 0) await deleteChildCare(summary.ref);
  };

  // Everyone 19 or under: free -- one sheet row per person, straight to the
  // confirmation page, and a confirmation email to contactEmail. Nobody has
  // proven they own that address, so this path could make the site mail
  // anyone: each address gets at most YOUTH_CONFIRM_MAX free confirmations a
  // day (per instance, lib/rateLimit.ts), spam-looking submissions returned
  // above before reaching here, and the email carries only the names, age
  // groups, meals, length-capped allergy notes (all escaped) and the
  // church's fixed text. The sheet rows stay marked unverified. The sealed
  // token leaves allergy notes out (it lives in the URL); the sheet rows and
  // email have them.
  if (totalAmountCents === 0) {
    // Checked before sealing so the confirmation page can say an email was
    // attempted. Without Resend configured, skip silently (and spend no
    // slot), like every other optional integration here.
    const capKey = confirmCapKey("youth-confirm", input.contactEmail);
    const emailed = !!process.env.RESEND_API_KEY && rateLimit(capKey, YOUTH_CONFIRM_MAX, DAY_MS);
    let token: string;
    try {
      token = sealRegistrationToken({
        ...summary,
        registrants: summary.registrants.map((r) => ({ n: r.n, c: r.c, a: r.a, m: r.m })),
        ...(emailed ? { emailed: true } : {}),
      });
    } catch {
      await discardCare();
      return turnAway("confirmation link not sealed", 500, "Registration is temporarily unavailable");
    }
    const sheetRows = writeSheetRows(
      summary.ref,
      youthSheetName(cy.year),
      youthSheetRows(summary, { stripeSession: "", status: "free (email unverified)", startIso: cy.startIso, checkinCodes: checkinCodesFor(summary) })
    );
    // As on the adult free path.
    const inCheckin = await recordCheckinPeople(summary, { paymentStatus: "free" });
    if (!(await isRecorded(summary.ref, inCheckin, sheetRows))) {
      if (emailed) refundRateLimit(capKey); // no email goes out
      await discardCare();
      return notSaved();
    }
    const confirmationUrl = `${SITE_URL}/events/cacna-${cy.year}/register/confirmation?t=${token}`;
    if (emailed) {
      // Awaited so the serverless function cannot be suspended before the
      // send finishes. The helper never throws, and a failed send never fails
      // the registration, which is already recorded.
      const sent = await sendRegistrationConfirmationEmail(summary, confirmationUrl, true);
      if (!sent) console.error(`[register] youth confirmation email failed for ref ${summary.ref}`);
    }
    return NextResponse.json({ checkoutUrl: confirmationUrl });
  }

  if (paymentMethod !== "card") {
    const transferResponse = await confirmByTransfer(
      paymentMethod,
      summary,
      summary.registrants.map((r) => ({ n: r.n, c: r.c, a: r.a, m: r.m })),
      (status, referenceColumn) => writeSheetRows(summary.ref, youthSheetName(cy.year), youthSheetRows(summary, {
        stripeSession: "",
        status,
        startIso: cy.startIso,
        feeColumns: { "Processing Fee": dollars(0), "Amount Charged": "" },
        referenceColumn,
        checkinCodes: checkinCodesFor(summary),
      }))
    );
    if (!transferResponse.ok) await discardCare();
    return transferResponse;
  }

  // Card: the metadata fit was checked above, before the care details were saved.
  const stripe = getStripeClient();
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Pinned to card: the processing fee is sized for cards, so a method
      // with a different cost (bank debit) must not appear here until the fee
      // follows it.
      payment_method_types: ["card"],
      line_items: [
        ...priced
          .filter((p) => p.priceCents > 0)
          .map((p) => ({
            price_data: {
              currency: "usd",
              unit_amount: p.priceCents,
              product_data: { name: `CACNA ${cy.year} Convention registration — ${p.registrant.n} (${p.registrant.c})` },
            },
            quantity: 1,
          })),
        processingFeeLineItem(totalAmountCents),
        ...giftLineItems(gift),
      ],
      customer_email: input.contactEmail,
      ...checkoutModeParams(`${SITE_URL}/events/cacna-${cy.year}/register/confirmation?session_id={CHECKOUT_SESSION_ID}`, `${SITE_URL}/events/cacna-${cy.year}/register/youth`),
      metadata: {
        kind: "registration",
        convention_year: String(cy.year),
        ...chunkForMetadata("d", encoded),
        // Same split as the adult track: the summary keeps the subtotal and
        // the fee is its own line item, recorded here.
        ...processingFeeMetadata(totalAmountCents),
      },
    });
    return NextResponse.json(checkoutResponseBody(session));
  } catch (err) {
    await discardCare();
    return turnAway(`Stripe session failed (${stripeErrorLabel(err)})`, 500, "Failed to create checkout session");
  }
}
