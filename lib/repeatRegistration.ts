// "Is this person already registered?" for the registration forms. A match is a
// question, never a refusal: two people can share a name, so the visitor can
// always register anyway. Callers compare only against registrations made with
// the same email address, and only after the robot check, so the answer tells a
// stranger nothing. Pure, so it runs under plain `node --test`.

/** One form of a name: case, accents, punctuation, spacing and word order ignored. */
const nameKey = (name: string): string =>
  name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").sort().join(" ");

/** The typed names already in `registered`, as typed, without repeats. Empty
 *  when the visitor has already said "register anyway" to every one of them
 *  (`accepted`, straight from the request body, so anything else is ignored). */
export function repeatedNames(typed: readonly string[], registered: readonly string[], accepted: unknown): string[] {
  const known = new Set(registered.map(nameKey).filter(Boolean));
  const found = [...new Map(typed.map((name) => [nameKey(name), name.trim()])).entries()].filter(([key]) => known.has(key));
  const ok = new Set((Array.isArray(accepted) ? accepted : []).filter((n): n is string => typeof n === "string").map(nameKey));
  return found.every(([key]) => ok.has(key)) ? [] : found.map(([, name]) => name);
}

/** "Ann One", "Ann One and Ben Two", "Ann One, Ben Two and Cara Three". */
export const listNames = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** Narrows PostgREST's ilike to `value`, ignoring case. PostgREST also reads * as
 *  "anything" and has no escape for it, so a * becomes "any one character":
 *  before showing anything from a row, compare its value with sameEmail too. */
export const ilikeExact = (value: string): string => value.replace(/[\\%_]/g, "\\$&").replace(/\*/g, "_");

export const sameEmail = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();
