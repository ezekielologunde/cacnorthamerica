"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { submitPilgrimageRegistration } from "@/lib/forms";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/spam";
import { TurnstileField, resetTurnstile } from "@/components/TurnstileField";
import { CopiedAnnouncer, CopyButton, useCopied } from "@/components/register/CopyButton";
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

const fieldId = (field: PilgrimageField): string => {
  if (field.startsWith("companion-")) return `p-${field}-name`;
  if (field === "room") return `p-room-${ROOM_OPTIONS[0].id}`;
  if (field === "passport") return `p-passport-${PASSPORT_OPTIONS[0].id}`;
  return `p-${field}`;
};

const inputStyle: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  padding: "12px 14px", minHeight: 48, borderRadius: 12,
  border: "1.5px solid var(--line)", background: "var(--cream)",
  fontSize: 16, color: "var(--ink)",
  fontFamily: "var(--font-body)",
};
const labelStyle: React.CSSProperties = { display: "block", fontSize: 14, fontWeight: 600, color: "var(--ink-soft)", marginBottom: 6 };
const sectionTitle: React.CSSProperties = { fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--red)", margin: "26px 0 12px", padding: 0 };
const optional = <span style={{ fontWeight: 400, opacity: .6 }}>(optional)</span>;
const required = <span style={{ color: "var(--red)" }}>*</span>;
const checkRow: React.CSSProperties = { display: "flex", alignItems: "flex-start", gap: 10, fontSize: 15, color: "var(--ink)", lineHeight: 1.5, cursor: "pointer", minHeight: 44, paddingTop: 10 };
const checkbox: React.CSSProperties = { width: 20, height: 20, flexShrink: 0, marginTop: 1, accentColor: "var(--red)", cursor: "pointer" };
const grid2: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 12, marginBottom: 12 };
const optionCard = (active: boolean): React.CSSProperties => ({
  display: "flex", alignItems: "center", gap: 10, minHeight: 48, padding: "10px 14px", borderRadius: 12,
  border: active ? "1.5px solid var(--red)" : "1.5px solid var(--line)", background: active ? "rgba(200,30,58,.06)" : "var(--cream)",
  fontSize: 15, fontWeight: 600, color: "var(--ink)", cursor: "pointer", lineHeight: 1.4, transition: "border-color .15s, background .15s",
});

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
      <div role="status">
        <div style={{ textAlign: "center", padding: "12px 0 22px" }}>
          <CheckCircle2 size={44} strokeWidth={2} aria-hidden style={{ color: "var(--red)", marginBottom: 14 }} />
          <h2 ref={doneRef} tabIndex={-1} style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 26, color: "var(--ink)", margin: "0 0 10px", outline: "none" }}>
            You&apos;re registered. One step left.
          </h2>
          <p style={{ color: "var(--ink-soft)", fontSize: 15, lineHeight: 1.6, margin: 0 }}>
            {status === "sent"
              ? "The pilgrimage team has your registration. Now send your deposit by Zelle."
              : `Your email app should now open with your registration ready to send to ${PILGRIMAGE_INBOX}. Please press send there, then send your deposit by Zelle.`}
          </p>
        </div>

        <div style={{ background: "var(--ink)", borderRadius: 20, padding: "clamp(20px,4vw,28px)", color: "#fff" }}>
          <CopiedAnnouncer copied={copied} />
          {reference && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--gold)", marginBottom: 6 }}>Your reference</div>
              <div style={{ fontFamily: "monospace", fontWeight: 800, fontSize: "clamp(28px,7vw,38px)", letterSpacing: 3 }}>{reference}</div>
              <CopyButton label="Copy reference" dark isCopied={copied === "ref"} onCopy={() => copy("ref", reference)} />
            </div>
          )}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--gold)", marginBottom: 6 }}>Zelle the deposit to</div>
            <div style={{ fontFamily: "monospace", fontWeight: 800, fontSize: "clamp(17px,4.4vw,22px)", wordBreak: "break-all" }}>{PILGRIMAGE_ZELLE}</div>
            <CopyButton label="Copy Zelle address" dark isCopied={copied === "zelle"} onCopy={() => copy("zelle", PILGRIMAGE_ZELLE)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,180px),1fr))", gap: 12 }}>
            <div style={{ background: "rgba(245,246,250,.07)", border: "1px solid rgba(245,246,250,.14)", borderRadius: 14, padding: "14px 16px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "rgba(245,246,250,.6)", marginBottom: 4 }}>Amount</div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 26 }}>{PILGRIMAGE_DEPOSIT}</div>
              <div style={{ fontSize: 12.5, color: "rgba(245,246,250,.6)", marginTop: 2 }}>per person</div>
            </div>
            <div style={{ background: "rgba(245,246,250,.07)", border: "1px solid rgba(245,246,250,.14)", borderRadius: 14, padding: "14px 16px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "rgba(245,246,250,.6)", marginBottom: 4 }}>Zelle memo</div>
              <div style={{ fontSize: 14.5, lineHeight: 1.55 }}>
                {reference ? <>Put <strong style={{ fontFamily: "monospace", color: "var(--gold)" }}>{reference}</strong> in the memo so the team can match your payment.</> : "Put your full name in the memo so the team can match your payment."}
              </div>
            </div>
          </div>
        </div>
        <p style={{ color: "var(--ink-soft)", fontSize: 14, lineHeight: 1.65, margin: "16px 0 0" }}>
          The team will confirm when your payment is matched to this registration. Questions? Email{" "}
          <a href={`mailto:${PILGRIMAGE_INBOX}`} style={{ color: "var(--red)", fontWeight: 700 }}>{PILGRIMAGE_INBOX}</a>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Honeypot: bots fill every input, people never see this one. */}
      <input type="text" name={HONEYPOT_FIELD} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(22px,2.8vw,28px)", color: "var(--ink)", margin: "0 0 6px", letterSpacing: "-0.4px" }}>
        Registration form
      </h2>
      <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: 0, lineHeight: 1.6 }}>Fields marked {required} are required.</p>

      <h3 style={sectionTitle}>Lead traveler</h3>
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="p-fullName" style={labelStyle}>Full name, exactly as on your passport {required}</label>
        <input id="p-fullName" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("fullName")} type="text" maxLength={PILGRIMAGE_LIMITS.fullName} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>
      <div style={grid2}>
        <div>
          <label htmlFor="p-email" style={labelStyle}>Email address {required}</label>
          <input id="p-email" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("email")} type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={PILGRIMAGE_LIMITS.email} autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="p-phone" style={labelStyle}>Phone {required}</label>
          <input id="p-phone" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("phone")} type="tel" inputMode="tel" maxLength={PILGRIMAGE_LIMITS.phone} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
      </div>
      <div style={grid2}>
        <div>
          <label htmlFor="p-cityState" style={labelStyle}>City and state {required}</label>
          <input id="p-cityState" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("cityState")} type="text" maxLength={PILGRIMAGE_LIMITS.cityState} autoComplete="address-level2" placeholder="Dallas, TX" value={cityState} onChange={(e) => setCityState(e.target.value)} />
        </div>
        <div>
          <label htmlFor="p-citizenship" style={labelStyle}>Citizenship (passport country) {required}</label>
          <input id="p-citizenship" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("citizenship")} type="text" maxLength={PILGRIMAGE_LIMITS.citizenship} autoComplete="country-name" placeholder="United States" value={citizenship} onChange={(e) => setCitizenship(e.target.value)} />
        </div>
      </div>
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="p-church" style={labelStyle}>Church / zone {optional}</label>
        <input id="p-church" className="field-input" style={inputStyle} {...errorProps("church")} type="text" maxLength={PILGRIMAGE_LIMITS.church} value={church} onChange={(e) => setChurch(e.target.value)} />
      </div>

      <h3 style={sectionTitle}>Travelers</h3>
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="p-travelers" style={labelStyle}>How many people are you registering, including yourself? {required}</label>
        <select id="p-travelers" className="field-input" style={{ ...inputStyle, maxWidth: 200 }} {...errorProps("travelers")} value={travelers} onChange={(e) => changeTravelers(Number(e.target.value))}>
          {Array.from({ length: PILGRIMAGE_MAX_TRAVELERS }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n === 1 ? "1 (just me)" : n}</option>
          ))}
        </select>
      </div>
      {companions.map((c, i) => (
        <fieldset key={i} style={{ border: "1px solid var(--line)", borderRadius: 14, padding: "12px 14px 4px", margin: "0 0 12px" }}>
          <legend style={{ ...labelStyle, padding: "0 6px", marginBottom: 0, color: "var(--ink)" }}>Traveler {i + 2}</legend>
          <div style={grid2}>
            <div>
              <label htmlFor={`p-companion-${i}-name`} style={labelStyle}>Full name, as on passport {required}</label>
              <input id={`p-companion-${i}-name`} className="field-input" style={inputStyle} required aria-required="true" {...errorProps(`companion-${i}`)} type="text" maxLength={COMPANION_LIMITS.name} value={c.name} onChange={(e) => setCompanion(i, "name", e.target.value)} />
            </div>
            <div>
              <label htmlFor={`p-companion-${i}-rel`} style={labelStyle}>Relationship to you {optional}</label>
              <input id={`p-companion-${i}-rel`} className="field-input" style={inputStyle} type="text" maxLength={COMPANION_LIMITS.relationship} placeholder="Spouse, friend…" value={c.relationship} onChange={(e) => setCompanion(i, "relationship", e.target.value)} />
            </div>
          </div>
        </fieldset>
      ))}

      <fieldset style={{ border: "none", padding: 0, margin: "8px 0 12px" }}>
        <legend style={{ ...labelStyle, padding: 0, marginBottom: 4 }}>Room preference {required}</legend>
        <p style={{ fontSize: 13.5, color: "var(--ink-soft)", margin: "0 0 10px", lineHeight: 1.55 }}>The team will confirm room availability and any cost difference with you.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: 8 }}>
          {ROOM_OPTIONS.map((o, i) => (
            <label key={o.id} htmlFor={`p-room-${o.id}`} style={optionCard(room === o.id)}>
              <input id={`p-room-${o.id}`} type="radio" name="room" value={o.id} {...(i === 0 ? errorProps("room") : {})} checked={room === o.id} onChange={() => setRoom(o.id)} style={checkbox} />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
      {room === "share" && (
        <div style={{ marginBottom: 12 }}>
          <label htmlFor="p-shareWith" style={labelStyle}>Who would you like to share with? {required}</label>
          <input id="p-shareWith" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("shareWith")} type="text" maxLength={PILGRIMAGE_LIMITS.shareWith} value={shareWith} onChange={(e) => setShareWith(e.target.value)} />
        </div>
      )}

      <fieldset style={{ border: "none", padding: 0, margin: "8px 0 12px" }}>
        <legend style={{ ...labelStyle, padding: 0, marginBottom: 4 }}>Your passport {required}</legend>
        <p style={{ fontSize: 13.5, color: "var(--ink-soft)", margin: "0 0 10px", lineHeight: 1.55 }}>Please don&apos;t enter your passport number anywhere on this form. The team will collect passport details from you privately later.</p>
        <div style={{ display: "grid", gap: 8 }}>
          {PASSPORT_OPTIONS.map((o, i) => (
            <label key={o.id} htmlFor={`p-passport-${o.id}`} style={optionCard(passport === o.id)}>
              <input id={`p-passport-${o.id}`} type="radio" name="passport" value={o.id} {...(i === 0 ? errorProps("passport") : {})} checked={passport === o.id} onChange={() => setPassport(o.id)} style={checkbox} />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      <h3 style={sectionTitle}>Emergency contact</h3>
      <div style={grid2}>
        <div>
          <label htmlFor="p-emergencyName" style={labelStyle}>Name {required}</label>
          <input id="p-emergencyName" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("emergencyName")} type="text" maxLength={PILGRIMAGE_LIMITS.emergencyName} value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="p-emergencyPhone" style={labelStyle}>Phone {required}</label>
          <input id="p-emergencyPhone" className="field-input" style={inputStyle} required aria-required="true" {...errorProps("emergencyPhone")} type="tel" inputMode="tel" maxLength={PILGRIMAGE_LIMITS.emergencyPhone} value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} />
        </div>
      </div>

      <div style={{ margin: "14px 0 12px" }}>
        <label htmlFor="p-needs" style={labelStyle}>Dietary, mobility or medical needs {optional}</label>
        <textarea id="p-needs" className="field-input" style={{ ...inputStyle, minHeight: 100, resize: "vertical", lineHeight: 1.6 }} {...errorProps("needs")} maxLength={PILGRIMAGE_LIMITS.needs} placeholder="Food allergies, a wheelchair or walking aid, anything the team should plan for." value={needs} onChange={(e) => setNeeds(e.target.value)} />
      </div>

      <label htmlFor="p-depositAck" style={checkRow}>
        <input id="p-depositAck" type="checkbox" required aria-required="true" {...errorProps("depositAck")} checked={depositAck} onChange={(e) => setDepositAck(e.target.checked)} style={checkbox} />
        <span>I understand the {PILGRIMAGE_DEPOSIT} deposit per person, sent by Zelle, holds my place, and the team will confirm my registration. {required}</span>
      </label>
      <label htmlFor="p-consent" style={{ ...checkRow, marginBottom: 18 }}>
        <input id="p-consent" type="checkbox" required aria-required="true" {...errorProps("consent")} checked={consent} onChange={(e) => setConsent(e.target.checked)} style={checkbox} />
        <span>
          I agree to be contacted by the pilgrimage team about this trip. My details are used only for that (see the{" "}
          <Link href="/privacy" style={{ color: "var(--red)", fontWeight: 700 }}>privacy policy</Link>). {required}
        </span>
      </label>

      <TurnstileField />

      <div aria-live="assertive">
        {errMsg && (
          <p id="p-error" role="alert" style={{ color: "var(--red)", fontSize: 15, fontWeight: 600, margin: "0 0 14px" }}>{errMsg}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="press"
        style={{ width: "100%", minHeight: 52, padding: "0 32px", borderRadius: 999, background: status === "loading" ? "var(--line)" : "linear-gradient(100deg,var(--blue),var(--red))", color: "#fff", fontWeight: 700, fontSize: 16, border: "none", cursor: status === "loading" ? "not-allowed" : "pointer" }}
      >
        {status === "loading" ? "Sending…" : "Register and get my Zelle reference"}
      </button>
    </form>
  );
}
