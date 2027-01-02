// Server side of Cloudflare Turnstile. Verification is on only when
// TURNSTILE_SECRET_KEY is set, so forms keep working until the keys exist.
// The widget (components/TurnstileField.tsx) is on only when the public
// NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; set the two together.

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const TURNSTILE_ERROR = "We couldn't confirm you're not a robot. Please wait a moment and try again.";

export type TurnstileCheck =
  | { ok: true }
  | { ok: false; reason: "missing" }
  /** codes: Cloudflare's error codes, e.g. "timeout-or-duplicate". */
  | { ok: false; reason: "rejected"; codes: string };

/** Whether a submission carrying `token` should be accepted, and if not, why.
 *  Fails closed on a missing or rejected token; fails open if Cloudflare itself
 *  can't be reached, so an outage never blocks registrations or gifts (the
 *  per-IP rate limits and honeypots still apply). */
export async function checkTurnstile(token: unknown, ip: string): Promise<TurnstileCheck> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true };
  if (typeof token !== "string" || token === "") return { ok: false, reason: "missing" };
  if (token.length > 2048) return { ok: false, reason: "rejected", codes: "too-long" };
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, ...(ip && ip !== "unknown" ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`siteverify ${res.status}`);
    const data: { success?: boolean; "error-codes"?: string[] } = await res.json();
    if (data.success === true) return { ok: true };
    return { ok: false, reason: "rejected", codes: data["error-codes"]?.join(",") || "none" };
  } catch (e) {
    console.error("[turnstile] verification unavailable, allowing:", e);
    return { ok: true };
  }
}

/** checkTurnstile as a plain yes or no. */
export async function verifyTurnstile(token: unknown, ip: string): Promise<boolean> {
  return (await checkTurnstile(token, ip)).ok;
}
