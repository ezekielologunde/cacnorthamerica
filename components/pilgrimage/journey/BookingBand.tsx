"use client";

// The booking facts in one band under the hero: dates, price, deposit, the
// Zelle address with tap-to-copy, the two phone numbers and the Register pill.
// ZelleCopy is also used in the "Before you go" payment panel.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Copy, Phone } from "lucide-react";

type Status = "idle" | "copied" | "failed";

// Same fallbacks as components/pilgrimage/road/TicketCopy.tsx: async clipboard,
// then execCommand, then select the address so it can be copied by hand.
function legacyCopy(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

export function ZelleCopy({ value, label = "Zelle" }: { value: string; label?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const addr = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = legacyCopy(value);
    if (!ok && addr.current) {
      const range = document.createRange();
      range.selectNodeContents(addr.current);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    setStatus(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2400);
  }

  return (
    <p className="pj-copy">
      <span className="pj-copy__label">{label}</span>
      <span ref={addr} className="pj-copy__addr">{value}</span>
      <button type="button" className="pj-copy__btn press" onClick={copy} aria-label={`Copy the ${label} address`}>
        <Copy size={15} strokeWidth={2.2} aria-hidden /> Copy
      </button>
      <span className="pj-copy__status" role="status" aria-live="polite">
        {status === "copied" ? "Copied" : status === "failed" ? "Selected: copy it by hand" : ""}
      </span>
    </p>
  );
}

export interface BookingBandProps {
  dates: string;
  departure: string;
  price: string;
  deposit: string;
  zelle: string;
  contacts: { name: string; phone: string; display: string }[];
  /** Register page, or null when registration is closed. */
  registerHref: string | null;
}

export function BookingBand({ dates, departure, price, deposit, zelle, contacts, registerHref }: BookingBandProps) {
  return (
    <div className="pj-book">
      <div className="pj-book__facts">
        <dl className="pj-book__fact">
          <dt>Dates</dt>
          <dd>{dates}<small>Israel, from {departure}</small></dd>
        </dl>
        <dl className="pj-book__fact">
          <dt>Per person</dt>
          <dd className="pj-nums">{price}</dd>
        </dl>
        <dl className="pj-book__fact">
          <dt>Deposit</dt>
          <dd className="pj-nums">{deposit}<small>due now</small></dd>
        </dl>
        {registerHref && (
          <div className="pj-book__cta">
            <Link href={registerHref} className="pj-btn pj-btn--gold btn-sheen press">Register</Link>
          </div>
        )}
      </div>
      <div className="pj-book__row">
        <ZelleCopy value={zelle} />
        <div className="pj-book__phones">
          {contacts.map((c) => (
            <a key={c.phone} href={`tel:${c.phone}`} className="pj-tel">
              <Phone size={16} strokeWidth={2.2} aria-hidden />
              <span>{c.name}</span>
              <span className="pj-nums">{c.display}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
