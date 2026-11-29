"use client";

// Usage: a circular passport stamp for a place on the road.
//   <Stamp place="Jordan River" kind="river" />
//   <Stamp place="Jerusalem" kind="city" tone="sea" rotate={5} size={128} />
// kind picks the drawn central mark; tone is ink (default) or sea. A stamp
// below the fold inks in once when it scrolls into view; static under reduced motion.

import { useEffect, useId, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./stamp.css";

export type StampKind = "river" | "lake" | "city" | "desert" | "hill";

// Central marks, drawn in a 120 x 120 box centred on (60, 60), inside r = 26.
const MARKS: Record<StampKind, ReactNode> = {
  river: (
    <>
      <path d="M38 50 q5.5 -5 11 0 t11 0 t11 0 t11 0" />
      <path d="M38 60 q5.5 -5 11 0 t11 0 t11 0 t11 0" />
      <path d="M38 70 q5.5 -5 11 0 t11 0 t11 0 t11 0" />
    </>
  ),
  lake: (
    <>
      <ellipse cx="60" cy="62" rx="23" ry="13" />
      <path d="M47 63 q3.25 -3 6.5 0 t6.5 0 t6.5 0 t6.5 0" />
      <path d="M53 47 l7 -9 l7 9 z" />
      <path d="M60 38 v11" />
    </>
  ),
  city: (
    <>
      <path d="M36 76 h48" />
      <path d="M40 76 v-16 h6 v-4 h4 v4 h4 v16" />
      <path d="M66 76 v-16 h4 v-4 h4 v4 h6 v16" />
      <path d="M52 60 a8 8 0 0 1 16 0" />
      <path d="M52 76 v-16 h16 v16" />
      <path d="M60 52 v-6" />
      <path d="M57 70 a3 3 0 0 1 6 0 v6 h-6 z" />
    </>
  ),
  desert: (
    <>
      <circle cx="68" cy="47" r="7" />
      <path d="M35 72 q12 -14 26 -4 q10 7 24 -2" />
      <path d="M40 80 q14 -9 30 -2 q6 3 12 1" />
    </>
  ),
  hill: (
    <>
      <path d="M34 76 l16 -24 l9 12 l8 -10 l19 22" />
      <path d="M34 76 h52" />
      <path d="M58 76 q2 -6 -1 -10" strokeDasharray="2 3" />
    </>
  ),
};

export function Stamp({
  place,
  kind,
  tone = "ink",
  rotate = -6,
  size = 112,
  className,
}: {
  place: string;
  kind: StampKind;
  tone?: "ink" | "sea";
  rotate?: number;
  size?: number;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const pathId = `road-stamp-${useId()}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen at load: leave it as printed (no flash, no replay).
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;

    el.classList.add("is-waiting");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.classList.remove("is-waiting");
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove("is-waiting");
    };
  }, []);

  const classes = ["road-stamp", `road-stamp--${tone}`, className].filter(Boolean).join(" ");
  return (
    <svg
      ref={ref}
      className={classes}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={`Passport stamp: ${place}`}
      style={{ "--stamp-tilt": `${rotate}deg` } as CSSProperties}
    >
      <defs>
        {/* Arc over the top, left to right, so the name reads upright. */}
        <path id={pathId} d="M 60 60 m -43 0 a 43 43 0 1 1 86 0 a 43 43 0 1 1 -86 0" />
      </defs>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="60" cy="60" r="57" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="52.5" strokeWidth="1" />
        <circle cx="60" cy="60" r="31" strokeWidth="1" />
        <g strokeWidth="2">{MARKS[kind]}</g>
      </g>
      <circle cx="17" cy="64" r="1.6" fill="currentColor" />
      <circle cx="103" cy="64" r="1.6" fill="currentColor" />
      <text className="road-stamp__place" fill="currentColor">
        <textPath href={`#${pathId}`} startOffset="25%" textAnchor="middle">
          {place}
        </textPath>
      </text>
    </svg>
  );
}
