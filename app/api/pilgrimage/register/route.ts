import { NextResponse, after } from "next/server";
import { Resend } from "resend";
import { createServiceClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { ilikeExact, repeatedNames, sameEmail } from "@/lib/repeatRegistration";
import { FORM_HEADER } from "@/lib/spam";
import { TURNSTILE_ERROR, checkTurnstile } from "@/lib/turnstile";
import { logToSheetChecked } from "@/lib/sheetsWebhook";
import { sender } from "@/lib/email";
import {
  CONFIRMATIONS_PER_DAY,
  PILGRIMAGE_FORM_NAME,
  PILGRIMAGE_INBOX,
  honeypotFilled,
  mayConfirmAgain,
  newPilgrimageReference,
  passportLabel,
  rejectionReason,
  roomLabel,
  validatePilgrimageRegistration,
  type PilgrimageRegistration,
} from "@/lib/pilgrimageRegistration";
import { pilgrimageNoticeHtml, sendPilgrimageConfirmation } from "@/lib/pilgrimageEmail";
import { awaitingDeposit } from "@/lib/pilgrimages";

// Holy Land Pilgrimage 2027 registrations from
// /pilgrimage/register. Same guards, in the same order, as
// app/api/serve/route.ts: rate limit, form header, JSON, honeypot, Turnstile,
// validation (lib/pilgrimageRegistration.ts), then the team notice. The save,
// sheet row and registrant confirmation run in after(), once the response is
// sent. No payment is taken here: the registrant sends the deposit by Zelle
// with the reference in the memo, and the team matches it by hand.
//
// Every turned-away submission logs one line saying why, with nothing the
// visitor typed and no IP address.

const logRejected = (reason: string) => console.warn(`[pilgrimage] rejected: ${reason}`);

const DAY_MS = 24 * 60 * 60 * 1000;

/** cacna.pilgrimage_registrations
 *  (supabase/migrations/0029_pilgrimage_registrations.sql). Until 0029 is
 *  applied the insert fails and is logged; the sheet row and the team email
 *  still carry the registration. */
async function saveRegistration(reference: string, r: PilgrimageRegistration): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase.from("pilgrimage_registrations").insert({
    reference,
    full_name: r.fullName,
    email: r.email,
    phone: r.phone,
    city_state: r.cityState,
    travelers: r.travelers,
    companions: r.companions.map((c) => ({ name: c.name, relationship: c.relationship })),
    room_preference: r.room,
    share_with: r.shareWith || null,
    passport_status: r.passport,
    citizenship: r.citizenship,
    church_zone: r.church || null,
    emergency_name: r.emergencyName,
    emergency_phone: r.emergencyPhone,
    needs_note: r.needs || null,
    deposit_ack: r.depositAck,
    consent: r.consent,
    edition: r.edition,
  });
  if (error) console.error("[pilgrimage] Supabase insert error:", error.message);
}

/** Up to CONFIRMATIONS_PER_DAY confirmations per address per day: a
 *  per-instance guard, then a check of the shared table. Must run before this
 *  registration is saved. If the lookup fails (or 0029 isn't applied), no
 *  reply; the registrant still saw the reference on screen. */
async function mayConfirm(email: string): Promise<boolean> {
  if (!rateLimit(`pilgrimage-reply:${email.toLowerCase()}`, CONFIRMATIONS_PER_DAY, DAY_MS)) return false;
  try {
    const supabase = createServiceClient();
    const { count, error } = await supabase
      .from("pilgrimage_registrations")
      .select("id", { count: "exact", head: true })
      .ilike("email", ilikeExact(email))
      .gte("created_at", new Date(Date.now() - DAY_MS).toISOString());
    return !error && mayConfirmAgain(count);
  } catch {
    return false;
  }
}

/** Everyone already registered for this edition with this email address. Empty
 *  if the lookup fails: a missed warning costs less than a lost registration. */
async function alreadyRegistered(email: string, edition: number): Promise<string[]> {
  try {
    const { data, error } = await createServiceClient()
      .from("pilgrimage_registrations")
      .select("email, full_name, companions")
      .eq("edition", edition)
      .ilike("email", ilikeExact(email))
      .abortSignal(AbortSignal.timeout(3000));
    if (error) throw new Error(error.code);
    return (data as { email: string; full_name: string; companions: { name: string }[] }[])
      .filter((row) => sameEmail(row.email, email))
      .flatMap((row) => [row.full_name, ...row.companions.map((c) => c.name)])
      .filter((name) => typeof name === "string");
  } catch (e) {
    console.error("[pilgrimage] repeat check failed:", e instanceof Error ? e.message : "error");
    return [];
  }
}

export async function POST(req: Request) {
  if (!rateLimit(`pilgrimage:${clientIp(req.headers)}`, 10, 60_000)) {
    logRejected("rate limit");
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  // Direct API posts that skip our own form code are bots: fake success, drop.
  if (!req.headers.get(FORM_HEADER)) {
    logRejected("no form header");
    return NextResponse.json({ success: true });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    logRejected("not JSON");
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    logRejected("not an object");
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (honeypotFilled(body)) {
    logRejected("honeypot");
    return NextResponse.json({ success: true });
  }

  const robot = await checkTurnstile(body.turnstileToken, clientIp(req.headers));
  if (!robot.ok) {
    logRejected(robot.reason === "missing" ? "turnstile missing" : `turnstile rejected (${robot.codes})`);
    return NextResponse.json({ error: TURNSTILE_ERROR, reason: "turnstile" }, { status: 400 });
  }

  const result = validatePilgrimageRegistration(body);
  if (!result.ok) {
    logRejected(rejectionReason(result));
    if (result.spam) return NextResponse.json({ success: true });
    return NextResponse.json({ error: result.error, field: result.field }, { status: 400 });
  }
  const r = result.registration;

  // The same person again? Ask once; the form sends the names back to go ahead.
  const repeats = repeatedNames([r.fullName, ...r.companions.map((c) => c.name)], await alreadyRegistered(r.email, r.edition), body.registerAnyway);
  if (repeats.length > 0) {
    logRejected("asked about a repeat");
    return NextResponse.json({ error: "Already registered", reason: "repeat", names: repeats }, { status: 409 });
  }

  const reference = newPilgrimageReference();

  const fields: Record<string, string> = {
    "Reference": reference,
    "Edition": String(r.edition),
    "Lead Traveler (as on passport)": r.fullName,
    "Email": r.email,
    "Phone": r.phone,
    "City / State": r.cityState,
    "Travelers": String(r.travelers),
    "Other Travelers": r.companions.map((c) => (c.relationship ? `${c.name} (${c.relationship})` : c.name)).join("; "),
    "Room Preference": roomLabel(r.room),
    "Share With": r.shareWith,
    "Passport": passportLabel(r.passport),
    "Citizenship": r.citizenship,
    "Church / Zone": r.church,
    "Emergency Contact": r.emergencyName,
    "Emergency Phone": r.emergencyPhone,
    "Dietary / Mobility / Medical": r.needs,
    "Deposit Understood": "Yes",
    "Contact Consent": "Yes",
    "Payment": awaitingDeposit(r.edition, r.travelers),
  };

  const key = process.env.RESEND_API_KEY;

  // Each step logs its own failure and none changes the response.
  after(async () => {
    // Before the save, so this registration doesn't count against itself.
    const confirm = key ? await mayConfirm(r.email) : false;
    await saveRegistration(reference, r).catch((e) => console.error("[pilgrimage] Supabase save failed:", e));
    // Formula-escaped in lib/sheetsWebhook.ts.
    await logToSheetChecked(PILGRIMAGE_FORM_NAME, fields);
    if (confirm) await sendPilgrimageConfirmation(r.email, reference, r.travelers, r.edition);
  });

  if (!key) {
    return NextResponse.json({ method: "mailto", reference });
  }

  // The team notice is the one step the response waits on: if it fails, the
  // form falls back to mailto so the team still hears of the registration.
  try {
    const { error } = await new Resend(key).emails.send({
      from: sender("general").from,
      to: PILGRIMAGE_INBOX,
      replyTo: r.email,
      subject: `${PILGRIMAGE_FORM_NAME} ${reference} — CACNA`,
      html: pilgrimageNoticeHtml(reference, Object.entries(fields).filter(([, v]) => v.trim())),
    });
    if (error) {
      console.error("[pilgrimage] Resend error:", error);
      return NextResponse.json({ method: "mailto", reference });
    }
    return NextResponse.json({ success: true, reference });
  } catch (err) {
    console.error("[pilgrimage] send failed:", err);
    return NextResponse.json({ method: "mailto", reference });
  }
}
