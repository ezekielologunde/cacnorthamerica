"use client";

// Usage: <TicketCopy value="cacnapilgrimage@gmail.com" /> (TicketStrip renders it).
// The Zelle line: the address plus a 44px Copy button. Uses the async
// clipboard, falls back to execCommand, and failing both selects the address
// so it can be copied by hand. The result is announced in a polite live region.

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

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

export function TicketCopy({ value, label = "Zelle" }: { value: string; label?: string }) {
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
    <p className="road-ticket__zelle">
      <span className="road-ticket__zelle-label">{label}</span>{" "}
      <span ref={addr} className="road-ticket__addr">
        {value}
      </span>
      <span className="road-ticket__copy-row">
        <button type="button" className="road-ticket__copy" onClick={copy} aria-label={`Copy the ${label} address`}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
            <rect x="6.5" y="6.5" width="10" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13.5 6.5V4a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 4v9A1.5 1.5 0 0 0 5 14.5h1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Copy
        </button>
        <span className="road-ticket__copied" role="status" aria-live="polite">
          {status === "copied" ? "Copied" : status === "failed" ? "Selected: copy it by hand" : ""}
        </span>
      </span>
    </p>
  );
}
