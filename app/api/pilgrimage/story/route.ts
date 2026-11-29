import { NextResponse, after } from "next/server";
import { Resend } from "resend";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { FORM_HEADER } from "@/lib/spam";
import { TURNSTILE_ERROR, verifyTurnstile } from "@/lib/turnstile";
import { logToSheetChecked } from "@/lib/sheetsWebhook";
import { emailShell, sender } from "@/lib/email";
import { PILGRIMAGE_INBOX } from "@/lib/pilgrimageRegistration";
import { STORY_FORM_NAME, honeypotFilled, storyFields, storyNoticeTable, validatePilgrimageStory } from "@/lib/pilgrimageStory";

// "Share your story" submissions from /pilgrimage/stories. Same guards, in the
// same order, as app/api/serve/route.ts: rate limit, form header, JSON,
// honeypot, Turnstile, validation (lib/pilgrimageStory.ts), then the team
// notice. No database table: the email and the sheet row (in after(), once
// the response is sent) are the record. Nothing is published automatically;
// the team adds an approved story to lib/pilgrimageStories.ts by hand.

export async function POST(req: Request) {
  if (!rateLimit(`pilgrimage-story:${clientIp(req.headers)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  // Direct API posts that skip our own form code are bots: fake success, drop.
  if (!req.headers.get(FORM_HEADER)) {
    return NextResponse.json({ success: true });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (honeypotFilled(body)) {
    return NextResponse.json({ success: true });
  }

  if (!(await verifyTurnstile(body.turnstileToken, clientIp(req.headers)))) {
    return NextResponse.json({ error: TURNSTILE_ERROR }, { status: 400 });
  }

  const result = validatePilgrimageStory(body);
  if (!result.ok) {
    if (result.spam) return NextResponse.json({ success: true });
    return NextResponse.json({ error: result.error, field: result.field }, { status: 400 });
  }
  const s = result.submission;
  const fields = storyFields(s);

  // Logs its own failure and never changes the response. Formula-escaped in
  // lib/sheetsWebhook.ts.
  after(async () => {
    await logToSheetChecked(STORY_FORM_NAME, fields);
  });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return NextResponse.json({ method: "mailto" });
  }

  // The team notice is the one step the response waits on: if it fails, the
  // form falls back to mailto so the team still receives the story.
  try {
    const { error } = await new Resend(key).emails.send({
      from: sender("general").from,
      to: PILGRIMAGE_INBOX,
      ...(s.email ? { replyTo: s.email } : {}),
      subject: `${STORY_FORM_NAME} — CACNA`,
      html: emailShell({
        heading: "New pilgrimage story",
        subheading: s.email
          ? "Shared on cacna.org/pilgrimage/stories with consent to publish. Reply to this email to reach the pilgrim."
          : "Shared on cacna.org/pilgrimage/stories with consent to publish. No email was given.",
        bodyHtml: storyNoticeTable(Object.entries(fields).filter(([, v]) => v.trim())),
      }),
    });
    if (error) {
      console.error("[pilgrimage story] Resend error:", error);
      return NextResponse.json({ method: "mailto" });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[pilgrimage story] send failed:", err);
    return NextResponse.json({ method: "mailto" });
  }
}
