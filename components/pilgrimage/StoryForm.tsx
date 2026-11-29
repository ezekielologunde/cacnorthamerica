"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { submitPilgrimageStory } from "@/lib/forms";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/spam";
import { TurnstileField, resetTurnstile } from "@/components/TurnstileField";
import { PILGRIMAGE_INBOX } from "@/lib/pilgrimageRegistration";
import { STORY_LIMITS, STORY_MIN, STORY_YEARS, STORY_YEAR_UNSURE, validatePilgrimageStory, type StoryField } from "@/lib/pilgrimageStory";

// Styles: app/(site)/[locale]/pilgrimage/stories/stories.css (ps-*), on top
// of the site's registration field classes (.reg-input, .reg-check) in
// app/globals.css, so this form reads like the other site forms.

const FIELD_IDS: Record<StoryField, string> = {
  firstName: "st-name",
  place: "st-place",
  year: "st-year",
  story: "st-story",
  email: "st-email",
  consent: "st-consent",
};

const optional = <span className="ps-optional">(optional)</span>;
const required = (
  <span className="ps-required">
    <span aria-hidden="true">*</span>
    <span className="sr-only">required</span>
  </span>
);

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

  const errorProps = (field: StoryField, describedBy?: string) => {
    const ids = [errField === field ? "st-error" : "", describedBy ?? ""].filter(Boolean).join(" ");
    return {
      "aria-invalid": errField === field || undefined,
      "aria-describedby": ids || undefined,
    };
  };

  // The message sits right under the field it belongs to; the live region at
  // the foot of the form announces it (and shows it when no field is named).
  const fieldError = (field: StoryField) =>
    errMsg && errField === field ? (
      <p id="st-error" className="ps-error">
        <AlertCircle size={18} strokeWidth={2.4} aria-hidden />
        <span>{errMsg}</span>
      </p>
    ) : null;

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
      <div role="status" className="ps-done">
        <span className="ps-done__icon" aria-hidden><CheckCircle2 size={34} strokeWidth={2.2} /></span>
        <h3 ref={doneRef} tabIndex={-1} className="ps-done__title">Thank you for sharing</h3>
        <p>
          {status === "sent"
            ? "The pilgrimage team has your story. They read every one before anything is published."
            : `Your email app should now open with your story ready to send to ${PILGRIMAGE_INBOX}. Please press send there to finish.`}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={status === "loading" || undefined}>
      {/* Honeypot: bots fill every input, people never see this one. */}
      <input type="text" name={HONEYPOT_FIELD} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      <p className="ps-form__hint">Fields marked {required} are required.</p>

      <div className="ps-pair">
        <div className="ps-field">
          <label htmlFor="st-name" className="ps-label">First name {required}</label>
          <input id="st-name" className="reg-input" required aria-required="true" {...errorProps("firstName")} type="text" maxLength={STORY_LIMITS.firstName} enterKeyHint="next" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          {fieldError("firstName")}
        </div>
        <div className="ps-field">
          <label htmlFor="st-place" className="ps-label">City or church {optional}</label>
          <input id="st-place" className="reg-input" {...errorProps("place")} type="text" maxLength={STORY_LIMITS.place} enterKeyHint="next" value={place} onChange={(e) => setPlace(e.target.value)} />
          {fieldError("place")}
        </div>
      </div>

      <div className="ps-field">
        <label htmlFor="st-year" className="ps-label">Year you went {required}</label>
        <select id="st-year" className="reg-input" required aria-required="true" {...errorProps("year")} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Choose a year</option>
          {STORY_YEARS.map((y) => <option key={y} value={String(y)}>{y}</option>)}
          <option value={STORY_YEAR_UNSURE}>Not sure</option>
        </select>
        {fieldError("year")}
      </div>

      <div className="ps-field">
        <label htmlFor="st-story" className="ps-label">Your story {required}</label>
        <textarea id="st-story" className="reg-input" required aria-required="true" {...errorProps("story", "st-story-count")} minLength={STORY_MIN} maxLength={STORY_LIMITS.story} placeholder="What did the pilgrimage mean to you? A place, a moment, a prayer." value={story} onChange={(e) => setStory(e.target.value)} />
        {fieldError("story")}
        <p id="st-story-count" className="ps-count">{story.length} / {STORY_LIMITS.story} characters</p>
      </div>

      <div className="ps-field">
        <label htmlFor="st-email" className="ps-label">Email {optional}</label>
        <p id="st-email-help" className="ps-help">Only if you would like a reply.</p>
        <input id="st-email" className="reg-input" {...errorProps("email", "st-email-help")} type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={STORY_LIMITS.email} autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        {fieldError("email")}
      </div>

      <div className="ps-field">
        <label htmlFor="st-consent" className="reg-check">
          <input id="st-consent" type="checkbox" required aria-required="true" {...errorProps("consent")} checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            You may publish my words on cacna.org. {required}
            <span className="ps-check__small">
              Only your first name, city or church and year appear with it; never your email (see the{" "}
              <Link href="/privacy">privacy policy</Link>).
            </span>
          </span>
        </label>
        {fieldError("consent")}
      </div>

      <TurnstileField />

      <div aria-live="assertive">
        {errMsg && (
          errField ? (
            <p className="sr-only">{errMsg}</p>
          ) : (
            <p id="st-error" role="alert" className="ps-error ps-error--form"><AlertCircle size={18} strokeWidth={2.4} aria-hidden /><span>{errMsg}</span></p>
          )
        )}
      </div>

      <button type="submit" disabled={status === "loading"} className="pj-btn pj-btn--gold ps-btn-gold ps-submit press">
        {status === "loading" ? "Sending…" : "Send my story"}
      </button>
    </form>
  );
}
