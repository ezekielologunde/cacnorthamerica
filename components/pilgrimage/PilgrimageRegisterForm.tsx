"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, CheckCircle2, Copy } from "lucide-react";
import { submitPilgrimageRegistration } from "@/lib/forms";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/spam";
import { TurnstileField, resetTurnstile } from "@/components/TurnstileField";
import { CopiedAnnouncer, useCopied } from "@/components/register/CopyButton";
import {
  COMPANION_LIMITS,
  PASSPORT_OPTIONS,
  PILGRIMAGE_DEPOSIT,
  PILGRIMAGE_INBOX,
  PILGRIMAGE_LIMITS,
  PILGRIMAGE_MAX_TRAVELERS,
  PILGRIMAGE_ZELLE,
  ROOM_OPTIONS,
  validatePilgrimageRegistration,
  type PilgrimageField,
} from "@/lib/pilgrimageRegistration";

// Styles: app/(site)/[locale]/pilgrimage/[year]/register/register.css (pr-*),
// on top of the site's registration field classes (.reg-input, .reg-check) in
// app/globals.css, so this form reads like the convention registration.

const fieldId = (field: PilgrimageField): string => {
  if (field.startsWith("companion-")) return `p-${field}-name`;
  if (field === "room") return `p-room-${ROOM_OPTIONS[0].id}`;
  if (field === "passport") return `p-passport-${PASSPORT_OPTIONS[0].id}`;
  return `p-${field}`;
};

const optional = <span className="pr-optional">(optional)</span>;
const required = (
  <span className="pr-required">
    <span aria-hidden="true">*</span>
    <span className="sr-only">required</span>
  </span>
);

function CopyLine({ label, isCopied, onCopy, dark = false }: { label: string; isCopied: boolean; onCopy: () => void; dark?: boolean }) {
  return (
    <button type="button" className={dark ? "pr-copy pr-copy--dark press" : "pr-copy press"} onClick={onCopy}>
      {isCopied ? <Check size={17} strokeWidth={2.6} aria-hidden /> : <Copy size={17} strokeWidth={2.2} aria-hidden />}
      {isCopied ? "Copied" : label}
    </button>
  );
}

/** edition: the year this page registers for; sent with the form and checked by the route. */
export function PilgrimageRegisterForm({ edition }: { edition: number }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cityState, setCityState] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [companions, setCompanions] = useState<{ name: string; relationship: string }[]>([]);
  const [room, setRoom] = useState("");
  const [shareWith, setShareWith] = useState("");
  const [passport, setPassport] = useState("");
  const [citizenship, setCitizenship] = useState("");
  const [church, setChurch] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [needs, setNeeds] = useState("");
  const [depositAck, setDepositAck] = useState(false);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "mailto">("idle");
  const [reference, setReference] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [errField, setErrField] = useState<PilgrimageField | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const { copied, copy } = useCopied();
  const done = status === "sent" || status === "mailto";

  // The form is replaced by the confirmation: move focus there so keyboard
  // and screen reader users aren't left on a removed button.
  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  function changeTravelers(n: number) {
    setTravelers(n);
    setCompanions((prev) => Array.from({ length: n - 1 }, (_, i) => prev[i] ?? { name: "", relationship: "" }));
  }
  function setCompanion(i: number, key: "name" | "relationship", value: string) {
    setCompanions((prev) => prev.map((c, j) => (j === i ? { ...c, [key]: value } : c)));
  }

  const errorProps = (field: PilgrimageField) => ({
    "aria-invalid": errField === field || undefined,
    "aria-describedby": errField === field ? "p-error" : undefined,
  });

  // The message sits right under the field it belongs to; the live region at
  // the foot of the form announces it (and shows it when no field is named).
  const fieldError = (field: PilgrimageField) =>
    errMsg && errField === field ? (
      <p id="p-error" className="pr-error">
        <AlertCircle size={18} strokeWidth={2.4} aria-hidden />
        <span>{errMsg}</span>
      </p>
    ) : null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const invalid = (msg: string, field?: PilgrimageField) => {
      setErrMsg(msg);
      setErrField(field ?? null);
      if (field) document.getElementById(fieldId(field))?.focus();
    };
    setErrMsg("");
    setErrField(null);

    const payload = {
      fullName, email, phone, cityState, travelers, companions,
      room, shareWith: room === "share" ? shareWith : "", passport, citizenship, church,
      emergencyName, emergencyPhone, needs, depositAck, consent, edition,
      [HONEYPOT_FIELD]: honeypot,
    };
    const check = validatePilgrimageRegistration(payload);
    if (!check.ok && !check.spam) return invalid(check.error, check.field);

    setStatus("loading");
    const turnstileToken = new FormData(form).get(TURNSTILE_FIELD);
    try {
      const result = await submitPilgrimageRegistration(payload, typeof turnstileToken === "string" ? turnstileToken : "");
      setReference(result.reference);
      setStatus(result.status);
    } catch (err) {
      resetTurnstile(form);
      setStatus("idle");
      const { message, field } = err as Error & { field?: PilgrimageField };
      invalid(message || `Something went wrong. Please try again or email ${PILGRIMAGE_INBOX}.`, field);
    }
  }

  if (done) {
    return (
      <div role="status" className="pr-done">
        <span className="pr-done__icon" aria-hidden><CheckCircle2 size={32} strokeWidth={2.2} /></span>
        <h2 ref={doneRef} tabIndex={-1} className="pr-done__title">
          You&apos;re registered. One step left.
        </h2>
        <p className="pr-done__lead">
          {status === "sent"
            ? "The pilgrimage team has your registration. Now send your deposit by Zelle."
            : `Your email app should now open with your registration ready to send to ${PILGRIMAGE_INBOX}. Please press send there, then send your deposit by Zelle.`}
        </p>

        <CopiedAnnouncer copied={copied} />
        {reference && (
          <div className="pr-ref">
            <p className="pr-ref__label">Your reference</p>
            <p className="pr-ref__code pj-nums">{reference}</p>
            <CopyLine dark label="Copy reference" isCopied={copied === "ref"} onCopy={() => copy("ref", reference)} />
          </div>
        )}

        <dl className="pr-zelle">
          <div className="pr-zelle__row">
            <dt>Zelle the deposit to</dt>
            <dd>
              <span className="pr-zelle__addr">{PILGRIMAGE_ZELLE}</span>
              <CopyLine label="Copy Zelle address" isCopied={copied === "zelle"} onCopy={() => copy("zelle", PILGRIMAGE_ZELLE)} />
            </dd>
          </div>
          <div className="pr-zelle__row">
            <dt>Amount</dt>
            <dd>
              <span className="pr-zelle__amount pj-nums">{PILGRIMAGE_DEPOSIT}</span> per person
            </dd>
          </div>
          <div className="pr-zelle__row">
            <dt>Zelle memo</dt>
            <dd>
              {reference ? (
                <>
                  Put <strong className="pj-nums">{reference}</strong> in the memo so the team can match your payment.
                </>
              ) : (
                "Put your full name in the memo so the team can match your payment."
              )}
            </dd>
          </div>
        </dl>
        <p className="pr-done__foot">
          The team will confirm when your payment is matched to this registration. Questions? Email{" "}
          <a href={`mailto:${PILGRIMAGE_INBOX}`}>{PILGRIMAGE_INBOX}</a>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="pr-form" aria-busy={status === "loading" || undefined}>
      {/* Honeypot: bots fill every input, people never see this one. */}
      <input type="text" name={HONEYPOT_FIELD} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      <h2 className="pr-form__title">The registration form</h2>
      <p className="pr-form__hint">Fields marked {required} are required.</p>

      <fieldset className="pr-group">
        <legend className="pr-group__title">Lead traveler</legend>
        <div className="pr-field">
          <label htmlFor="p-fullName" className="pr-label">Full name, exactly as on your passport {required}</label>
          <input id="p-fullName" className="reg-input" required aria-required="true" {...errorProps("fullName")} type="text" maxLength={PILGRIMAGE_LIMITS.fullName} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          {fieldError("fullName")}
        </div>
        <div className="pr-pair">
          <div className="pr-field">
            <label htmlFor="p-email" className="pr-label">Email address {required}</label>
            <input id="p-email" className="reg-input" required aria-required="true" {...errorProps("email")} type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={PILGRIMAGE_LIMITS.email} autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            {fieldError("email")}
          </div>
          <div className="pr-field">
            <label htmlFor="p-phone" className="pr-label">Phone {required}</label>
            <input id="p-phone" className="reg-input" required aria-required="true" {...errorProps("phone")} type="tel" inputMode="tel" maxLength={PILGRIMAGE_LIMITS.phone} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            {fieldError("phone")}
          </div>
        </div>
        <div className="pr-pair">
          <div className="pr-field">
            <label htmlFor="p-cityState" className="pr-label">City and state {required}</label>
            <input id="p-cityState" className="reg-input" required aria-required="true" {...errorProps("cityState")} type="text" maxLength={PILGRIMAGE_LIMITS.cityState} autoComplete="address-level2" placeholder="Dallas, TX" value={cityState} onChange={(e) => setCityState(e.target.value)} />
            {fieldError("cityState")}
          </div>
          <div className="pr-field">
            <label htmlFor="p-citizenship" className="pr-label">Citizenship (passport country) {required}</label>
            <input id="p-citizenship" className="reg-input" required aria-required="true" {...errorProps("citizenship")} type="text" maxLength={PILGRIMAGE_LIMITS.citizenship} autoComplete="country-name" placeholder="United States" value={citizenship} onChange={(e) => setCitizenship(e.target.value)} />
            {fieldError("citizenship")}
          </div>
        </div>
        <div className="pr-field">
          <label htmlFor="p-church" className="pr-label">Church / zone {optional}</label>
          <input id="p-church" className="reg-input" {...errorProps("church")} type="text" maxLength={PILGRIMAGE_LIMITS.church} value={church} onChange={(e) => setChurch(e.target.value)} />
          {fieldError("church")}
        </div>
      </fieldset>

      <fieldset className="pr-group">
        <legend className="pr-group__title">Travelers</legend>
        <div className="pr-field">
          <label htmlFor="p-travelers" className="pr-label">How many people are you registering, including yourself? {required}</label>
          <select id="p-travelers" className="reg-input" {...errorProps("travelers")} value={travelers} onChange={(e) => changeTravelers(Number(e.target.value))}>
            {Array.from({ length: PILGRIMAGE_MAX_TRAVELERS }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n === 1 ? "1 (just me)" : n}</option>
            ))}
          </select>
          {fieldError("travelers")}
        </div>
        {companions.map((c, i) => (
          <fieldset key={i} className="pr-companion">
            <legend>Traveler {i + 2}</legend>
            <div className="pr-pair">
              <div className="pr-field">
                <label htmlFor={`p-companion-${i}-name`} className="pr-label">Full name, as on passport {required}</label>
                <input id={`p-companion-${i}-name`} className="reg-input" required aria-required="true" {...errorProps(`companion-${i}`)} type="text" maxLength={COMPANION_LIMITS.name} value={c.name} onChange={(e) => setCompanion(i, "name", e.target.value)} />
                {fieldError(`companion-${i}`)}
              </div>
              <div className="pr-field">
                <label htmlFor={`p-companion-${i}-rel`} className="pr-label">Relationship to you {optional}</label>
                <input id={`p-companion-${i}-rel`} className="reg-input" type="text" maxLength={COMPANION_LIMITS.relationship} placeholder="Spouse, friend…" value={c.relationship} onChange={(e) => setCompanion(i, "relationship", e.target.value)} />
              </div>
            </div>
          </fieldset>
        ))}
      </fieldset>

      <div className="pr-group">
        <h3 className="pr-group__title">Room and passport</h3>
        <fieldset className="pr-choice">
          <legend className="pr-label">Room preference {required}</legend>
          <p className="pr-note">The team will confirm room availability and any cost difference with you.</p>
          <div className="pr-options">
            {ROOM_OPTIONS.map((o, i) => (
              <label key={o.id} htmlFor={`p-room-${o.id}`} className="reg-check">
                <input id={`p-room-${o.id}`} type="radio" name="room" value={o.id} {...(i === 0 ? errorProps("room") : {})} checked={room === o.id} onChange={() => setRoom(o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
          {fieldError("room")}
        </fieldset>
        {room === "share" && (
          <div className="pr-field">
            <label htmlFor="p-shareWith" className="pr-label">Who would you like to share with? {required}</label>
            <input id="p-shareWith" className="reg-input" required aria-required="true" {...errorProps("shareWith")} type="text" maxLength={PILGRIMAGE_LIMITS.shareWith} value={shareWith} onChange={(e) => setShareWith(e.target.value)} />
            {fieldError("shareWith")}
          </div>
        )}

        <fieldset className="pr-choice">
          <legend className="pr-label">Your passport {required}</legend>
          <p className="pr-note">Please don&apos;t enter your passport number anywhere on this form. The team will collect passport details from you privately later.</p>
          <div className="pr-options pr-options--stack">
            {PASSPORT_OPTIONS.map((o, i) => (
              <label key={o.id} htmlFor={`p-passport-${o.id}`} className="reg-check">
                <input id={`p-passport-${o.id}`} type="radio" name="passport" value={o.id} {...(i === 0 ? errorProps("passport") : {})} checked={passport === o.id} onChange={() => setPassport(o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
          {fieldError("passport")}
        </fieldset>
      </div>

      <fieldset className="pr-group">
        <legend className="pr-group__title">Emergency contact</legend>
        <div className="pr-pair">
          <div className="pr-field">
            <label htmlFor="p-emergencyName" className="pr-label">Name {required}</label>
            <input id="p-emergencyName" className="reg-input" required aria-required="true" {...errorProps("emergencyName")} type="text" maxLength={PILGRIMAGE_LIMITS.emergencyName} value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} />
            {fieldError("emergencyName")}
          </div>
          <div className="pr-field">
            <label htmlFor="p-emergencyPhone" className="pr-label">Phone {required}</label>
            <input id="p-emergencyPhone" className="reg-input" required aria-required="true" {...errorProps("emergencyPhone")} type="tel" inputMode="tel" maxLength={PILGRIMAGE_LIMITS.emergencyPhone} value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} />
            {fieldError("emergencyPhone")}
          </div>
        </div>
      </fieldset>

      <div className="pr-group">
        <h3 className="pr-group__title">Needs</h3>
        <div className="pr-field">
          <label htmlFor="p-needs" className="pr-label">Dietary, mobility or medical needs {optional}</label>
          <textarea id="p-needs" className="reg-input" {...errorProps("needs")} maxLength={PILGRIMAGE_LIMITS.needs} placeholder="Food allergies, a wheelchair or walking aid, anything the team should plan for." value={needs} onChange={(e) => setNeeds(e.target.value)} />
          {fieldError("needs")}
        </div>
      </div>

      <div className="pr-group pr-group--agree">
        <label htmlFor="p-depositAck" className="pr-agree">
          <input id="p-depositAck" type="checkbox" required aria-required="true" {...errorProps("depositAck")} checked={depositAck} onChange={(e) => setDepositAck(e.target.checked)} />
          <span>I understand the {PILGRIMAGE_DEPOSIT} deposit per person, sent by Zelle, holds my place, and the team will confirm my registration. {required}</span>
        </label>
        {fieldError("depositAck")}
        <label htmlFor="p-consent" className="pr-agree">
          <input id="p-consent" type="checkbox" required aria-required="true" {...errorProps("consent")} checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            I agree to be contacted by the pilgrimage team about this trip. My details are used only for that (see the{" "}
            <Link href="/privacy">privacy policy</Link>). {required}
          </span>
        </label>
        {fieldError("consent")}
      </div>

      <TurnstileField />

      <div aria-live="assertive" className="pr-live">
        {errMsg && (
          errField && errField !== "edition" ? (
            <p className="sr-only">{errMsg}</p>
          ) : (
            <p id="p-error" role="alert" className="pr-error pr-error--form"><AlertCircle size={18} strokeWidth={2.4} aria-hidden /><span>{errMsg}</span></p>
          )
        )}
      </div>

      <button type="submit" disabled={status === "loading"} className="pj-btn pj-btn--gold pr-btn-gold pr-submit press">
        {status === "loading" ? "Sending…" : "Register and get my Zelle reference"}
      </button>
    </form>
  );
}
