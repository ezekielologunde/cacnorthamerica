"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { CampHandle, StopId } from "./camp/scene";

/** Measurements use the usual 18-inch cubit, so the feet are approximate. */
const STOPS: { id: Exclude<StopId, "overview">; name: string; short: string; verse: string; text: string }[] = [
  { id: "camp", name: "The camp", short: "Camp", verse: "Numbers 2", text: "Three tribes camped on each side, all of them facing the tabernacle in the middle. The camp is drawn closer in than it really stood." },
  { id: "gate", name: "The gate", short: "Gate", verse: "Exodus 27:16", text: "One way in, on the east side: 20 cubits wide, about 30 feet, woven in blue, purple and scarlet yarn with fine linen." },
  { id: "altar", name: "The altar", short: "Altar", verse: "Exodus 27:1–2", text: "The first thing inside the gate. Five cubits square and three high, about 7½ feet by 4½, with a horn on each corner." },
  { id: "cloud", name: "The pillar", short: "Pillar", verse: "Exodus 13:21", text: "A pillar of cloud by day and a pillar of fire by night. It led Israel for the whole journey." },
];

type Live = "off" | "loading" | "on" | "failed";

/**
 * The opening of the convention page. Everything here reads and works over a
 * still picture rendered from the 3D model. The live model (and Three.js)
 * loads on its own on computers, and only when asked for on phones.
 */
export function CampHero({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const campRef = useRef<CampHandle | null>(null);
  const startedRef = useRef(false);
  const goneRef = useRef(false);
  const nightRef = useRef(true);
  const stopRef = useRef<StopId>("overview");
  const walkRef = useRef<HTMLButtonElement>(null);
  const firstStopRef = useRef<HTMLButtonElement>(null);
  const [night, setNight] = useState(true);
  const [daySeen, setDaySeen] = useState(false);
  const [stop, setStop] = useState<number | null>(null);
  const [live, setLive] = useState<Live>("off");
  const walking = stop !== null;

  const start = useCallback(async () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setLive("loading");
    try {
      const { createCamp } = await import("./camp/scene");
      if (goneRef.current || !stageRef.current) return;
      // A fresh canvas each time: once disposed, a canvas can't draw again.
      const canvas = document.createElement("canvas");
      canvas.className = "cv-canvas";
      stageRef.current.append(canvas);
      canvasRef.current = canvas;
      canvas.addEventListener("webglcontextlost", () => {
        if (canvasRef.current !== canvas) return;
        campRef.current?.setActive(false);
        campRef.current = null;
        setLive("failed");
      });
      campRef.current = createCamp(canvas, {
        night: nightRef.current,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onReady: () => setLive("on"),
      });
      campRef.current.goTo(stopRef.current);
    } catch {
      // No WebGL, or the download failed: the still picture stays.
      setLive("failed");
    }
  }, []);

  useEffect(() => {
    goneRef.current = false;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const roomy = window.matchMedia("(min-width: 1000px) and (hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const later = () => { timer = setTimeout(start, 600); };
    if (roomy && !calm && !conn?.saveData) {
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    }
    let inView = true;
    const sync = () => campRef.current?.setActive(inView && !document.hidden);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
    if (rootRef.current) io.observe(rootRef.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      goneRef.current = true;
      clearTimeout(timer);
      window.removeEventListener("load", later);
      document.removeEventListener("visibilitychange", sync);
      io.disconnect();
      campRef.current?.dispose();
      campRef.current = null;
      canvasRef.current?.remove();
      canvasRef.current = null;
      startedRef.current = false;
    };
  }, [start]);

  const show = (toNight: boolean) => {
    nightRef.current = toNight;
    setNight(toNight);
    if (!toNight) setDaySeen(true);
    campRef.current?.setNight(toNight);
  };
  const visit = (i: number | null) => {
    stopRef.current = i === null ? "overview" : STOPS[i].id;
    setStop(i);
    campRef.current?.goTo(stopRef.current);
  };
  const enter = () => {
    void start();
    visit(0);
    requestAnimationFrame(() => firstStopRef.current?.focus({ preventScroll: true }));
  };
  const leave = () => {
    visit(null);
    requestAnimationFrame(() => walkRef.current?.focus({ preventScroll: true }));
  };

  return (
    <section
      ref={rootRef}
      className="cv-hero"
      data-night={night}
      data-walking={walking}
      data-live={live}
      onKeyDown={(e) => { if (walking && e.key === "Escape") leave(); }}
    >
      <div className="cv-stage" aria-hidden>
        {/* Stills of the model, cut for phones and for wide screens. */}
        <picture>
          <source media="(max-aspect-ratio: 9/10)" srcSet="/images/convention-2027/camp-night-tall.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cv-still" src="/images/convention-2027/camp-night-wide.webp" alt="" fetchPriority="high" />
        </picture>
        {daySeen && (
          <picture>
            <source media="(max-aspect-ratio: 9/10)" srcSet="/images/convention-2027/camp-day-tall.webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cv-still cv-still-day" src="/images/convention-2027/camp-day-wide.webp" alt="" />
          </picture>
        )}
        <div ref={stageRef} className="cv-live" />
        <div className="cv-shade" />
      </div>

      <div className="cv-hero-copy" inert={walking}>{children}</div>

      <div className="cv-controls">
        {walking ? (
          <div className="cv-walk">
            <div className="cv-caption" aria-live="polite">
              <button type="button" className="cv-close" onClick={leave}>Close</button>
              <p className="cv-caption-name">{STOPS[stop].name} <span>{STOPS[stop].verse}</span></p>
              <p>{STOPS[stop].text}</p>
              {live === "loading" && <p className="cv-status">Loading the 3D view…</p>}
              {live === "failed" && <p className="cv-status">The 3D view can’t open on this device, so this is a still picture.</p>}
            </div>
            <div className="cv-stops" role="group" aria-label="Places in the camp">
              {STOPS.map((s, i) => (
                <button key={s.id} ref={i === 0 ? firstStopRef : undefined} type="button" aria-pressed={i === stop} onClick={() => visit(i)}>{s.short}</button>
              ))}
            </div>
          </div>
        ) : (
          <button ref={walkRef} type="button" className="cv-walk-btn" aria-label="Walk the camp in 3D" onClick={enter}><span>Walk<i> the camp</i> in 3D</span></button>
        )}
        <div className="cv-switch" role="group" aria-label="Time of day in the picture">
          <button type="button" aria-pressed={!night} aria-label="Cloud by day" onClick={() => show(false)}><span>Cloud<i> by day</i></span></button>
          <button type="button" aria-pressed={night} aria-label="Fire by night" onClick={() => show(true)}><span>Fire<i> by night</i></span></button>
        </div>
      </div>
    </section>
  );
}
