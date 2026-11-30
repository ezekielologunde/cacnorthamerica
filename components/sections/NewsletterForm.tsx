"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { subscribeAction } from "@/app/newsletter/actions";
import { HONEYPOT_FIELD } from "@/lib/spam";
import { TurnstileField, resetTurnstile } from "@/components/TurnstileField";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      style={{
        flexShrink: 0,
        background: "var(--red)",
        color: "#fff",
        border: "none",
        borderRadius: 10,
        padding: "0 24px",
        height: 46,
        fontSize: 14,
        fontWeight: 700,
        fontFamily: "inherit",
        cursor: pending ? "not-allowed" : "pointer",
        opacity: pending ? 0.65 : 1,
        whiteSpace: "nowrap",
        transition: "opacity 0.15s",
      }}
    >
      {pending ? "Subscribing…" : "Subscribe"}
    </button>
  );
}

export function NewsletterForm() {
  const [state, action] = useActionState(subscribeAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  // A failed attempt used up the verification token; ask for a fresh one.
  useEffect(() => {
    if (state && !state.ok) resetTurnstile(formRef.current);
  }, [state]);

  if (state?.ok) {
    return (
      <div role="status" style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 20px",
        background: "rgba(22,163,74,.15)",
        border: "1px solid rgba(22,163,74,.3)",
        borderRadius: 12,
        fontSize: 15,
        fontWeight: 600,
        color: "#86efac",
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M20 6L9 17l-5-5" />
        </svg>
        {state.message}
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <label htmlFor="newsletter-email" style={{
          position: "absolute", width: 1, height: 1, padding: 0, margin: -1,
          overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap", border: 0,
        }}>
          Your email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="Your email address"
          style={{
            flex: "1 1 220px",
            height: 46,
            padding: "0 16px",
            background: "rgba(245,246,250,.07)",
            border: "1px solid rgba(245,246,250,.15)",
            borderRadius: 10,
            fontSize: 14,
            color: "#fff",
            fontFamily: "inherit",
            outline: "none",
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(245,246,250,.4)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(245,246,250,.15)"; }}
        />
        <SubmitButton />
      </div>
      <TurnstileField />
      {state && !state.ok && (
        <p role="alert" style={{ fontSize: 13, color: "#fca5a5", margin: 0 }}>{state.message}</p>
      )}
    </form>
  );
}
