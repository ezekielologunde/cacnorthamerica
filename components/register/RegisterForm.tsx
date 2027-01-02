"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { EmbeddedCheckoutScreen } from "@/components/checkout/EmbeddedStripeCheckout";
import { useTranslations } from "next-intl";
import { FORM_HEADER, HONEYPOT_FIELD } from "@/lib/spam";
import { CardPageWarning, ProblemMessage, RepeatQuestion, RobotCheck, useRegistrationSend } from "@/components/register/registrationSend";
import { FeeBreakdown } from "@/components/checkout/FeeBreakdown";
import { WhoSwitch } from "@/components/register/WhoSwitch";
import { GiftChoice } from "@/components/register/GiftChoice";
import { GIFT_LINE_LABEL } from "@/lib/registrationGift";
import { DEFAULT_PAYMENT_METHOD, NoFeeTotal, PaymentMethodChoice, paidSubmitLabel, type PaymentMethod } from "@/components/register/PaymentMethodChoice";
import { MAX_ALLERGIES_LENGTH, MEAL_SLOTS, mealSlotLabel, type MealSlot } from "@/lib/youthRegistration";
import { EMPTY_DRAFT, cardPageShown, clearDraft, loadDraft, mayHaveArrived, saveDraft, type RegistrationDraft } from "@/lib/registrationDraft";
import { EARLIER_MAYBE_ARRIVED } from "@/lib/registrationSubmit";

export type RegistrantCategory = "adult" | "young_adult" | "child";
// Adults (30+) only: everyone under 30 registers on the Youth & Child form
// (YouthRegisterForm), so every row here is the "adult" category.
// Individual mode also asks each person's meals (an explicit choice, as on
// the youth form) and allergy notes; group mode is a names-only list.
type RegistrantRow = { firstName: string; lastName: string; meals: MealSlot[]; noMeals: boolean; allergies: string };
const emptyRow = (): RegistrantRow => ({ firstName: "", lastName: "", meals: [], noMeals: false, allergies: "" });
type Mode = "individual" | "group";

// 16px text stops iOS Safari zooming the page on focus; 48px height is a
// comfortable thumb target. Both live in .reg-input (globals.css).
const labelStyle: CSSProperties = { display: "block", fontSize: 13.5, fontWeight: 700, color: "var(--ink)", marginBottom: 6 };
const hintStyle: CSSProperties = { display: "block", fontSize: 12.5, fontWeight: 500, color: "var(--ink-soft)", marginTop: 5 };

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function StepHeading({ n, title }: { n: number; title: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "18px 0 12px" }}>
      <span
        aria-hidden
        style={{
          width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(140deg,var(--flame),var(--red))", color: "#fff",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, fontWeight: 800,
        }}
      >
        {n}
      </span>
      <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19, color: "var(--ink)", margin: 0 }}>{title}</h2>
    </div>
  );
}

export function RegisterForm({
  year,
  startIso,
  priceMap,
  contactHelp,
}: {
  year: number;
  startIso?: string;
  priceMap: Partial<Record<RegistrantCategory, number>>;
  /** Our email and phone (ContactHelp), for when the form can't be sent. */
  contactHelp: ReactNode;
}) {
  const t = useTranslations("Register");
  // Meal, allergy and DCC / Zone copy is shared with the youth form.
  const ty = useTranslations("YouthRegister");
  const sending = useRegistrationSend(year);
  const { loading, registered, problem, setProblem, setCardReturned } = sending;
  const [mode, setMode] = useState<Mode>("individual");
  const [churchName, setChurchName] = useState("");
  const [registrants, setRegistrants] = useState<RegistrantRow[]>([emptyRow()]);
  const [bulkNames, setBulkNames] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [dccZone, setDccZone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(DEFAULT_PAYMENT_METHOD);
  const [giftCents, setGiftCents] = useState(0);
  // Everything above except the allergy notes is kept in this browser tab
  // (lib/registrationDraft.ts).
  /** Storage has been read; before that, saving would overwrite it. */
  const [restored, setRestored] = useState(false);
  const [kept, setKept] = useState<"none" | "back" | "cleared">("none");
  /** The last send was cut off by a reload, so it may have arrived. */
  const [maybeSent, setMaybeSent] = useState(false);
  /** Changes when answers are restored or cleared, so GiftChoice starts from giftCents again. */
  const [fillCount, setFillCount] = useState(0);
  const keptRef = useRef<HTMLDivElement>(null);
  const bulkRef = useRef<HTMLDetailsElement>(null);

  // After "+ Add", jump straight into the new row's name field
  // so a phone user keeps typing instead of hunting for it.
  const nameRefs = useRef<(HTMLInputElement | null)[]>([]);
  const focusRow = useRef<number | null>(null);

  useEffect(() => {
    if (focusRow.current !== null) {
      nameRefs.current[focusRow.current]?.focus();
      focusRow.current = null;
    }
  }, [registrants.length]);

  function fill(draft: RegistrationDraft) {
    setMode(draft.mode);
    setChurchName(draft.churchName);
    setRegistrants(draft.registrants.map((r) => ({ ...r, allergies: "" })));
    setBulkNames(draft.bulkNames);
    setContactName(draft.contactName);
    setContactEmail(draft.contactEmail);
    setContactPhone(draft.contactPhone);
    setDccZone(draft.dccZone);
    setPaymentMethod(draft.paymentMethod);
    setGiftCents(draft.giftCents);
    setFillCount((n) => n + 1);
  }

  // Read storage after mount, so the first render matches the server's HTML.
  useEffect(() => {
    const timer = setTimeout(() => {
      const draft = loadDraft(year);
      if (draft) {
        fill(draft);
        setKept("back");
        setMaybeSent(mayHaveArrived(year));
        if (draft.bulkNames && bulkRef.current) bulkRef.current.open = true;
      }
      setCardReturned(cardPageShown(year));
      setRestored(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [year, setCardReturned]);

  useEffect(() => {
    if (!restored || registered) return;
    saveDraft(year, { mode, churchName, registrants, bulkNames, contactName, contactEmail, contactPhone, dccZone, paymentMethod, giftCents });
  }, [restored, registered, year, mode, churchName, registrants, bulkNames, contactName, contactEmail, contactPhone, dccZone, paymentMethod, giftCents]);

  function clearAnswers() {
    clearDraft(year);
    fill(EMPTY_DRAFT);
    setProblem(null);
    sending.forgetRepeats();
    setMaybeSent(false);
    sending.forgetCard();
    setKept("cleared");
    keptRef.current?.focus(); // the button that was pressed goes away
  }

  // Individual and Group both support registering any number of people; the
  // only difference between them is whether a church name is collected.
  const total = registrants.length * (priceMap.adult ?? 0);
  // A gift rides on a card payment only; the server enforces the same.
  const gift = total > 0 && paymentMethod === "card" ? giftCents : 0;

  function updateRegistrant(index: number, patch: Partial<RegistrantRow>) {
    setRegistrants((current) => current.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  function addRegistrant() {
    focusRow.current = registrants.length;
    setRegistrants((current) => [...current, emptyRow()]);
    sending.forgetRepeats();
  }

  function removeRegistrant(index: number) {
    setRegistrants((current) => current.filter((_, i) => i !== index));
    sending.forgetRepeats();
  }

  // Pastes a block of names (one per line) into that many new registrant
  // rows at once -- built for a church signing up
  // a whole busload of members without clicking "+ Add" dozens of times.
  const bulkCount = bulkNames.split("\n").map((n) => n.trim()).filter(Boolean).length;
  function addBulkNames() {
    const names = bulkNames.split("\n").map((n) => n.trim()).filter(Boolean);
    if (names.length === 0) return;
    // "Jane Mary Doe" -> first "Jane Mary", last "Doe"; a single word leaves the
    // last name empty so the row is flagged as required.
    const newRows: RegistrantRow[] = names.map((full) => {
      const parts = full.split(/\s+/);
      const lastName = parts.length > 1 ? parts[parts.length - 1] : "";
      const firstName = parts.length > 1 ? parts.slice(0, -1).join(" ") : parts[0];
      return { ...emptyRow(), firstName, lastName };
    });
    setRegistrants((current) =>
      current.length === 1 && current[0].firstName.trim() === "" && current[0].lastName.trim() === "" ? newRows : [...current, ...newRows]
    );
    setBulkNames("");
    sending.forgetRepeats();
  }

  function toggleMeal(index: number, slot: MealSlot) {
    const r = registrants[index];
    // Picking a meal undoes "No meals needed" -- the two never coexist.
    updateRegistrant(index, { meals: r.meals.includes(slot) ? r.meals.filter((m) => m !== slot) : [...r.meals, slot], noMeals: false });
  }

  /** registerAnyway: the names the visitor was asked about and chose to register again. */
  async function submit(form: HTMLFormElement, registerAnyway: string[] = []) {
    if (registerAnyway.length === 0) sending.forgetRepeats();
    // Same explicit-choice rule the server enforces (parseMealsAndAllergies).
    const missingMeals = mode === "individual" ? registrants.findIndex((r) => !r.noMeals && r.meals.length === 0) : -1;
    if (missingMeals !== -1) {
      setProblem({ message: `${registrants.length > 1 ? `Person ${missingMeals + 1}` : "This person"}: ${ty("errMeals")}` });
      return;
    }
    const honeypot = new FormData(form).get(HONEYPOT_FIELD);

    await sending.send(form, total > 0 && paymentMethod === "card", (turnstileToken, signal) =>
      fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", [FORM_HEADER]: "1" },
        signal,
        body: JSON.stringify({
          [HONEYPOT_FIELD]: typeof honeypot === "string" ? honeypot : "",
          turnstileToken,
          track: "adult",
          registerAnyway,
          paymentMethod,
          donationCents: gift,
          registrationType: mode,
          churchName: mode === "group" ? churchName : null,
          contactName,
          contactEmail,
          contactPhone,
          dccZone: dccZone.trim(),
          registrants: registrants.map((r) => ({
            firstName: r.firstName.trim(),
            lastName: r.lastName.trim(),
            fullName: `${r.firstName.trim()} ${r.lastName.trim()}`,
            category: "adult",
            ...(mode === "individual"
              ? { meals: MEAL_SLOTS.filter((m) => r.meals.includes(m)), noMeals: r.noMeals, allergies: r.allergies.trim() }
              : {}),
          })),
        }),
      })
    );
  }

  const submitLabel =
    loading ? t("submitting") : total > 0 ? paidSubmitLabel(paymentMethod) : `${t("submit")} — CACNA ${year}`;

  if (sending.clientSecret) {
    return <EmbeddedCheckoutScreen clientSecret={sending.clientSecret} onBack={sending.closeCheckout} backLabel="← Back to my registration" />;
  }

  return (
    <form onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); void submit(e.currentTarget); }} onInput={sending.forgetRepeats} aria-busy={loading || undefined}>
      <div ref={keptRef} tabIndex={-1} role="status" className="reg-kept">
        {kept === "back" && (
          <div className="reg-kept-box">
            {maybeSent && (
              <>
                <strong>{EARLIER_MAYBE_ARRIVED}</strong>
                {contactHelp}
              </>
            )}
            <p>
              Your earlier answers are back.
              {mode === "individual" && <> For your privacy we don&apos;t keep the &ldquo;{ty("allergies")}&rdquo; box, so please fill it in again if it applies.</>}
            </p>
            <button type="button" className="reg-btn press" onClick={clearAnswers}>Not you? Clear these answers</button>
          </div>
        )}
        {kept === "cleared" && <p className="reg-kept-box">The answers are cleared. You can start again.</p>}
      </div>
      <WhoSwitch year={year} current="adult" />
      <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" data-1p-ignore="" data-lpignore="true" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      {/* Two big, equal tabs. */}
      <div role="group" aria-label="Registration type" className="reg-seg">
        {([
          { key: "individual", label: t("individualTab") },
          { key: "group", label: t("groupTab") },
        ] as const).map((m) => (
          <button
            key={m.key}
            type="button"
            aria-pressed={mode === m.key}
            onClick={() => { setMode(m.key); sending.forgetRepeats(); }}
            className={mode === m.key ? "reg-seg-btn on" : "reg-seg-btn"}
          >
            {m.label}
          </button>
        ))}
      </div>

      <StepHeading n={1} title={mode === "group" ? "Your group" : "Who's coming"} />

      {mode === "group" && (
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={labelStyle}>{t("churchName")} <span style={{ color: "var(--red)" }}>*</span></span>
          <input
            className="field-input reg-input"
            name="organization"
            value={churchName}
            onChange={(e) => setChurchName(e.target.value)}
            required
            autoComplete="organization"
            autoCapitalize="words"
            enterKeyHint="next"
          />
        </label>
      )}

      {registrants.map((r, i) => (
        <div key={i} style={{ marginBottom: 12, background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16, padding: "12px 14px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 44 }}>
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase", color: "var(--ink-soft)" }}>
              {registrants.length > 1 ? `Person ${i + 1}` : "Registrant"}
            </span>
            <div style={{ display: "flex", gap: 4 }}>
              {registrants.length > 1 && (
                <button type="button" onClick={() => removeRegistrant(i)} className="reg-linkbtn" style={{ color: "var(--red)" }}>
                  {t("removeRegistrant")}
                </button>
              )}
            </div>
          </div>
          <div className="reg-row2">
            <label>
              <span style={labelStyle}>{t("firstName")} <span style={{ color: "var(--red)" }}>*</span></span>
              <input
                ref={(el) => { nameRefs.current[i] = el; }}
                className="field-input reg-input"
                name={`registrant-${i}-first-name`}
                value={r.firstName}
                onChange={(e) => updateRegistrant(i, { firstName: e.target.value })}
                required
                autoComplete={i === 0 ? "given-name" : "off"}
                autoCapitalize="words"
                enterKeyHint="next"
              />
            </label>
            <label>
              <span style={labelStyle}>{t("lastName")} <span style={{ color: "var(--red)" }}>*</span></span>
              <input
                className="field-input reg-input"
                name={`registrant-${i}-last-name`}
                value={r.lastName}
                onChange={(e) => updateRegistrant(i, { lastName: e.target.value })}
                required
                autoComplete={i === 0 ? "family-name" : "off"}
                autoCapitalize="words"
                enterKeyHint="next"
              />
            </label>
          </div>
          {mode === "individual" && (
            <>
              <fieldset style={{ border: "none", padding: 0, margin: "16px 0 0", minWidth: 0 }}>
                <legend style={{ ...labelStyle, padding: 0, marginBottom: 8 }}>
                  {ty("mealsLegend", { who: r.firstName.trim() || (registrants.length > 1 ? `Person ${i + 1}` : "this person") })} <span style={{ color: "var(--red)" }}>*</span>
                </legend>
                <div className="reg-meals">
                  {MEAL_SLOTS.map((slot) => (
                    <label key={slot} className="reg-check">
                      <input type="checkbox" checked={r.meals.includes(slot)} onChange={() => toggleMeal(i, slot)} />
                      {mealSlotLabel(slot, startIso)}
                    </label>
                  ))}
                </div>
                <label className="reg-check" style={{ marginTop: 8 }}>
                  <input
                    type="checkbox"
                    checked={r.noMeals}
                    onChange={() => updateRegistrant(i, { noMeals: !r.noMeals, meals: r.noMeals ? r.meals : [] })}
                  />
                  {ty("noMeals")}
                </label>
              </fieldset>
              <label style={{ display: "block", marginTop: 14 }}>
                <span style={labelStyle}>{ty("allergies")}</span>
                <textarea
                  className="field-input reg-input"
                  style={{ minHeight: 72, resize: "vertical" }}
                  maxLength={MAX_ALLERGIES_LENGTH}
                  value={r.allergies}
                  onChange={(e) => updateRegistrant(i, { allergies: e.target.value })}
                />
                <span style={hintStyle}>{ty("allergiesHint", { count: r.allergies.length, max: MAX_ALLERGIES_LENGTH })}</span>
              </label>
            </>
          )}
        </div>
      ))}

      <>
          <button type="button" onClick={addRegistrant} className="press reg-add">
            + {t("addRegistrant")}
          </button>

          {/* Registering a large group (a church bus, a whole family) one
              tap at a time is tedious -- collapsed by default so it does not
              crowd a phone screen, but one tap away. */}
          <details ref={bulkRef} className="reg-bulk">
            <summary>Registering many people? Paste a list of names</summary>
            <label style={{ display: "block", marginTop: 12 }}>
              <span style={labelStyle}>One name per line</span>
              <textarea
                className="field-input reg-input"
                style={{ minHeight: 96, resize: "vertical", fontFamily: "var(--font-body)" }}
                value={bulkNames}
                onChange={(e) => setBulkNames(e.target.value)}
                placeholder={"Jane Doe\nJohn Doe\nMary Doe"}
                autoCapitalize="words"
              />
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 10 }}>
              <button
                type="button"
                onClick={addBulkNames}
                disabled={bulkCount === 0}
                className="press"
                style={{
                  flex: "1 1 140px", minHeight: 48, background: "var(--ink)", color: "#fff", fontWeight: 700, fontSize: 14.5,
                  padding: "0 18px", borderRadius: 999, border: "none",
                  cursor: bulkCount === 0 ? "not-allowed" : "pointer", opacity: bulkCount === 0 ? 0.5 : 1,
                }}
              >
                + Add {bulkCount || ""} {bulkCount === 1 ? "person" : "people"}
              </button>
            </div>
          </details>
      </>

      <StepHeading n={2} title="Your contact details" />
      <p style={{ margin: "-6px 0 14px", fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.5 }}>
        We email your confirmation and check-in codes here.
      </p>

      <label style={{ display: "block", marginBottom: 14 }}>
        <span style={labelStyle}>{t("contactName")} <span style={{ color: "var(--red)" }}>*</span></span>
        <input
          className="field-input reg-input"
          name="contact-name"
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          required
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
        />
      </label>
      <label style={{ display: "block", marginBottom: 14 }}>
        <span style={labelStyle}>{t("contactEmail")} <span style={{ color: "var(--red)" }}>*</span></span>
        <input
          className="field-input reg-input"
          name="email"
          type="email"
          inputMode="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          required
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
        />
      </label>
      <label style={{ display: "block", marginBottom: 14 }}>
        <span style={labelStyle}>{t("dccZoneChurch")} <span style={{ color: "var(--red)" }}>*</span></span>
        <input
          className="field-input reg-input"
          name="dcc-zone"
          value={dccZone}
          onChange={(e) => setDccZone(e.target.value)}
          required
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          aria-describedby="dcc-zone-hint"
        />
        <span id="dcc-zone-hint" style={{ display: "block", marginTop: 6, fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.45 }}>
          {t("dccZoneChurchHint")}
        </span>
      </label>
      <label style={{ display: "block", marginBottom: 14 }}>
        <span style={labelStyle}>{t("contactPhone")} <span style={{ color: "var(--red)" }}>*</span></span>
        <input
          className="field-input reg-input"
          name="tel"
          type="tel"
          inputMode="tel"
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          required
          autoComplete="tel"
          enterKeyHint="done"
        />
        <span style={hintStyle}>Only used to reach you about your registration or payment.</span>
      </label>

      {total > 0 && (
        <PaymentMethodChoice name="payment-method" value={paymentMethod} onChange={setPaymentMethod} legendStyle={labelStyle} />
      )}

      {total > 0 && (
        <GiftChoice key={fillCount} giftCents={giftCents} onChange={(cents) => { setGiftCents(cents); sending.forgetRepeats(); }} cardSelected={paymentMethod === "card"} legendStyle={labelStyle} />
      )}

      {sending.repeats.length > 0 && <RepeatQuestion names={sending.repeats} contactHelp={contactHelp} onAnyway={(form) => { if (form.reportValidity()) void submit(form, sending.repeats); }} />}
      {problem && <ProblemMessage problem={problem} contactHelp={contactHelp} />}

      {/* Running total and pay button. It floats only on roomy screens (see
          .reg-sticky); on a phone it sits at the end of the form. The total is
          computed from the same tiers the server re-prices with, so what is
          shown here is what Stripe will charge, plus the disclosed processing
          fee (or, by Zelle or bank deposit, the subtotal with no fee). */}
      <div className="reg-sticky">
        <span style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: "var(--ink-soft)", marginBottom: 6 }} aria-live="polite">
          {registrants.length} {registrants.length === 1 ? "registrant" : "registrants"}
        </span>
        <div style={{ marginBottom: 10 }}>
          {total > 0 && paymentMethod !== "card" ? (
            <NoFeeTotal subtotalCents={total} method={paymentMethod} />
          ) : total > 0 ? (
            <FeeBreakdown subtotalCents={total} extraLabel={GIFT_LINE_LABEL} extraCents={gift} />
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "var(--ink-soft)" }}>Total</span>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, color: "var(--ink)" }}>{formatPrice(0)}</span>
            </div>
          )}
        </div>
        <RobotCheck robot={sending.robot} contactHelp={contactHelp} />
        {/* Said at the top too, but after Back the browser may show only this end of the form. */}
        {kept === "back" && mode === "individual" && (
          <p className="reg-kept-box reg-allergy-note">Any allergies? We didn&apos;t keep the &ldquo;{ty("allergies")}&rdquo; box, so please fill it in again before you send this.</p>
        )}
        <CardPageWarning show={sending.cardReturned} contactHelp={contactHelp} />
        <button
          type="submit"
          disabled={loading}
          className="btn-sheen press"
          style={{
            width: "100%", minHeight: 54, padding: "0 24px", borderRadius: 999,
            background: loading ? "var(--line)" : "linear-gradient(100deg,var(--red-deep),var(--red))",
            color: loading ? "var(--ink)" : "#fff", fontWeight: 800, fontSize: 16, border: "none",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
