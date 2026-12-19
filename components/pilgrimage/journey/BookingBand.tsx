"use client";

// ZelleCopy: the Zelle address with tap-to-copy, used by the boarding-pass
// Ticket and the edition page's payment panel. (The old BookingBand that gave
// this file its name was removed with the hub redesign.)

import { useEffect, useRef, useState } from "react";
import { Copy } from "lucide-react";

type Status = "idle" | "copied" | "failed";

// Fallbacks: async clipboard,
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
      <span ref={addr} className="pj-copy__addr">
        {/* Break after the @ on narrow screens, not in the middle of a word. */}
        {value.split("@").map((part, i) => (i === 0 ? part : <span key={i}>@<wbr />{part}</span>))}
      </span>
      <button type="button" className="pj-copy__btn press" onClick={copy} aria-label={`Copy the ${label} address`}>
        <Copy size={15} strokeWidth={2.2} aria-hidden /> Copy
      </button>
      <span className="pj-copy__status" role="status" aria-live="polite">
        {status === "copied" ? "Copied" : status === "failed" ? "Selected: copy it by hand" : ""}
      </span>
    </p>
  );
}
