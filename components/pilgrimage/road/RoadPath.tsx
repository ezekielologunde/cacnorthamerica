// Usage (inside PilgrimShell): the road IS the layout, each block sits beside its stop.
//   <RoadPath
//     stops={[{ id: "jordan", label: "Jordan River", kind: "water" }, { id: "galilee", label: "Galilee", kind: "sea" }]}
//     blocks={{ jordan: <>...</>, galilee: <>...</> }}   // keyed by stop id; TS checks every id has one
//     end={<a className="road-button" href="...">Register</a>}   // sits in the dashed "your stamp" frame
//   />
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  LANE_X,
  RUN_H,
  RUN_W,
  STRAIGHT_RUN,
  TURN_H,
  TURN_W,
  laneOf,
  runPath,
  seedOf,
  turnPath,
  walkLine,
  walked,
} from "./roadGeometry";
import "./roadpath.css";

// TODO(Stamp): another builder is writing ./Stamp concurrently. Replace StampSlot
// with `import Stamp from "./Stamp"` (contract below) once it lands on this branch.
export type StampProps = { place: string; kind: string };
function StampSlot({ place, kind }: StampProps) {
  return (
    <span className="roadpath-stamp-todo" data-kind={kind}>
      {place}
    </span>
  );
}

export type RoadStop = { id: string; label: string; kind: StampProps["kind"] };

export type RoadPathProps<S extends readonly RoadStop[]> = {
  stops: S;
  /** One block per stop, keyed by stop id. */
  blocks: { readonly [K in S[number]["id"]]: ReactNode };
  /** The registration call to action, drawn into the empty stamp frame at the road's end. */
  end: ReactNode;
  className?: string;
};

/** The walker's line: a segment is drawn up to 60% down the viewport (lower at the page end). */
const WALK_LINE = 0.6;
const PATH_LENGTH = 1000;

function Segment({ kind, d }: { kind: "turn" | "run" | "endrun"; d: string }) {
  const isTurn = kind === "turn";
  return (
    <svg
      className={`roadpath-seg roadpath-${kind}`}
      viewBox={isTurn ? `0 0 ${TURN_W} ${TURN_H}` : `0 0 ${RUN_W} ${RUN_H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      data-roadpath-seg=""
    >
      <path className="roadpath-ahead" d={d} />
      <path className="roadpath-walked" d={d} pathLength={PATH_LENGTH} />
    </svg>
  );
}

export function RoadPath<const S extends readonly RoadStop[]>({ stops, blocks, end, className }: RoadPathProps<S>) {
  const rootRef = useRef<HTMLDivElement>(null);

  // Scroll-drawing is an enhancement: without JS, or under reduced motion, the
  // road renders fully walked (solid) and never moves. Writes go to the DOM.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const resize = new ResizeObserver(() => schedule());
    let frame = 0;

    const draw = () => {
      frame = 0;
      const segs = root.querySelectorAll<SVGSVGElement>("[data-roadpath-seg]");
      const vh = window.innerHeight;
      const scrollLeft = document.documentElement.scrollHeight - vh - window.scrollY;
      const line = walkLine(vh, scrollLeft, WALK_LINE);
      const rects = Array.from(segs, (s) => s.getBoundingClientRect());
      segs.forEach((s, i) => {
        const { top, height } = rects[i];
        if (height === 0) return; // hidden at this breakpoint
        const p = walked(top, height, line);
        // A touch past the full length at p = 0 so no round cap dot shows.
        const gap = p <= 0 ? PATH_LENGTH + 4 : (1 - p) * PATH_LENGTH;
        s.style.setProperty("--roadpath-gap", gap.toFixed(2));
      });
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const start = () => {
      root.setAttribute("data-walking", "");
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      resize.observe(root);
      schedule();
    };
    const stop = () => {
      root.removeAttribute("data-walking");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const sync = () => (motion.matches ? start() : stop());
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      stop();
    };
  }, []);

  const lastLane = stops.length ? laneOf(stops.length - 1) : null;
  const blockMap = blocks as Record<string, ReactNode>;

  return (
    <div ref={rootRef} className={["roadpath", className].filter(Boolean).join(" ")}>
      <ol className="roadpath-stops">
        {stops.map((stop, i) => {
          const lane = laneOf(i);
          const from = i === 0 ? LANE_X.centre : LANE_X[laneOf(i - 1)];
          const seed = seedOf(stop.id, i);
          return (
            <li key={stop.id} className="roadpath-stop" data-lane={lane}>
              <Segment kind="turn" d={turnPath(from, LANE_X[lane], seed)} />
              <div className="roadpath-body">
                <Segment kind="run" d={runPath(seed ^ 0x9e3779b9)} />
                <div className="roadpath-stamp">
                  <StampSlot place={stop.label} kind={stop.kind} />
                </div>
                <div className="roadpath-block">{blockMap[stop.id]}</div>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="roadpath-end">
        {lastLane && <Segment kind="turn" d={turnPath(LANE_X[lastLane], LANE_X.centre, seedOf("end", stops.length))} />}
        <Segment kind="endrun" d={STRAIGHT_RUN} />
        <div className="roadpath-frame">
          <svg className="roadpath-frame-line" aria-hidden="true" focusable="false">
            <rect x="0" y="0" width="100%" height="100%" rx="2" />
          </svg>
          <div className="roadpath-frame-body">{end}</div>
        </div>
      </div>
    </div>
  );
}
