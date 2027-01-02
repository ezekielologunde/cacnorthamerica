import { Resend } from "resend";
import { emailCard, emailShell, sender } from "@/lib/email";
import { escapeHtml } from "@/lib/html";
import { SITE_URL } from "@/lib/site";
import { PILGRIMAGE_INBOX } from "@/lib/pilgrimageRegistration";
import { editionPath, getEdition, groupDeposit } from "@/lib/pilgrimages";

// Emails for the Holy Land Pilgrimage registration
// (app/api/pilgrimage/register/route.ts). Both go out from the general
// cacna.org sender; replies are routed by an explicit replyTo instead of a
// new "pilgrimage" sender, because a sender's reply-to mailbox must exist on
// cacna.org and the pilgrimage team's mailbox is the Gmail address.

/** The team's notice: every submitted value, escaped. */
export function pilgrimageNoticeHtml(reference: string, rows: [string, string][]): string {
  const trs = rows
    .map(([k, v]) => `<tr><td style="padding:8px 14px;font-weight:600;color:#5f5e5a;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:8px 14px;color:#12141E">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  return emailShell({
    heading: "New pilgrimage registration",
    subheading: `Reference ${escapeHtml(reference)}. Match it to the Zelle memo when the deposit arrives. Reply to this email to reach the registrant.`,
    bodyHtml: `<table style="width:100%;border-collapse:collapse;background:#fff;border:1px solid #ECE9E4;border-radius:12px">${trs}</table>`,
  });
}

/** The registrant's confirmation. It goes to an address nobody has verified,
 *  so it repeats none of their free text: only the server-made reference and
 *  the number of travelers. */
export function pilgrimageConfirmationHtml(reference: string, travelers: number, edition: number): string {
  const e = getEdition(edition);
  const deposit = groupDeposit(edition, travelers);
  const amount = deposit ? `${deposit.total} deposit` : "deposit";
  const zelle = e?.zelle ?? PILGRIMAGE_INBOX;
  const ref = escapeHtml(reference);
  const who = travelers === 1 ? "1 traveler" : `${travelers} travelers`;
  const bodyHtml = `<div style="background:#fff;border:1px solid #ECE9E4;border-radius:16px;padding:24px 26px;margin-bottom:14px">
    <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#C81E3A">Your reference</p>
    <p style="margin:6px 0 0;font-size:28px;font-weight:800;color:#12141E;font-family:monospace;letter-spacing:2px">${ref}</p>
    <p style="margin:10px 0 0;font-size:14px;color:#5f5e5a;line-height:1.7">Registration for ${escapeHtml(who)}.</p>
  </div>
  ${emailCard("Send the deposit by Zelle", `Send your ${escapeHtml(amount)} by Zelle to <strong style="color:#12141E;font-family:monospace;font-size:18px">${escapeHtml(zelle)}</strong> and put <strong style="color:#12141E;font-family:monospace">${ref}</strong> in the Zelle memo.${deposit ? ` The deposit is ${escapeHtml(deposit.summary)}.` : ""}`)}
  <p style="margin:14px 0 0;font-size:14px;color:#5f5e5a;line-height:1.7">The ${escapeHtml(amount)} by Zelle holds ${travelers === 1 ? "your place" : `the places for all ${travelers} travelers`}. The pilgrimage team will confirm when your payment is matched to this registration.</p>
  <p style="margin:12px 0 0;font-size:14px;color:#5f5e5a;line-height:1.7">Can't use Zelle? <a href="${SITE_URL}${editionPath(edition)}/register#pr-pay-title" style="color:#C81E3A;font-weight:700">See the bank transfer details</a> on cacna.org and include <strong style="color:#12141E;font-family:monospace">${ref}</strong> with your payment.</p>
  <p style="margin:12px 0 0;font-size:14px;color:#5f5e5a;line-height:1.7">We never ask for passport numbers online. The team will collect passport details from you privately later.</p>
  <p style="margin:12px 0 0;font-size:13px;color:#8a8983;line-height:1.7">If you didn't register on cacna.org, you can safely ignore this email.</p>`;
  return emailShell({
    heading: "You're registered for the Holy Land Pilgrimage",
    subheading: escapeHtml(e?.dates && e.departure ? `${e.dates.label} · departing ${e.departure}` : `Holy Land Pilgrimage ${edition}`),
    bodyHtml,
    ctaHref: `${SITE_URL}${editionPath(edition)}`,
    ctaLabel: "Pilgrimage details",
    footerNote: `Sent via cacna.org · Questions? Reply to this email or write to ${escapeHtml(PILGRIMAGE_INBOX)}.`,
  });
}

/** Never throws: a courtesy on top of the team notice, so a failure here
 *  never changes the route's response. */
export async function sendPilgrimageConfirmation(email: string, reference: string, travelers: number, edition: number): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  try {
    const { error } = await new Resend(key).emails.send({
      from: sender("general").from,
      replyTo: PILGRIMAGE_INBOX,
      to: email,
      subject: `Your Holy Land Pilgrimage registration (${reference}) — CACNA`,
      html: pilgrimageConfirmationHtml(reference, travelers, edition),
    });
    if (error) console.error("[pilgrimage confirmation] Resend error:", error);
  } catch (err) {
    console.error("[pilgrimage confirmation] send failed:", err);
  }
}
