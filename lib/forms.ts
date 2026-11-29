import { FORM_HEADER } from "@/lib/spam";
import { SERVE_FORM_NAME, SERVE_INBOX } from "@/lib/serveSignup";
import { serveTeamNames } from "@/lib/serveTeams";
import { PILGRIMAGE_FORM_NAME, PILGRIMAGE_INBOX, passportLabel, roomLabel } from "@/lib/pilgrimageRegistration";
import { STORY_FORM_NAME, STORY_YEAR_UNSURE } from "@/lib/pilgrimageStory";

export type LeadData = Record<string, string>;

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Submit a lead/form to the church inbox.
 *
 * Posts to /api/contact which uses Resend when RESEND_API_KEY is set in the
 * environment. If the key is not configured the API returns {method:"mailto"}
 * and we fall back to opening the visitor's email client — so a submission is
 * never silently dropped.
 *
 * Returns "sent" (delivered by Resend) or "mailto" (handed to email client).
 */
export async function submitLead(data: LeadData, formName: string, turnstileToken = ""): Promise<"sent" | "mailto"> {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", [FORM_HEADER]: "1" },
    body: JSON.stringify({ ...data, formName, turnstileToken }),
  });

  if (!res.ok) throw new Error(`Submission failed (${res.status})`);

  const json: { success?: boolean; method?: string } = await res.json();

  if (json.method === "mailto") {
    const subject = encodeURIComponent(`${formName} — CACNA`);
    const body = encodeURIComponent(
      Object.entries(data)
        .filter(([, v]) => v.trim())
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n")
    );
    window.location.href = `mailto:info@cacna.org?subject=${subject}&body=${body}`;
    return "mailto";
  }

  return "sent";
}

/**
 * Submit a "Serve at the Convention" sign-up to /api/serve (same contract as
 * submitLead: {method:"mailto"} means Resend isn't set up, so the visitor's
 * email client opens with the sign-up addressed to SERVE_INBOX).
 *
 * Throws an Error carrying the server's message, and `field` when the server
 * names the field at fault.
 */
export async function submitServeSignup(
  data: { name: string; email: string; phone: string; note: string; teams: string[]; under18: boolean; guardianConsent: boolean; consent: boolean } & Record<string, unknown>,
  turnstileToken = "",
): Promise<"sent" | "mailto"> {
  const res = await fetch("/api/serve", {
    method: "POST",
    headers: { "Content-Type": "application/json", [FORM_HEADER]: "1" },
    body: JSON.stringify({ ...data, turnstileToken }),
  });
  const json: { success?: boolean; method?: string; error?: string; field?: string } = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error ?? ""), { field: json.field });

  if (json.method === "mailto") {
    const lines = [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      data.phone.trim() ? `Phone: ${data.phone}` : "",
      `Teams: ${serveTeamNames(data.teams).join(", ")}`,
      data.note.trim() ? `Experience / Availability: ${data.note}` : "",
      `Under 18: ${data.under18 ? "Yes" : "No"}`,
      data.under18 ? `Guardian Consent: ${data.guardianConsent ? "Yes" : "No"}` : "",
    ].filter(Boolean);
    const subject = encodeURIComponent(`${SERVE_FORM_NAME} — CACNA`);
    window.location.href = `mailto:${SERVE_INBOX}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
    return "mailto";
  }

  return "sent";
}

/** Holy Land Pilgrimage registration (/pilgrimage/register).
 *  Returns the server-made reference for the Zelle memo, and whether the
 *  team notice was sent or handed to the visitor's email app. `reference` is
 *  empty only when the server quietly dropped the post as spam. */
export async function submitPilgrimageRegistration(
  data: {
    fullName: string; email: string; phone: string; cityState: string; travelers: number;
    companions: { name: string; relationship: string }[]; room: string; shareWith: string; passport: string;
    citizenship: string; church: string; emergencyName: string; emergencyPhone: string; needs: string;
    depositAck: boolean; consent: boolean;
  } & Record<string, unknown>,
  turnstileToken = "",
): Promise<{ status: "sent" | "mailto"; reference: string }> {
  const res = await fetch("/api/pilgrimage/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", [FORM_HEADER]: "1" },
    body: JSON.stringify({ ...data, turnstileToken }),
  });
  const json: { success?: boolean; method?: string; reference?: string; error?: string; field?: string } = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error ?? ""), { field: json.field });
  const reference = typeof json.reference === "string" ? json.reference : "";

  if (json.method === "mailto") {
    const lines = [
      `Reference: ${reference}`,
      `Edition: ${String(data.edition ?? "")}`,
      `Lead traveler (as on passport): ${data.fullName}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone}`,
      `City / State: ${data.cityState}`,
      `Travelers: ${data.travelers}`,
      ...data.companions.map((c, i) => `Traveler ${i + 2}: ${c.name}${c.relationship.trim() ? ` (${c.relationship})` : ""}`),
      `Room preference: ${roomLabel(data.room)}`,
      data.shareWith.trim() ? `Share with: ${data.shareWith}` : "",
      `Passport: ${passportLabel(data.passport)}`,
      `Citizenship: ${data.citizenship}`,
      data.church.trim() ? `Church / Zone: ${data.church}` : "",
      `Emergency contact: ${data.emergencyName}, ${data.emergencyPhone}`,
      data.needs.trim() ? `Dietary / mobility / medical: ${data.needs}` : "",
    ].filter(Boolean);
    const subject = encodeURIComponent(`${PILGRIMAGE_FORM_NAME} ${reference} — CACNA`);
    window.location.href = `mailto:${PILGRIMAGE_INBOX}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
    return { status: "mailto", reference };
  }

  return { status: "sent", reference };
}

/** "Share your story" from /pilgrimage/stories (same contract as
 *  submitServeSignup: {method:"mailto"} means Resend isn't set up, so the
 *  visitor's email client opens with the story addressed to PILGRIMAGE_INBOX).
 *  Throws an Error carrying the server's message, and `field` when the server
 *  names the field at fault. */
export async function submitPilgrimageStory(
  data: { firstName: string; place: string; year: string; story: string; email: string; consent: boolean } & Record<string, unknown>,
  turnstileToken = "",
): Promise<"sent" | "mailto"> {
  const res = await fetch("/api/pilgrimage/story", {
    method: "POST",
    headers: { "Content-Type": "application/json", [FORM_HEADER]: "1" },
    body: JSON.stringify({ ...data, turnstileToken }),
  });
  const json: { success?: boolean; method?: string; error?: string; field?: string } = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error ?? ""), { field: json.field });

  if (json.method === "mailto") {
    const lines = [
      `First name: ${data.firstName}`,
      data.place.trim() ? `City / Church: ${data.place}` : "",
      `Year went: ${data.year === STORY_YEAR_UNSURE ? "Not sure" : data.year}`,
      data.email.trim() ? `Email: ${data.email}` : "",
      "Publish consent: Yes",
    ].filter(Boolean).concat("", data.story);
    const subject = encodeURIComponent(`${STORY_FORM_NAME} — CACNA`);
    window.location.href = `mailto:${PILGRIMAGE_INBOX}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
    return "mailto";
  }

  return "sent";
}
