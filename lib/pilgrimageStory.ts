// "Share your story" submissions from /pilgrimage/stories: the one validator
// both the form (components/pilgrimage/StoryForm.tsx) and the route
// (app/api/pilgrimage/story/route.ts) use. Pure, with only relative imports,
// so lib/pilgrimageStory.test.mjs can run it under plain `node --test`.
//
// Nothing is stored in the database: a submission is emailed to the
// pilgrimage team and logged as a sheet row. Publishing is a separate, manual
// step (lib/pilgrimageStories.ts). No photo uploads.

import { escapeHtml } from "./html.ts";
import { HONEYPOT_FIELD, looksLikeSpam } from "./spam.ts";
import { allEditionYears } from "./pilgrimages.ts";

/** Sheets tab (the Apps Script makes one per formName) and email subject. */
export const STORY_FORM_NAME = "Pilgrimage Story";

export const STORY_LIMITS = { firstName: 60, place: 120, email: 254, story: 1200 } as const;
export const STORY_MIN = 20;

/** Years a pilgrim can pick (every edition in lib/pilgrimages.ts, oldest first), plus "unsure" ("Not sure"). */
export const STORY_YEARS: readonly number[] = [...allEditionYears()].sort((a, b) => a - b);
export const STORY_YEAR_UNSURE = "unsure";

export interface PilgrimageStorySubmission {
  firstName: string;
  place: string;
  /** null when they chose "Not sure". */
  year: number | null;
  story: string;
  email: string;
  consent: true;
}

type TextField = keyof typeof STORY_LIMITS;
export type StoryField = TextField | "year" | "consent";

export type StoryResult =
  | { ok: true; submission: PilgrimageStorySubmission }
  /** Honeypot filled or link-stuffed: answer with a normal success, keep nothing. */
  | { ok: false; spam: true }
  | { ok: false; spam: false; error: string; field?: StoryField };

const fail = (error: string, field?: StoryField): StoryResult => ({ ok: false, spam: false, error, field });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Every C0 control and DEL. Single-line fields lose all of them; the story
// keeps its line breaks.
const CONTROL_ALL = /[\u0000-\u001F\u007F]+/g;
const CONTROL_KEEP_NEWLINE = /[\u0000-\u0009\u000B-\u001F\u007F]+/g;

const cleanLine = (v: string) => v.replace(CONTROL_ALL, " ").replace(/\s{2,}/g, " ").trim();
const cleanNote = (v: string) => v.replace(/\r\n?/g, "\n").replace(CONTROL_KEEP_NEWLINE, " ").trim();

export const storyYearLabel = (year: number | null): string => (year === null ? "Not sure" : String(year));

export function honeypotFilled(body: Record<string, unknown>): boolean {
  return !!body[HONEYPOT_FIELD];
}

/** Validates the JSON body the form sends:
 *  { firstName, place?, year: "2019".."2027" | "unsure", story, email?, consent }.
 *  Unknown keys are ignored (never logged or emailed). */
export function validatePilgrimageStory(input: unknown): StoryResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) return fail("Invalid request");
  const body = input as Record<string, unknown>;
  if (honeypotFilled(body)) return { ok: false, spam: true };

  const text = {} as Record<TextField, string>;
  for (const [key, max] of Object.entries(STORY_LIMITS) as [TextField, number][]) {
    const v = body[key];
    text[key] = "";
    if (v === undefined || v === null) continue;
    if (typeof v !== "string") return fail("Invalid request", key);
    if (v.length > max) return fail(`Please keep this to ${max} characters or fewer.`, key);
    text[key] = key === "story" ? cleanNote(v) : cleanLine(v);
  }

  const consent = body.consent;
  if (consent !== undefined && consent !== null && typeof consent !== "boolean") return fail("Invalid request", "consent");

  // Link-stuffed submissions are spam, whatever else is wrong with them.
  if (looksLikeSpam(Object.values(text))) return { ok: false, spam: true };

  if (!text.firstName) return fail("Please enter your first name.", "firstName");

  const rawYear = body.year;
  let year: number | null;
  if (rawYear === STORY_YEAR_UNSURE) year = null;
  else if (typeof rawYear === "string" && /^\d{4}$/.test(rawYear) && STORY_YEARS.includes(Number(rawYear))) year = Number(rawYear);
  else return fail("Please choose the year you went, or Not sure.", "year");

  if (text.story.length < STORY_MIN) return fail(`Please write at least ${STORY_MIN} characters.`, "story");
  if (text.email && !EMAIL_RE.test(text.email)) return fail("Please enter a valid email address, or leave it blank.", "email");
  if (consent !== true) return fail("Please tick the box to let us publish your words on cacna.org.", "consent");

  return {
    ok: true,
    submission: { firstName: text.firstName, place: text.place, year, story: text.story, email: text.email, consent: true },
  };
}

/** The labelled values for the team's email and the sheet row. */
export function storyFields(s: PilgrimageStorySubmission): Record<string, string> {
  return {
    "First Name": s.firstName,
    "City / Church": s.place,
    "Year Went": storyYearLabel(s.year),
    "Story": s.story,
    "Email": s.email,
    "Publish Consent": "Yes",
  };
}

/** The table in the team's notice: every value escaped, line breaks kept. */
export function storyNoticeTable(rows: [string, string][]): string {
  const trs = rows
    .map(([k, v]) => `<tr><td style="padding:8px 14px;font-weight:600;color:#5f5e5a;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:8px 14px;color:#12141E">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  return `<table style="width:100%;border-collapse:collapse;background:#fff;border:1px solid #ECE9E4;border-radius:12px">${trs}</table>`;
}
