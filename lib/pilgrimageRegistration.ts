// The Holy Land Pilgrimage 2027 registration: its fixed vocabulary and the one
// validator both the form (components/pilgrimage/PilgrimageRegisterForm.tsx)
// and the route (app/api/pilgrimage/register/route.ts) use. Pure, with only
// relative imports, so lib/pilgrimageRegistration.test.mjs can run it under
// plain `node --test`.
//
// Payment is by Zelle only, sent by the registrant after this form; the team
// matches each Zelle to its registration by the reference code in the memo.
// Passport numbers, dates of birth and other ID numbers are never collected
// online: the team collects passport details privately later. Unknown keys in
// the body (passportNumber, dob, ...) are ignored, never stored or emailed.

import { HONEYPOT_FIELD, looksLikeSpam } from "./spam.ts";
import { currentEdition, formatUsd, getEdition, openEdition } from "./pilgrimages.ts";

/** Sheets tab (the Apps Script makes one per formName) and email subject. */
export const PILGRIMAGE_FORM_NAME = "Holy Land Pilgrimage Registration";

/** Where registration notices go, the Zelle recipient, and the mailto
 *  fallback when Resend is not set up (same address as the pilgrimage page). */
export const PILGRIMAGE_INBOX = "cacnapilgrimage@gmail.com";
// The featured edition's Zelle, deposit and price (lib/pilgrimages.ts).
const CURRENT = currentEdition();
export const PILGRIMAGE_ZELLE = CURRENT?.zelle ?? PILGRIMAGE_INBOX;
export const PILGRIMAGE_DEPOSIT = CURRENT?.deposit ? formatUsd(CURRENT.deposit) : "";
export const PILGRIMAGE_PRICE = CURRENT?.price ? formatUsd(CURRENT.price) : "";

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** A passport must be valid 6 months past the featured edition's return date. */
function passportValidLabel(): string {
  const end = CURRENT?.dates?.end;
  if (!end) return "Valid for at least 6 months after the return date";
  const d = new Date(`${end}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 6);
  return `Valid until at least ${longDate(d.toISOString().slice(0, 10))} (6+ months after ${longDate(end)})`;
}

export const PILGRIMAGE_MAX_TRAVELERS = 6;

export const PILGRIMAGE_LIMITS = {
  fullName: 200,
  email: 254,
  phone: 50,
  cityState: 120,
  shareWith: 200,
  citizenship: 100,
  church: 200,
  emergencyName: 200,
  emergencyPhone: 50,
  needs: 1000,
} as const;

export const COMPANION_LIMITS = { name: 200, relationship: 80 } as const;

export const ROOM_OPTIONS = [
  { id: "single", label: "Single room" },
  { id: "share", label: "Share with someone I name" },
  { id: "double", label: "Couple / double room" },
  { id: "none", label: "No preference" },
] as const;

export const PASSPORT_OPTIONS = [
  { id: "valid", label: passportValidLabel() },
  { id: "renew", label: "I need to renew it" },
  { id: "new", label: "I need a new passport" },
  { id: "unsure", label: "Not sure" },
] as const;

export type RoomPreference = (typeof ROOM_OPTIONS)[number]["id"];
export type PassportStatus = (typeof PASSPORT_OPTIONS)[number]["id"];

const ROOM_IDS: ReadonlySet<string> = new Set(ROOM_OPTIONS.map((o) => o.id));
const PASSPORT_IDS: ReadonlySet<string> = new Set(PASSPORT_OPTIONS.map((o) => o.id));

export const roomLabel = (id: string): string => ROOM_OPTIONS.find((o) => o.id === id)?.label ?? id;
export const passportLabel = (id: string): string => PASSPORT_OPTIONS.find((o) => o.id === id)?.label ?? id;

export interface Companion {
  name: string;
  relationship: string;
}

export interface PilgrimageRegistration {
  fullName: string;
  email: string;
  phone: string;
  cityState: string;
  travelers: number;
  /** The other travelers: always travelers - 1 entries. */
  companions: Companion[];
  room: RoomPreference;
  shareWith: string;
  passport: PassportStatus;
  citizenship: string;
  church: string;
  emergencyName: string;
  emergencyPhone: string;
  needs: string;
  /** The edition year (lib/pilgrimages.ts); open for registration. */
  edition: number;
  depositAck: true;
  consent: true;
}

type TextField = keyof typeof PILGRIMAGE_LIMITS;
export type PilgrimageField =
  | TextField
  | "travelers"
  | "room"
  | "passport"
  | "depositAck"
  | "consent"
  | "edition"
  | `companion-${number}`;

export type PilgrimageResult =
  | { ok: true; registration: PilgrimageRegistration }
  /** Honeypot filled or link-stuffed: answer with a normal success, store nothing. */
  | { ok: false; spam: true }
  | { ok: false; spam: false; error: string; field?: PilgrimageField };

/** Why the validator turned a submission away, for the server log: the field's
 *  name, never what was typed in it. */
export function rejectionReason(result: Extract<PilgrimageResult, { ok: false }>): string {
  return result.spam ? "spam links" : `validation: ${result.field ?? "body"}`;
}

/** Confirmation emails one address can get in a day: enough for someone who
 *  registers a few people separately, too few to flood a stranger's inbox. */
export const CONFIRMATIONS_PER_DAY = 3;

/** sentToday: registrations already saved for the address, null if unknown. */
export const mayConfirmAgain = (sentToday: number | null): boolean => sentToday !== null && sentToday < CONFIRMATIONS_PER_DAY;

const fail = (error: string, field?: PilgrimageField): PilgrimageResult => ({ ok: false, spam: false, error, field });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Every C0 control and DEL. Single-line fields lose all of them (newlines and
// tabs become spaces); the needs note keeps its line breaks.
const CONTROL_ALL = /[\u0000-\u001F\u007F]+/g;
const CONTROL_KEEP_NEWLINE = /[\u0000-\u0009\u000B-\u001F\u007F]+/g;

const cleanLine = (v: string) => v.replace(CONTROL_ALL, " ").replace(/\s{2,}/g, " ").trim();
const cleanNote = (v: string) => v.replace(/\r\n?/g, "\n").replace(CONTROL_KEEP_NEWLINE, " ").trim();

export function honeypotFilled(body: Record<string, unknown>): boolean {
  return !!body[HONEYPOT_FIELD];
}

/** Validates the JSON body the form sends:
 *  { fullName, email, phone, cityState, travelers, companions: [{name, relationship?}],
 *    room, shareWith?, passport, citizenship, church?, emergencyName, emergencyPhone,
 *    needs?, depositAck, consent, edition? }.
 *  edition defaults to the featured edition; it must be a registry year open
 *  for registration.
 *  Unknown keys are ignored (never stored, logged or emailed). */
export function validatePilgrimageRegistration(input: unknown): PilgrimageResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) return fail("Invalid request");
  const body = input as Record<string, unknown>;
  if (honeypotFilled(body)) return { ok: false, spam: true };

  const edition = body.edition ?? currentEdition()?.year;
  if (typeof edition !== "number" || !Number.isInteger(edition) || !getEdition(edition)) return fail("Invalid request", "edition");
  if (!openEdition(edition)) return fail(`Registration for the ${edition} pilgrimage is closed.`, "edition");

  const text = {} as Record<TextField, string>;
  for (const [key, max] of Object.entries(PILGRIMAGE_LIMITS) as [TextField, number][]) {
    const v = body[key];
    text[key] = "";
    if (v === undefined || v === null) continue;
    if (typeof v !== "string") return fail("Invalid request", key);
    if (v.length > max) return fail(`Please keep this to ${max} characters or fewer.`, key);
    text[key] = key === "needs" ? cleanNote(v) : cleanLine(v);
  }

  const flags = { depositAck: false, consent: false };
  for (const key of Object.keys(flags) as (keyof typeof flags)[]) {
    const v = body[key];
    if (v === undefined || v === null) continue;
    if (typeof v !== "boolean") return fail("Invalid request", key);
    flags[key] = v;
  }

  const travelers = body.travelers;
  if (typeof travelers !== "number" || !Number.isInteger(travelers) || travelers < 1 || travelers > PILGRIMAGE_MAX_TRAVELERS) {
    return fail(`Please choose between 1 and ${PILGRIMAGE_MAX_TRAVELERS} travelers.`, "travelers");
  }

  const rawCompanions = body.companions ?? [];
  if (!Array.isArray(rawCompanions) || rawCompanions.length > PILGRIMAGE_MAX_TRAVELERS) {
    return fail("Invalid request", "travelers");
  }
  if (rawCompanions.length !== travelers - 1) {
    return fail("Please give a name for each additional traveler.", "travelers");
  }
  const companions: Companion[] = [];
  for (let i = 0; i < rawCompanions.length; i++) {
    const c = rawCompanions[i] as unknown;
    if (!c || typeof c !== "object" || Array.isArray(c)) return fail("Invalid request", `companion-${i}`);
    const { name, relationship } = c as Record<string, unknown>;
    if (typeof name !== "string" || (relationship !== undefined && relationship !== null && typeof relationship !== "string")) {
      return fail("Invalid request", `companion-${i}`);
    }
    const rel = typeof relationship === "string" ? relationship : "";
    if (name.length > COMPANION_LIMITS.name || rel.length > COMPANION_LIMITS.relationship) {
      return fail("Please shorten this traveler's details.", `companion-${i}`);
    }
    companions.push({ name: cleanLine(name), relationship: cleanLine(rel) });
  }

  const room = body.room;
  const passport = body.passport;

  // Link-stuffed submissions are spam, whatever else is wrong with them.
  const allText = [...Object.values(text), ...companions.flatMap((c) => [c.name, c.relationship])];
  if (looksLikeSpam(allText)) return { ok: false, spam: true };

  if (!text.fullName) return fail("Please enter your full name as it appears on your passport.", "fullName");
  if (!text.email) return fail("Please enter your email address.", "email");
  if (!EMAIL_RE.test(text.email)) return fail("Please enter a valid email address.", "email");
  if (!text.phone) return fail("Please enter a phone number.", "phone");
  if (!text.cityState) return fail("Please enter your city and state.", "cityState");
  for (let i = 0; i < companions.length; i++) {
    if (!companions[i].name) return fail(`Please enter the full name of traveler ${i + 2}.`, `companion-${i}`);
  }
  if (typeof room !== "string" || !ROOM_IDS.has(room)) return fail("Please choose a room preference.", "room");
  if (room === "share" && !text.shareWith) return fail("Please tell us who you would like to share a room with.", "shareWith");
  if (typeof passport !== "string" || !PASSPORT_IDS.has(passport)) return fail("Please tell us about your passport.", "passport");
  if (!text.citizenship) return fail("Please enter your citizenship.", "citizenship");
  if (!text.emergencyName) return fail("Please enter an emergency contact's name.", "emergencyName");
  if (!text.emergencyPhone) return fail("Please enter an emergency contact's phone number.", "emergencyPhone");
  if (!flags.depositAck) return fail("Please tick the box to confirm you understand how the deposit works.", "depositAck");
  if (!flags.consent) return fail("Please tick the box to agree to be contacted about the pilgrimage.", "consent");

  return {
    ok: true,
    registration: {
      fullName: text.fullName,
      email: text.email,
      phone: text.phone,
      cityState: text.cityState,
      travelers,
      companions,
      room: room as RoomPreference,
      shareWith: text.shareWith,
      passport: passport as PassportStatus,
      citizenship: text.citizenship,
      church: text.church,
      emergencyName: text.emergencyName,
      emergencyPhone: text.emergencyPhone,
      needs: text.needs,
      edition,
      depositAck: true,
      consent: true,
    },
  };
}

// Crockford base32 (no I, L, O or U), as in lib/checkinCode.ts, so a code read
// off a phone and typed into a Zelle memo can't be misread.
const REF_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const REFERENCE_RE = /^PIL-[0-9A-HJKMNP-TV-Z]{6}$/;

/** A fresh registration reference, e.g. "PIL-7K3Q9M", for the Zelle memo.
 *  Random (not derived from the registration), 30 bits, so repeats are
 *  vanishingly rare; the table's unique constraint catches one if it ever
 *  happens. */
export function newPilgrimageReference(): string {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  let code = "";
  for (const b of bytes) code += REF_ALPHABET[b & 31];
  return `PIL-${code}`;
}
