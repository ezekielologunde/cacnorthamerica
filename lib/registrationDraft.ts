// Keeps a half-typed adult convention registration in this browser tab
// (sessionStorage), so a reload, the Back button or a cancelled card payment
// does not lose it. Used by components/register/RegisterForm.tsx only: the
// Youth & Child form keeps nothing (owner decision, docs/obsidian/Decisions.md).
//
// Allergy notes, the Turnstile token and the honeypot are not part of
// RegistrationDraft, and packDraft() copies only the keys it names, so they are
// never stored. Storage can be blocked, full or edited by hand: every read is
// checked and every failure is ignored.

import { GIFT_MAX_CENTS } from "./registrationGift.ts";
import { MEAL_SLOTS, type MealSlot } from "./youthRegistration.ts";

const TEXT_KEYS = ["churchName", "contactName", "contactEmail", "contactPhone", "dccZone"] as const;
/** The longest value app/api/register/route.ts accepts in any field. */
const MAX_TEXT = 120;
const MAX_ROWS = 200;
const MAX_BULK = 20_000;

export type DraftRegistrant = { firstName: string; lastName: string; meals: MealSlot[]; noMeals: boolean };

export type RegistrationDraft = Record<(typeof TEXT_KEYS)[number], string> & {
  mode: "individual" | "group";
  registrants: DraftRegistrant[];
  /** The "Paste a list of names" box, before its names are added. */
  bulkNames: string;
  paymentMethod: "zelle" | "card" | "deposit";
  giftCents: number;
};

const EMPTY_ROW: DraftRegistrant = { firstName: "", lastName: "", meals: [], noMeals: false };

export const EMPTY_DRAFT: RegistrationDraft = {
  churchName: "", contactName: "", contactEmail: "", contactPhone: "", dccZone: "",
  mode: "individual", registrants: [EMPTY_ROW], bulkNames: "", paymentMethod: "zelle", giftCents: 0,
};

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max = MAX_TEXT): string => (typeof v === "string" ? v.slice(0, max) : "");

function packRow(value: unknown): DraftRegistrant {
  const v = isRecord(value) ? value : {};
  const chosen: unknown[] = Array.isArray(v.meals) ? v.meals : [];
  const meals = MEAL_SLOTS.filter((m) => chosen.includes(m));
  return { firstName: text(v.firstName), lastName: text(v.lastName), meals, noMeals: v.noMeals === true && meals.length === 0 };
}

/** Exactly the storable answers from `value`, whatever else it carries. */
export function packDraft(value: unknown): RegistrationDraft {
  const v = isRecord(value) ? value : {};
  const rows = (Array.isArray(v.registrants) ? v.registrants : []).slice(0, MAX_ROWS).map(packRow);
  const gift = v.giftCents;
  const draft: RegistrationDraft = {
    ...EMPTY_DRAFT,
    mode: v.mode === "group" ? "group" : "individual",
    registrants: rows.length > 0 ? rows : [EMPTY_ROW],
    bulkNames: text(v.bulkNames, MAX_BULK),
    paymentMethod: v.paymentMethod === "card" || v.paymentMethod === "deposit" ? v.paymentMethod : "zelle",
    giftCents: typeof gift === "number" && Number.isInteger(gift) && gift > 0 && gift <= GIFT_MAX_CENTS ? gift : 0,
  };
  for (const key of TEXT_KEYS) draft[key] = text(v[key]);
  return draft;
}

const draftKey = (year: number) => `cacna-convention-${year}-adult-draft`;
const sendingKey = (year: number) => `cacna-convention-${year}-adult-sending`;
const cardKey = (year: number) => `cacna-convention-${year}-adult-card`;

function read(key: string): unknown {
  try {
    return JSON.parse(window.sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    if (value) window.sessionStorage.setItem(key, JSON.stringify(value));
    else window.sessionStorage.removeItem(key);
  } catch {
    /* storage blocked or full: the form works without it */
  }
}

const isEmpty = (draft: RegistrationDraft) => JSON.stringify(draft) === JSON.stringify(EMPTY_DRAFT);

/** The saved answers, or null when nothing was typed. */
export function loadDraft(year: number): RegistrationDraft | null {
  const draft = packDraft(read(draftKey(year)));
  return isEmpty(draft) ? null : draft;
}

export function saveDraft(year: number, value: RegistrationDraft): void {
  const draft = packDraft(value);
  write(draftKey(year), isEmpty(draft) ? null : draft);
}

/** Forget the answers and everything noted about sending them. */
export function clearDraft(year: number): void {
  write(draftKey(year), null);
  write(sendingKey(year), null);
  write(cardKey(year), null);
}

/** True from just before a Zelle or free registration is sent until its outcome
 *  is known, so a reload in between can warn that it may already have arrived. */
export function markSending(year: number, unknown: boolean): void {
  write(sendingKey(year), unknown);
}

export function mayHaveArrived(year: number): boolean {
  return read(sendingKey(year)) === true;
}

/** The card payment page was opened for these answers, as this Stripe session.
 *  They are kept until it is paid. */
export function markCardPage(year: number, session: string): void {
  write(cardKey(year), { session });
}

const cardPage = (year: number) => {
  const page = read(cardKey(year));
  return isRecord(page) ? page : null;
};

export function cardPageShown(year: number): boolean {
  return cardPage(year) !== null;
}

/** The confirmation page of this paid session is showing: drop the answers that
 *  were paid for. Going back to an earlier confirmation must not clear the next
 *  person's answers, or the warning that their card page was opened. */
export function clearPaidDraft(year: number, session: string): void {
  if (cardPage(year)?.session === session) clearDraft(year);
}
