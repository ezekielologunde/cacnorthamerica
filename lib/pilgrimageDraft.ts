// Keeps a half-typed pilgrimage registration, and the reference once it is
// sent, in this browser tab (sessionStorage) so a reload or the back button
// loses neither. Used by components/pilgrimage/PilgrimageRegisterForm.tsx.
//
// The needs note (dietary, mobility, medical), the Turnstile token and the
// honeypot are not part of PilgrimageDraft, and packDraft() copies only the
// keys it names, so they are never stored. Storage can be blocked, full or
// edited by hand: every read is checked and every failure is ignored.

import {
  COMPANION_LIMITS,
  PASSPORT_OPTIONS,
  PILGRIMAGE_LIMITS,
  PILGRIMAGE_MAX_TRAVELERS,
  REFERENCE_RE,
  ROOM_OPTIONS,
  type Companion,
} from "./pilgrimageRegistration.ts";

const TEXT_KEYS = ["fullName", "email", "phone", "cityState", "shareWith", "citizenship", "church", "emergencyName", "emergencyPhone"] as const;

export type PilgrimageDraft = Record<(typeof TEXT_KEYS)[number], string> & {
  travelers: number;
  /** Always travelers - 1 entries. */
  companions: Companion[];
  room: string;
  passport: string;
  depositAck: boolean;
  consent: boolean;
};

export interface PilgrimageDone {
  status: "sent" | "mailto";
  reference: string;
  /** For the group's deposit total; missing on a registration saved before it was kept. */
  travelers?: number;
}

export const EMPTY_DRAFT: PilgrimageDraft = {
  fullName: "", email: "", phone: "", cityState: "", shareWith: "", citizenship: "", church: "", emergencyName: "", emergencyPhone: "",
  travelers: 1, companions: [], room: "", passport: "", depositAck: false, consent: false,
};

/** One entry per traveler after the first, keeping the ones already typed. */
export const resizeCompanions = (companions: Companion[], travelers: number): Companion[] =>
  Array.from({ length: travelers - 1 }, (_, i) => companions[i] ?? { name: "", relationship: "" });

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isTravelerCount = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= PILGRIMAGE_MAX_TRAVELERS;
const text = (v: unknown, max: number): string => (typeof v === "string" ? v.slice(0, max) : "");
const oneOf = (v: unknown, options: readonly { id: string }[]): string => options.find((o) => o.id === v)?.id ?? "";

/** Exactly the storable answers from `value`, whatever else it carries. */
export function packDraft(value: unknown): PilgrimageDraft {
  const v = isRecord(value) ? value : {};
  const travelers = isTravelerCount(v.travelers) ? v.travelers : 1;
  const companions = (Array.isArray(v.companions) ? v.companions : []).map((c: unknown) => {
    const o = isRecord(c) ? c : {};
    return { name: text(o.name, COMPANION_LIMITS.name), relationship: text(o.relationship, COMPANION_LIMITS.relationship) };
  });
  const draft: PilgrimageDraft = {
    ...EMPTY_DRAFT,
    travelers,
    companions: resizeCompanions(companions, travelers),
    room: oneOf(v.room, ROOM_OPTIONS),
    passport: oneOf(v.passport, PASSPORT_OPTIONS),
    depositAck: v.depositAck === true,
    consent: v.consent === true,
  };
  for (const key of TEXT_KEYS) draft[key] = text(v[key], PILGRIMAGE_LIMITS[key]);
  return draft;
}

const draftKey = (edition: number) => `cacna-pilgrimage-${edition}-draft`;
const doneKey = (edition: number) => `cacna-pilgrimage-${edition}-done`;
const sendingKey = (edition: number) => `cacna-pilgrimage-${edition}-sending`;

function read(key: string): unknown {
  try {
    return JSON.parse(window.sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: object | null): void {
  try {
    if (value) window.sessionStorage.setItem(key, JSON.stringify(value));
    else window.sessionStorage.removeItem(key);
  } catch {
    /* storage blocked or full: the form works without it */
  }
}

const isEmpty = (draft: PilgrimageDraft) => JSON.stringify(draft) === JSON.stringify(EMPTY_DRAFT);

/** The saved answers, or null when nothing was typed. */
export function loadDraft(edition: number): PilgrimageDraft | null {
  const draft = packDraft(read(draftKey(edition)));
  return isEmpty(draft) ? null : draft;
}

export function saveDraft(edition: number, value: PilgrimageDraft): void {
  const draft = packDraft(value);
  write(draftKey(edition), isEmpty(draft) ? null : draft);
}

export function loadDone(edition: number): PilgrimageDone | null {
  const v = read(doneKey(edition));
  if (!isRecord(v) || (v.status !== "sent" && v.status !== "mailto")) return null;
  if (typeof v.reference !== "string" || !REFERENCE_RE.test(v.reference)) return null;
  return { status: v.status, reference: v.reference, ...(isTravelerCount(v.travelers) && { travelers: v.travelers }) };
}

/** The registration went through: keep its reference and number of travelers, drop the typed answers. */
export function saveDone(edition: number, done: PilgrimageDone): void {
  write(draftKey(edition), null);
  write(sendingKey(edition), null);
  write(doneKey(edition), { status: done.status, reference: done.reference, travelers: done.travelers });
}

/** True from just before a send until its outcome is known, so a reload in
 *  between can warn that the registration may already have arrived. */
export function markSending(edition: number, unknown: boolean): void {
  write(sendingKey(edition), unknown ? { unknown } : null);
}

export function mayHaveArrived(edition: number): boolean {
  const v = read(sendingKey(edition));
  return isRecord(v) && v.unknown === true;
}

/** "Register someone else": forget the last registration. */
export function clearDone(edition: number): void {
  write(doneKey(edition), null);
}
