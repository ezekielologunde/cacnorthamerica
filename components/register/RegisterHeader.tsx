import type { ReactNode } from "react";
import { CONVENTION_VENUE, dateRangeLabel, type ConventionYear } from "@/lib/conventions";

// The short header on both registration pages. Deliberately small and with no
// entrance animation: the form has to be on the first screen of a phone, and
// nothing may wait for JavaScript before it is readable.
export function RegisterHeader({ cy, heading, children }: { cy: ConventionYear; heading: string; children?: ReactNode }) {
  return (
    <section style={{ background: "var(--ink)", padding: "calc(var(--bar-h, 0px) + 92px) clamp(20px,5vw,64px) 22px" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,4.6vw,44px)", letterSpacing: "-0.03em", color: "#fff", margin: 0, lineHeight: 1.1, textWrap: "balance" }}>
          {heading}
        </h1>
        <p style={{ margin: "8px 0 0", fontSize: 14.5, lineHeight: 1.5, color: "rgba(245,246,250,.85)" }}>
          {dateRangeLabel(cy)} · {CONVENTION_VENUE}
        </p>
        {children && <p style={{ margin: "6px 0 0", fontSize: 14.5, lineHeight: 1.5, fontWeight: 700, color: "var(--gold)" }}>{children}</p>}
      </div>
    </section>
  );
}
