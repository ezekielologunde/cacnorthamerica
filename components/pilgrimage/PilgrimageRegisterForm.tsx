"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, CheckCircle2, Copy, RotateCw, UserPlus } from "lucide-react";
import { submitPilgrimageRegistration } from "@/lib/forms";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/spam";
import { TURNSTILE_ENABLED, TurnstileField, resetTurnstile, type TurnstileStatus } from "@/components/TurnstileField";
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
import { EMPTY_DRAFT, clearDone, loadDone, loadDraft, markSending, mayHaveArrived, resizeCompanions, saveDone, saveDraft, type PilgrimageDraft } from "@/lib/pilgrimageDraft";
import { EARLIER_MAYBE_ARRIVED, PilgrimageSubmitError, outcomeUnknown, repeatMessage, robotMessage } from "@/lib/pilgrimageSubmit";
import { getEdition, groupDeposit } from "@/lib/pilgrimages";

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

/** Who to reach when the form can't do its job. */
function ContactHelp({ edition }: { edition: number }) {
  return (
    <ul className="pr-help">
      <li>Email <a href={`mailto:${PILGRIMAGE_INBOX}`}>{PILGRIMAGE_INBOX}</a></li>
      {getEdition(edition)?.contacts?.map((c) => (
        <li key={c.phone}>Call {c.name} <a href={`tel:${c.phone}`} className="pj-nums">{c.display}</a></li>
      ))}
    </ul>
  );
}

/** edition: the year this page registers for; sent with the form and checked by the route. */
export function PilgrimageRegisterForm({ edition }: { edition: number }) {
  // Everything here is kept in this tab (lib/pilgrimageDraft.ts). The needs note
  // and the honeypot are separate because they must not be.
  const [draft, setDraft] = useState<PilgrimageDraft>(EMPTY_DRAFT);
  const { fullName, email, phone, cityState, travelers, companions, room, shareWith, passport, citizenship, church, emergencyName, emergencyPhone, depositAck, consent } = draft;
  const [needs, setNeeds] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "mailto">("idle");
  const [reference, setReference] = useState("");
  /** Travelers on the registration just sent; undefined if an older saved one didn't keep it. */
  const [sentTravelers, setSentTravelers] = useState<number>();
  const [errMsg, setErrMsg] = useState("");
  const [errField, setErrField] = useState<PilgrimageField | null>(null);
  const [errContact, setErrContact] = useState(false);
  /** People the server says are already registered with this email. */
  const [repeats, setRepeats] = useState<string[]>([]);
  /** Storage has been read; before that, saving would overwrite it. */
  const [restored, setRestored] = useState(false);
  /** What the visitor sees came from storage, not from this page view. */
  const [fromEarlier, setFromEarlier] = useState(false);
  /** The last send was cut off by a reload, so it may have arrived. */
  const [maybeSent, setMaybeSent] = useState(false);
  const [robot, setRobot] = useState<TurnstileStatus>("loading");
  const [robotTry, setRobotTry] = useState(0);
  const [robotAsked, setRobotAsked] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const { copied, copy } = useCopied();
  const done = status === "sent" || status === "mailto";

  // The form and the confirmation replace each other: move focus to the new
  // heading so keyboard and screen reader users aren't left on a removed
  // button. Not when the confirmation comes back from storage on page load.
  useEffect(() => {
    if (moveFocus.current) titleRef.current?.focus();
    moveFocus.current = false;
  }, [done]);

  // Read storage after mount, so the first render matches the server's HTML.
  useEffect(() => {
    const timer = setTimeout(() => {
      const earlier = loadDone(edition);
      const typed = earlier ? null : loadDraft(edition);
      if (earlier) {
        setReference(earlier.reference);
        setSentTravelers(earlier.travelers);
        setStatus(earlier.status);
      }
      if (typed) setDraft(typed);
      setFromEarlier(!!earlier || !!typed);
      setMaybeSent(!!typed && mayHaveArrived(edition));
      setRestored(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [edition]);

  useEffect(() => {
    if (restored && !done) saveDraft(edition, draft);
  }, [restored, done, edition, draft]);

  function set<K extends keyof PilgrimageDraft>(key: K, value: PilgrimageDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (key === "fullName" || key === "email") setRepeats([]); // the question was about the old answer
  }
  function changeTravelers(n: number) {
    setDraft((prev) => ({ ...prev, travelers: n, companions: resizeCompanions(prev.companions, n) }));
    setRepeats([]);
  }
  function setCompanion(i: number, key: "name" | "relationship", value: string) {
    setDraft((prev) => ({ ...prev, companions: prev.companions.map((c, j) => (j === i ? { ...c, [key]: value } : c)) }));
    if (key === "name") setRepeats([]);
  }

  function clearAnswers() {
    markSending(edition, false);
    setDraft(EMPTY_DRAFT); // saving an empty draft removes the stored one
    setNeeds("");
    setHoneypot("");
    setErrMsg("");
    setErrField(null);
    setRepeats([]);
    setFromEarlier(false);
    setMaybeSent(false);
    titleRef.current?.focus(); // the button that was pressed goes away
  }

  function registerAnother() {
    clearDone(edition);
    clearAnswers();
    setReference("");
    setRobotAsked(false);
    moveFocus.current = true;
    setStatus("idle");
  }

  const focusRobot = () => document.getElementById("p-robot")?.focus();
  function retryRobot() {
    setRobotTry((n) => n + 1);
    focusRobot(); // the button that was pressed goes away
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

  /** anyway: the visitor saw the "already registered" question and chose to go on. */
  async function send(form: HTMLFormElement, anyway: boolean) {
    // "Register anyway" goes away when pressed: move focus to what replaces it.
    const focusNext = (id: string) => { if (anyway) requestAnimationFrame(() => document.getElementById(id)?.focus()); };
    const invalid = (msg: string, field?: PilgrimageField, contact = false) => {
      setErrMsg(msg);
      setErrField(field ?? null);
      setErrContact(contact);
      if (field) document.getElementById(fieldId(field))?.focus();
      else focusNext("p-error");
    };
    if (!anyway) setRepeats([]);
    setErrMsg("");
    setErrField(null);
    setRobotAsked(false);

    const payload = {
      fullName, email, phone, cityState, travelers, companions,
      room, shareWith: room === "share" ? shareWith : "", passport, citizenship, church,
      emergencyName, emergencyPhone, needs, depositAck, consent, edition,
      [HONEYPOT_FIELD]: honeypot,
      ...(anyway && { registerAnyway: repeats }),
    };
    const check = validatePilgrimageRegistration(payload);
    if (!check.ok && !check.spam) return invalid(check.error, check.field);

    const formToken = new FormData(form).get(TURNSTILE_FIELD);
    const turnstileToken = typeof formToken === "string" ? formToken : "";
    if (TURNSTILE_ENABLED && !turnstileToken) {
      setRobotAsked(true);
      focusRobot();
      return;
    }

    setStatus("loading");
    setRepeats([]);
    const earlierUnknown = mayHaveArrived(edition);
    markSending(edition, true);
    try {
      const result = await submitPilgrimageRegistration(payload, turnstileToken);
      saveDone(edition, { ...result, travelers });
      setReference(result.reference);
      setSentTravelers(travelers);
      setFromEarlier(false);
      setMaybeSent(false);
      moveFocus.current = true;
      setStatus(result.status);
    } catch (err) {
      // A token works once: get a new one for the next try.
      setRobot("loading");
      resetTurnstile(form);
      setStatus("idle");
      const problem = err instanceof PilgrimageSubmitError ? err : new PilgrimageSubmitError("server");
      // A definite "no" settles this try, not an earlier one that got no answer.
      if (!outcomeUnknown(problem.kind)) markSending(edition, earlierUnknown);
      if (problem.kind === "repeat") {
        setRepeats(problem.names);
        return focusNext("p-repeat");
      }
      invalid(problem.message, problem.field, problem.kind !== "validation" || problem.field === "edition");
    }
  }

  if (done) {
    const deposit = sentTravelers ? groupDeposit(edition, sentTravelers) : undefined;
    return (
      <div role="status" className="pr-done">
        <span className="pr-done__icon" aria-hidden><CheckCircle2 size={32} strokeWidth={2.2} /></span>
        <h2 ref={titleRef} tabIndex={-1} className="pr-done__title">
          You&apos;re registered. One step left.
        </h2>
        <p className="pr-done__lead">
          {status === "sent"
            ? "The pilgrimage team has your registration. Now send your deposit by Zelle."
            : fromEarlier
              ? `Your registration was handed to your email app. If you didn't press send there, email ${PILGRIMAGE_INBOX} with your name and reference, then send your deposit by Zelle.`
              : `Your email app should now open with your registration ready to send to ${PILGRIMAGE_INBOX}. Please press send there, then send your deposit by Zelle.`}
        </p>

        <CopiedAnnouncer copied={copied} />
        <div className="pr-ref">
          <p className="pr-ref__label">Your reference</p>
          <p className="pr-ref__code pj-nums">{reference}</p>
          <CopyLine dark label="Copy reference" isCopied={copied === "ref"} onCopy={() => copy("ref", reference)} />
        </div>
        <p className="pr-done__keep">
          <strong>Take a screenshot of this reference now.</strong>{" "}
          {status === "sent" && "Then check your email for our confirmation, and look in your spam folder too. If no email comes, this reference is still all you need for the Zelle memo."}
        </p>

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
              {deposit ? (
                <>
                  <span className="pr-zelle__amount pj-nums">{deposit.total}</span>
                  <span className="pj-nums">{deposit.summary}</span>
                </>
              ) : (
                <>
                  <span className="pr-zelle__amount pj-nums">{PILGRIMAGE_DEPOSIT}</span> per person
                </>
              )}
            </dd>
          </div>
          <div className="pr-zelle__row">
            <dt>Zelle memo</dt>
            <dd>
              <span>Put <strong className="pj-nums">{reference}</strong> in the memo so the team can match your payment.</span>
            </dd>
          </div>
        </dl>
        <p className="pr-done__foot">
          The team will confirm when your payment is matched to this registration. Questions? Email{" "}
          <a href={`mailto:${PILGRIMAGE_INBOX}`}>{PILGRIMAGE_INBOX}</a>.
        </p>
        <button type="button" className="pr-copy pr-again press" onClick={registerAnother}>
          <UserPlus size={17} strokeWidth={2.2} aria-hidden /> Register someone else
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); void send(e.currentTarget, false); }} noValidate className="pr-form" aria-busy={status === "loading" || undefined}>
      {/* Honeypot: bots fill every input, people never see this one. */}
      <input type="text" name={HONEYPOT_FIELD} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" data-1p-ignore="" data-lpignore="true" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      <h2 ref={titleRef} tabIndex={-1} className="pr-form__title">The registration form</h2>
      <p className="pr-form__hint">Fields marked {required} are required.</p>
      {fromEarlier && (
        <div role="status" className="pr-kept">
          {maybeSent && (
            <>
              <strong>{EARLIER_MAYBE_ARRIVED}</strong>
              <ContactHelp edition={edition} />
            </>
          )}
          <p>
            Your earlier answers are back. For your privacy we don&apos;t keep the &ldquo;Dietary, mobility or medical needs&rdquo; box, so please fill it in again if it applies.
          </p>
          <button type="button" className="pr-copy press" onClick={clearAnswers}>Not you? Clear these answers</button>
        </div>
      )}

      <fieldset className="pr-group">
        <legend className="pr-group__title">Lead traveler</legend>
        <div className="pr-field">
          <label htmlFor="p-fullName" className="pr-label">Full name, exactly as on your passport {required}</label>
          <input id="p-fullName" className="reg-input" required aria-required="true" {...errorProps("fullName")} type="text" maxLength={PILGRIMAGE_LIMITS.fullName} autoComplete="name" value={fullName} onChange={(e) => set("fullName", e.target.value)} />
          {fieldError("fullName")}
        </div>
        <div className="pr-pair">
          <div className="pr-field">
            <label htmlFor="p-email" className="pr-label">Email address {required}</label>
            <input id="p-email" className="reg-input" required aria-required="true" {...errorProps("email")} type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={PILGRIMAGE_LIMITS.email} autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => set("email", e.target.value)} />
            {fieldError("email")}
          </div>
          <div className="pr-field">
            <label htmlFor="p-phone" className="pr-label">Phone {required}</label>
            <input id="p-phone" className="reg-input" required aria-required="true" {...errorProps("phone")} type="tel" inputMode="tel" maxLength={PILGRIMAGE_LIMITS.phone} autoComplete="tel" value={phone} onChange={(e) => set("phone", e.target.value)} />
            {fieldError("phone")}
          </div>
        </div>
        <div className="pr-pair">
          <div className="pr-field">
            <label htmlFor="p-cityState" className="pr-label">City and state {required}</label>
            <input id="p-cityState" className="reg-input" required aria-required="true" {...errorProps("cityState")} type="text" maxLength={PILGRIMAGE_LIMITS.cityState} autoComplete="address-level2" placeholder="Dallas, TX" value={cityState} onChange={(e) => set("cityState", e.target.value)} />
            {fieldError("cityState")}
          </div>
          <div className="pr-field">
            <label htmlFor="p-citizenship" className="pr-label">Citizenship (passport country) {required}</label>
            <input id="p-citizenship" className="reg-input" required aria-required="true" {...errorProps("citizenship")} type="text" maxLength={PILGRIMAGE_LIMITS.citizenship} autoComplete="country-name" placeholder="United States" value={citizenship} onChange={(e) => set("citizenship", e.target.value)} />
            {fieldError("citizenship")}
          </div>
        </div>
        <div className="pr-field">
          <label htmlFor="p-church" className="pr-label">Church / zone {optional}</label>
          <input id="p-church" className="reg-input" {...errorProps("church")} type="text" maxLength={PILGRIMAGE_LIMITS.church} value={church} onChange={(e) => set("church", e.target.value)} />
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
                <input id={`p-room-${o.id}`} type="radio" name="room" value={o.id} {...(i === 0 ? errorProps("room") : {})} checked={room === o.id} onChange={() => set("room", o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
          {fieldError("room")}
        </fieldset>
        {room === "share" && (
          <div className="pr-field">
            <label htmlFor="p-shareWith" className="pr-label">Who would you like to share with? {required}</label>
            <input id="p-shareWith" className="reg-input" required aria-required="true" {...errorProps("shareWith")} type="text" maxLength={PILGRIMAGE_LIMITS.shareWith} value={shareWith} onChange={(e) => set("shareWith", e.target.value)} />
            {fieldError("shareWith")}
          </div>
        )}

        <fieldset className="pr-choice">
          <legend className="pr-label">Your passport {required}</legend>
          <p className="pr-note">Please don&apos;t enter your passport number anywhere on this form. The team will collect passport details from you privately later.</p>
          <div className="pr-options pr-options--stack">
            {PASSPORT_OPTIONS.map((o, i) => (
              <label key={o.id} htmlFor={`p-passport-${o.id}`} className="reg-check">
                <input id={`p-passport-${o.id}`} type="radio" name="passport" value={o.id} {...(i === 0 ? errorProps("passport") : {})} checked={passport === o.id} onChange={() => set("passport", o.id)} />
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
            <input id="p-emergencyName" className="reg-input" required aria-required="true" {...errorProps("emergencyName")} type="text" maxLength={PILGRIMAGE_LIMITS.emergencyName} value={emergencyName} onChange={(e) => set("emergencyName", e.target.value)} />
            {fieldError("emergencyName")}
          </div>
          <div className="pr-field">
            <label htmlFor="p-emergencyPhone" className="pr-label">Phone {required}</label>
            <input id="p-emergencyPhone" className="reg-input" required aria-required="true" {...errorProps("emergencyPhone")} type="tel" inputMode="tel" maxLength={PILGRIMAGE_LIMITS.emergencyPhone} value={emergencyPhone} onChange={(e) => set("emergencyPhone", e.target.value)} />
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
          <input id="p-depositAck" type="checkbox" required aria-required="true" {...errorProps("depositAck")} checked={depositAck} onChange={(e) => set("depositAck", e.target.checked)} />
          <span>I understand the {PILGRIMAGE_DEPOSIT} deposit per person, sent by Zelle, holds my place, and the team will confirm my registration. {required}</span>
        </label>
        {fieldError("depositAck")}
        <label htmlFor="p-consent" className="pr-agree">
          <input id="p-consent" type="checkbox" required aria-required="true" {...errorProps("consent")} checked={consent} onChange={(e) => set("consent", e.target.checked)} />
          <span>
            I agree to be contacted by the pilgrimage team about this trip. My details are used only for that (see the{" "}
            <Link href="/privacy" target="_blank" rel="noopener">privacy policy<span className="sr-only"> (opens in a new tab)</span></Link>). {required}
          </span>
        </label>
        {fieldError("consent")}
      </div>

      {TURNSTILE_ENABLED && (
        <div id="p-robot" tabIndex={-1} role="group" aria-label="Robot check" className="pr-robot">
          <TurnstileField key={robotTry} onStatus={setRobot} />
          <p role="status" className={robot === "ready" ? "pr-robot__note" : "pr-robot__note pr-robot__note--wait"}>{robotMessage(robot, robotAsked, repeats.length > 0 ? "“Register anyway”" : undefined)}</p>
          {(robot === "failed" || (robotAsked && robot !== "ready")) && (
            <>
              <ContactHelp edition={edition} />
              <button type="button" className="pr-copy press" onClick={retryRobot}>
                <RotateCw size={17} strokeWidth={2.2} aria-hidden /> Try the robot check again
              </button>
            </>
          )}
        </div>
      )}

      <div aria-live="assertive" className="pr-live">
        {repeats.length > 0 && (
          <div id="p-repeat" tabIndex={-1} role="alert" className="pr-error pr-error--form">
            <AlertCircle size={18} strokeWidth={2.4} aria-hidden />
            <div>
              {repeatMessage(repeats)}
              <ContactHelp edition={edition} />
              <p className="pr-repeat__other">Is this a different person with the same name?</p>
              {/* type="button": Enter in a field must never press this one. */}
              <button type="button" className="pr-copy press" onClick={(e) => { if (e.currentTarget.form) void send(e.currentTarget.form, true); }}>
                Register anyway
              </button>
            </div>
          </div>
        )}
        {errMsg && (
          errField && errField !== "edition" ? (
            <p className="sr-only">{errMsg}</p>
          ) : (
            <div id="p-error" tabIndex={-1} role="alert" className="pr-error pr-error--form">
              <AlertCircle size={18} strokeWidth={2.4} aria-hidden />
              <div>
                {errMsg}
                {errContact && <ContactHelp edition={edition} />}
              </div>
            </div>
          )
        )}
      </div>

      <button type="submit" disabled={status === "loading"} className="pj-btn pj-btn--gold pr-btn-gold pr-submit press">
        {status === "loading" ? "Sending…" : "Register and get my Zelle reference"}
      </button>
    </form>
  );
}
