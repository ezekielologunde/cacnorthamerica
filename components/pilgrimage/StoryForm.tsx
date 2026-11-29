"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { submitPilgrimageStory } from "@/lib/forms";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/spam";
import { TurnstileField, resetTurnstile } from "@/components/TurnstileField";
import { PILGRIMAGE_INBOX } from "@/lib/pilgrimageRegistration";
import { STORY_LIMITS, STORY_MIN, STORY_YEARS, STORY_YEAR_UNSURE, validatePilgrimageStory, type StoryField } from "@/lib/pilgrimageStory";

const FIELD_IDS: Record<StoryField, string> = {
  firstName: "st-name",
  place: "st-place",
  year: "st-year",
  story: "st-story",
  email: "st-email",
  consent: "st-consent",
};

const inputStyle: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  padding: "12px 14px", minHeight: 48, borderRadius: 12,
  border: "1.5px solid var(--line)", background: "var(--cream)",
  fontSize: 16, color: "var(--ink)",
  fontFamily: "var(--font-body)",
};
const labelStyle: React.CSSProperties = { display: "block", fontSize: 14, fontWeight: 600, color: "var(--ink-soft)", marginBottom: 6 };
const optional = <span style={{ fontWeight: 400, opacity: .6 }}>(optional)</span>;
const required = <span style={{ color: "var(--red)" }}>*</span>;
const checkRow: React.CSSProperties = { display: "flex", alignItems: "flex-start", gap: 10, fontSize: 15, color: "var(--ink)", lineHeight: 1.5, cursor: "pointer", minHeight: 44, paddingTop: 10 };
const checkbox: React.CSSProperties = { width: 20, height: 20, flexShrink: 0, marginTop: 1, accentColor: "var(--red)", cursor: "pointer" };

export function StoryForm() {
  const [firstName, setFirstName] = useState("");
  const [place, setPlace] = useState("");
  const [year, setYear] = useState("");
  const [story, setStory] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "mailto">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [errField, setErrField] = useState<StoryField | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const done = status === "sent" || status === "mailto";

  // The form is replaced by the thank-you message: move focus there so
  // keyboard and screen reader users aren't left on a removed button.
  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const errorProps = (field: StoryField) => ({
    "aria-invalid": errField === field || undefined,
    "aria-describedby": errField === field ? "st-error" : undefined,
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const invalid = (msg: string, field?: StoryField) => {
      setErrMsg(msg);
      setErrField(field ?? null);
      if (field) document.getElementById(FIELD_IDS[field])?.focus();
    };
    setErrMsg("");
    setErrField(null);

    const payload = { firstName, place, year, story, email, consent, [HONEYPOT_FIELD]: honeypot };
    const check = validatePilgrimageStory(payload);
    if (!check.ok && !check.spam) return invalid(check.error, check.field);

    setStatus("loading");
    const turnstileToken = new FormData(form).get(TURNSTILE_FIELD);
    try {
      const result = await submitPilgrimageStory(payload, typeof turnstileToken === "string" ? turnstileToken : "");
      setStatus(result);
    } catch (err) {
      resetTurnstile(form);
      setStatus("idle");
      const { message, field } = err as Error & { field?: StoryField };
      invalid(message || `Something went wrong. Please try again or email ${PILGRIMAGE_INBOX}.`, field);
    }
  }

  if (done) {
    return (
      <div role="status" style={{ textAlign: "center", padding: "28px 0" }}>
        <CheckCircle2 size={44} strokeWidth={2} aria-hidden style={{ color: "var(--red)", marginBottom: 14 }} />
        <h2 ref={doneRef} tabIndex={-1} style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 24, color: "var(--ink)", margin: "0 0 10px", outline: "none" }}>Thank you for sharing</h2>
        <p style={{ color: "var(--ink-soft)", fontSize: 15, lineHeight: 1.6, margin: 0 }}>
          {status === "sent"
            ? "The pilgrimage team has your story. They read every one before anything is published."
            : `Your email app should now open with your story ready to send to ${PILGRIMAGE_INBOX}. Please press send there to finish.`}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Honeypot: bots fill every input, people never see this one. */}
      <input type="text" name={HONEYPOT_FIELD} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(19px,2.5vw,26px)", color: "var(--ink)", margin: "0 0 20px", letterSpacing: "-0.4px" }}>
        Share your story
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: 12, marginBottom: 12 }}>
        <div>
          <label htmlFor="st-name" style={labelStyle}>First name {required}</label>
          <input id="st-name" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("firstName")} type="text" maxLength={STORY_LIMITS.firstName} enterKeyHint="next" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="st-place" style={labelStyle}>City or church {optional}</label>
          <input id="st-place" className="field-input" style={inputStyle} {...errorProps("place")} type="text" maxLength={STORY_LIMITS.place} enterKeyHint="next" value={place} onChange={(e) => setPlace(e.target.value)} />
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label htmlFor="st-year" style={labelStyle}>Year you went {required}</label>
        <select id="st-year" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("year")} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Choose a year</option>
          {STORY_YEARS.map((y) => <option key={y} value={String(y)}>{y}</option>)}
          <option value={STORY_YEAR_UNSURE}>Not sure</option>
        </select>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label htmlFor="st-story" style={labelStyle}>Your story {required}</label>
        <textarea id="st-story" className="field-input" style={{ ...inputStyle, minHeight: 160, resize: "vertical", lineHeight: 1.6 }} required aria-required="true" {...errorProps("story")} minLength={STORY_MIN} maxLength={STORY_LIMITS.story} placeholder="What did the pilgrimage mean to you? A place, a moment, a prayer." value={story} onChange={(e) => setStory(e.target.value)} />
        <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "6px 0 0", textAlign: "right" }} aria-live="polite">{story.length} / {STORY_LIMITS.story}</p>
      </div>

      <div style={{ marginBottom: 6 }}>
        <label htmlFor="st-email" style={labelStyle}>Email {optional} <span style={{ fontWeight: 400, opacity: .6 }}>Only if you would like a reply.</span></label>
        <input id="st-email" className="field-input" style={inputStyle} {...errorProps("email")} type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={STORY_LIMITS.email} autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>

      <label htmlFor="st-consent" style={{ ...checkRow, marginBottom: 18 }}>
        <input id="st-consent" type="checkbox" required aria-required="true" {...errorProps("consent")} checked={consent} onChange={(e) => setConsent(e.target.checked)} style={checkbox} />
        <span>
          You may publish my words on cacna.org. {required}{" "}
          <span style={{ color: "var(--ink-soft)", fontSize: 14 }}>
            Only your first name, city or church and year appear with it; never your email (see the{" "}
            <Link href="/privacy" style={{ color: "var(--red)", fontWeight: 700 }}>privacy policy</Link>).
          </span>
        </span>
      </label>

      <TurnstileField />

      {errMsg && (
        <p id="st-error" role="alert" style={{ color: "var(--red)", fontSize: 15, fontWeight: 600, margin: "0 0 14px" }}>{errMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="press"
        style={{ width: "100%", minHeight: 52, padding: "0 32px", borderRadius: 999, background: status === "loading" ? "var(--line)" : "linear-gradient(100deg,var(--blue),var(--red))", color: "#fff", fontWeight: 700, fontSize: 16, border: "none", cursor: status === "loading" ? "not-allowed" : "pointer" }}
      >
        {status === "loading" ? "Sending…" : "Send my story"}
      </button>
    </form>
  );
}
