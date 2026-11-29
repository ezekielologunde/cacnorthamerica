"use client";

// The gold dashed road down the pilgrimage page. Wraps the list of stops; each
// stop marks its MapPin with data-pj-pin. As the reader scrolls, the road draws
// downward (the --pj-p custom property clips the inked path) and the pins
// ahead of the drawn line stay quiet until it reaches them.
//
// Everything is written straight to the DOM from a rAF-throttled scroll
// handler: no React state, so no re-renders and no hydration mismatch (the
// server markup is the fully drawn road, which is also what reduced motion
// and no-JS readers keep).

import { useEffect, useRef, type ReactNode } from "react";

// A gentle S-curve in a 40 x 1000 box, stretched to the road's height.
const ROAD = "M20 0 C34 90 6 160 20 250 C34 340 6 410 20 500 C34 590 6 660 20 750 C34 840 6 910 20 1000";

function Rail({ className }: { className: string }) {
  return (
    <svg className={`pj-rail ${className}`} viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={ROAD} fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function JourneyLine({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pins = Array.from(el.querySelectorAll<HTMLElement>("[data-pj-pin]"));
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      // The pen sits 60% of the way down the viewport.
      const pen = window.innerHeight * 0.6 - box.top;
      const p = Math.min(1, Math.max(0, pen / Math.max(1, box.height)));
      el.style.setProperty("--pj-p", p.toFixed(4));
      for (const pin of pins) {
        const r = pin.getBoundingClientRect();
        pin.classList.toggle("is-ahead", r.top + r.height / 2 - box.top > pen);
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    let listening = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !listening) {
          window.addEventListener("scroll", schedule, { passive: true });
          window.addEventListener("resize", schedule);
          listening = true;
          schedule();
        } else if (!entry.isIntersecting && listening) {
          window.removeEventListener("scroll", schedule);
          window.removeEventListener("resize", schedule);
          listening = false;
          update();
        }
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    io.observe(el);
    update();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={root} className="pj-road">
      <Rail className="pj-rail--track" />
      <Rail className="pj-rail--ink" />
      {children}
    </div>
  );
}
