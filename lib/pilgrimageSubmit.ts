// Posting the pilgrimage registration and naming what went wrong in plain
// language. Only relative imports, so lib/pilgrimageSubmit.test.mjs can run it
// under plain `node --test` with a stubbed fetch.

import { REFERENCE_RE, type PilgrimageField } from "./pilgrimageRegistration.ts";
import { listNames } from "./repeatRegistration.ts";
import { FORM_HEADER } from "./spam.ts";

export const SUBMIT_TIMEOUT_MS = 30_000;

export type SubmitErrorKind =
  /** The server named a field to fix; its own message is shown. */
  | "validation"
  /** Someone on the form is already registered: the visitor decides. */
  | "repeat"
  | "turnstile"
  | "rate-limit"
  /** No answer, so the registration may or may not have arrived. */
  | "timeout"
  | "network"
  | "server"
  /** Refused, for a reason the visitor can't fix. */
  | "refused"
  /** A "success" that carries no reference: nothing was recorded. */
  | "no-reference";

const MAYBE_ARRIVED =
  "so your registration may or may not have arrived. Your answers are still here. Before you send it again, check your email for a confirmation from us, or ask the pilgrimage team:";

/** Shown with restored answers when the last send never got its answer. */
export const EARLIER_MAYBE_ARRIVED =
  "You pressed the button before, but this page never got the answer, so your registration may already have arrived. Before you send it again, check your email for a confirmation from us, or ask the pilgrimage team:";

export const repeatMessage = (names: readonly string[]): string =>
  `${listNames(names)} ${names.length > 1 ? "are" : "is"} already registered for this trip with this email address, so nothing was sent this time. To add someone new, list only the new person. If a deposit is still owed, use the reference from the first registration. If you don't have it, contact the pilgrimage team:`;

const MESSAGES: Record<Exclude<SubmitErrorKind, "validation" | "repeat">, string> = {
  turnstile: "The robot check didn't accept this try, so your registration was not sent. Wait for the check to finish, then press the button again. If it keeps happening, contact the pilgrimage team:",
  "rate-limit": "There were too many tries from your internet connection, so this one was not sent. Wait one minute, then press the button again. If it keeps happening, contact the pilgrimage team:",
  timeout: `Our website took too long to answer, ${MAYBE_ARRIVED}`,
  network: `The connection was lost before our website could answer, ${MAYBE_ARRIVED}`,
  server: `Our website had a problem, ${MAYBE_ARRIVED}`,
  refused: "Our website couldn't accept your registration, so it was not sent. Your answers are still here. Please contact the pilgrimage team:",
  "no-reference": "We couldn't confirm your registration, and you don't have a reference yet. Please don't send a deposit. Contact the pilgrimage team so they can check:",
};

/** Kinds where the server may have saved the registration before the error. */
export const outcomeUnknown = (kind: SubmitErrorKind): boolean => kind === "timeout" || kind === "network" || kind === "server";

export class PilgrimageSubmitError extends Error {
  readonly kind: SubmitErrorKind;
  readonly field?: PilgrimageField;
  /** kind "repeat": who is already registered. */
  readonly names: string[];
  constructor(kind: Exclude<SubmitErrorKind, "validation" | "repeat">);
  constructor(kind: "validation", message: string, field: PilgrimageField);
  constructor(kind: "repeat", message: string, field: undefined, names: string[]);
  constructor(kind: SubmitErrorKind, message?: string, field?: PilgrimageField, names: string[] = []) {
    super(kind === "validation" || kind === "repeat" ? message : MESSAGES[kind]);
    this.kind = kind;
    this.field = field;
    this.names = names;
  }
}

type Reply = { method?: unknown; reference?: unknown; error?: unknown; field?: unknown; reason?: unknown; names?: unknown };

/** What the server's answer means: the reference, or a thrown PilgrimageSubmitError. */
function readReply(status: number, json: Reply): { status: "sent" | "mailto"; reference: string } {
  if (status < 200 || status >= 300) {
    if (status === 429) throw new PilgrimageSubmitError("rate-limit");
    if (status >= 500) throw new PilgrimageSubmitError("server");
    if (json.reason === "repeat" && Array.isArray(json.names)) {
      const names = json.names.filter((n): n is string => typeof n === "string");
      if (names.length > 0) throw new PilgrimageSubmitError("repeat", repeatMessage(names), undefined, names);
    }
    if (json.reason === "turnstile") throw new PilgrimageSubmitError("turnstile");
    if (typeof json.error === "string" && json.error && typeof json.field === "string") {
      throw new PilgrimageSubmitError("validation", json.error, json.field as PilgrimageField);
    }
    throw new PilgrimageSubmitError("refused");
  }
  if (typeof json.reference !== "string" || !REFERENCE_RE.test(json.reference)) throw new PilgrimageSubmitError("no-reference");
  return { status: json.method === "mailto" ? "mailto" : "sent", reference: json.reference };
}

export async function postPilgrimageRegistration(
  body: Record<string, unknown>,
  timeoutMs: number = SUBMIT_TIMEOUT_MS,
): Promise<{ status: "sent" | "mailto"; reference: string }> {
  // Not AbortSignal.timeout(): older phones don't have it.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  let status: number;
  let json: unknown;
  try {
    const res = await fetch("/api/pilgrimage/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", [FORM_HEADER]: "1" },
      body: JSON.stringify(body),
      signal: abort.signal,
    });
    status = res.status;
    json = await res.json().catch((e) => {
      // Not JSON (a host error page): the status decides. Anything else is a lost connection.
      if (e instanceof SyntaxError) return null;
      throw e;
    });
  } catch {
    throw new PilgrimageSubmitError(abort.signal.aborted ? "timeout" : "network");
  } finally {
    clearTimeout(timer);
  }
  return readReply(status, json && typeof json === "object" ? (json as Reply) : {});
}

/** The line beside the robot check, or "" when there is nothing to say.
 *  asked: the visitor pressed the button before the check had finished.
 *  button: the one to press next, as the message names it. */
export function robotMessage(status: "loading" | "ready" | "failed" | "expired", asked: boolean, button = "the button below"): string {
  if (status === "failed") return "The robot check didn't load, so this form can't be sent yet. Your answers are still here. Try the check again, or contact the pilgrimage team:";
  if (!asked) return "";
  if (status === "ready") return `The robot check is finished. Press ${button} to register.`;
  if (status === "expired") return `The robot check timed out. If it shows a box, tick it, then press ${button} again. If it keeps happening, contact the pilgrimage team:`;
  return `Your registration has not been sent yet: the robot check is still running. If it shows a box, tick it, then press ${button} again. If it doesn't finish, contact the pilgrimage team:`;
}
