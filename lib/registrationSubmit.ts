// Sending a convention registration (both forms) and naming what went wrong in
// plain language. No imports, so lib/registrationSubmit.test.mjs can run it
// under plain `node --test` with a fake request.

export const SUBMIT_TIMEOUT_MS = 30_000;

export type SubmitErrorKind =
  /** The server's own text says what to fix. */
  | "answer"
  /** The server's own text says nothing was saved. */
  | "not-saved"
  | "turnstile"
  | "rate-limit"
  /** No clear answer, so a Zelle or free registration may have arrived. */
  | "timeout"
  | "network"
  | "server"
  /** Refused without a reason we can show. */
  | "refused"
  /** A "success" that leads nowhere: nothing was recorded. */
  | "no-link";

const AGAIN = "If it keeps happening, contact us:";

/** Ends the messages for a Zelle or free registration with no clear answer. */
const MAYBE_ARRIVED =
  "so your registration may or may not have arrived. Your answers are still here. Before you send it again, check your email for a confirmation from us, or contact us:";

/** Shown with restored answers when the last send never got its answer. */
export const EARLIER_MAYBE_ARRIVED =
  "You pressed the button before, but this page never got the answer, so your registration may already have arrived. Before you send it again, check your email for a confirmation from us, or contact us:";

/** Shown above the button to someone back from the card payment page. */
export const EARLIER_CARD_PAGE =
  "You opened the card payment page before. If you already paid, don't pay again: check your email for our confirmation, or contact us:";

const CAUSE = {
  timeout: "Our website took too long to answer",
  network: "The connection was lost before our website could answer",
  server: "Our website had a problem",
};

export type Paying = {
  /** A card payment is due, so nothing is registered until it is paid. */
  card: boolean;
  /** The card payment page was opened earlier, so that one may have been paid. */
  cardPageShown: boolean;
};

function messageFor(kind: Exclude<SubmitErrorKind, "answer" | "not-saved">, { card, cardPageShown }: Paying): string {
  // No payment page opened on this try, so it cannot have charged anything. An
  // earlier try that did open one is another matter.
  const notCharged = cardPageShown
    ? "Nothing was charged for this try. If you already paid on the card payment page, don't pay again: check your email for our confirmation first."
    : "Nothing was charged for this try.";
  switch (kind) {
    case "timeout":
    case "network":
    case "server":
      return card
        ? `${CAUSE[kind]}, so the card payment page didn't open. ${notCharged} Your answers are still here, so you can press the button again. ${AGAIN}`
        : `${CAUSE[kind]}, ${MAYBE_ARRIVED}`;
    case "turnstile":
      return `The robot check didn't accept this try, so your registration was not sent. Wait for the check to finish, then press the button again. ${AGAIN}`;
    case "rate-limit":
      return `There were too many tries from your internet connection, so this one was not sent. Wait one minute, then press the button again. ${AGAIN}`;
    case "refused":
      return "Our website couldn't accept your registration, so it was not sent. Your answers are still here. Please contact us:";
    case "no-link":
      return card
        ? `The card payment page didn't open. ${notCharged} Please contact us so we can check:`
        : "We couldn't confirm your registration. Please don't send a payment yet. Contact us so we can check:";
  }
}

export class RegisterSubmitError extends Error {
  readonly kind: SubmitErrorKind;
  constructor(kind: SubmitErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
  /** Whether the message ends by pointing to our email and phone. */
  get contact(): boolean {
    return this.kind !== "answer";
  }
  /** The server may have saved a Zelle or free registration before the error. */
  get outcomeUnknown(): boolean {
    return this.kind === "timeout" || this.kind === "network" || this.kind === "server";
  }
}

/** The next page: Stripe's embedded checkout, or a link to Stripe or the confirmation. */
export type RegisterReply = { clientSecret: string } | { checkoutUrl: string };

function readReply(status: number, json: Record<string, unknown>, paying: Paying): RegisterReply {
  const fail = (kind: Exclude<SubmitErrorKind, "answer" | "not-saved">) => new RegisterSubmitError(kind, messageFor(kind, paying));
  const own = typeof json.error === "string" ? json.error : "";
  if (status < 200 || status >= 300) {
    if (status === 429) throw fail("rate-limit");
    // Our route's 503 always says that nothing was saved; a host's has no such text.
    if (status === 503 && own) throw new RegisterSubmitError("not-saved", `${own} ${AGAIN}`);
    if (status >= 500) throw fail("server");
    if (json.reason === "turnstile") throw fail("turnstile");
    if (own) throw new RegisterSubmitError("answer", own);
    throw fail("refused");
  }
  if (typeof json.clientSecret === "string" && json.clientSecret) return { clientSecret: json.clientSecret };
  if (typeof json.checkoutUrl === "string" && json.checkoutUrl) return { checkoutUrl: json.checkoutUrl };
  throw fail("no-link");
}

/** Runs `request` with a time limit. Resolves to the next page, or throws a
 *  RegisterSubmitError whose message is ready to show. */
export async function sendRegistration(
  request: (signal: AbortSignal) => Promise<Response>,
  paying: Paying,
  timeoutMs: number = SUBMIT_TIMEOUT_MS,
): Promise<RegisterReply> {
  // Not AbortSignal.timeout(): older phones don't have it.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeoutMs);
  let status: number;
  let json: unknown;
  try {
    const res = await request(abort.signal);
    status = res.status;
    json = await res.json().catch((e) => {
      // Not JSON (a host error page): the status decides. Anything else is a lost connection.
      if (e instanceof SyntaxError) return null;
      throw e;
    });
  } catch {
    const kind = abort.signal.aborted ? "timeout" : "network";
    throw new RegisterSubmitError(kind, messageFor(kind, paying));
  } finally {
    clearTimeout(timer);
  }
  return readReply(status, json && typeof json === "object" ? (json as Record<string, unknown>) : {}, paying);
}

/** The line beside the robot check, or "" when there is nothing to say.
 *  asked: the visitor pressed the button before the check had finished. */
export function robotMessage(status: "loading" | "ready" | "failed" | "expired", asked: boolean): string {
  if (status === "failed") return "The robot check didn't load, so this form can't be sent yet. Your answers are still here. Try the check again, or contact us:";
  if (!asked) return "";
  if (status === "ready") return "The robot check is finished. Press the button below to continue.";
  if (status === "expired") return `The robot check timed out. If it shows a box, tick it, then press the button below again. ${AGAIN}`;
  return "Your registration has not been sent yet: the robot check is still running. If it shows a box, tick it, then press the button below again. If it doesn't finish, contact us:";
}
