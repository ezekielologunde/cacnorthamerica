"use client";

import { useEffect, useRef, type ReactNode } from "react";

// The road to the Holy Land: a vertical SVG line beside the five stations
// that draws itself as the visitor scrolls. Server HTML (and no-JS visitors)
// get the line fully drawn; with prefers-reduced-motion it stays fully drawn.

export function JourneyPath({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (reduce.matches) {
        el.style.setProperty("--pil-off", "0");
        return;
      }
      const rect = el.getBoundingClientRect();
      const reach = window.innerHeight * 0.65 - rect.top;
      const progress = Math.min(1, Math.max(0, reach / rect.height));
      el.style.setProperty("--pil-off", (1 - progress).toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div ref={ref} className="pil-journey">
      <svg className="pil-road" aria-hidden="true" focusable="false" viewBox="0 0 12 100" preserveAspectRatio="none">
        <line className="pil-road-base" x1="6" y1="0" x2="6" y2="100" />
        <line className="pil-road-draw" x1="6" y1="0" x2="6" y2="100" pathLength={1} />
      </svg>
      {children}
    </div>
  );
}
