// Deterministic geometry for RoadPath (no Math.random, so server and client
// render the same `d`). Turns use a 1000 x TURN_H viewBox: x is a per-mille of
// the road's width, so a lane at 340 is the CSS lane at 34%. Runs use a
// RUN_W x RUN_H viewBox stretched to the block's height; the road sits at x=20.

export const TURN_W = 1000;
export const TURN_H = 150;
export const RUN_W = 40;
export const RUN_H = 1000;

/** Where the road runs within a stop's row: blocks sit on the other side. */
export type Lane = "left" | "right";
export const LANE_X: Record<Lane | "centre", number> = { left: 340, right: 660, centre: 500 };

/** Stop 0 has the road on the left (block on the right), then they alternate. */
export function laneOf(index: number): Lane {
  return index % 2 === 0 ? "left" : "right";
}

/** FNV-1a over the string, mixed with the index: a stable per-stop seed. */
export function seedOf(id: string, index: number): number {
  let h = 0x811c9dc5 ^ index;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: a tiny seeded PRNG returning [0, 1). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

/**
 * The bend between two lanes: leaves (x0, 0) heading straight down, arrives at
 * (x1, TURN_H) heading straight down (so it joins the runs without a kink),
 * with an asymmetric S and a small sideways bulge at its midpoint.
 */
export function turnPath(x0: number, x1: number, seed: number): string {
  const r = rng(seed);
  const H = TURN_H;
  const p0 = [x0, 0];
  const p1 = [x0, H * (0.5 + r() * 0.2)];
  const p2 = [x1, H * (0.5 - r() * 0.2)];
  const p3 = [x1, H];
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // de Casteljau split at t = 0.5, then nudge the midpoint and its two
  // neighbouring handles by the same vector: still smooth, ends untouched.
  const q0 = mid(p0, p1);
  const q1 = mid(p1, p2);
  const q2 = mid(p2, p3);
  const r0 = mid(q0, q1);
  const r1 = mid(q1, q2);
  const s = mid(r0, r1);
  const dx = x1 - x0;
  const len = Math.hypot(dx, H) || 1;
  const bulge = (r() * 2 - 1) * 7;
  const nx = (-H / len) * bulge;
  const ny = (dx / len) * bulge;
  const m = (p: number[]) => `${f(p[0] + nx)} ${f(p[1] + ny)}`;
  return (
    `M${f(p0[0])} ${f(p0[1])}` +
    ` C${f(q0[0])} ${f(q0[1])} ${m(r0)} ${m(s)}` +
    ` C${m(r1)} ${f(q2[0])} ${f(q2[1])} ${f(p3[0])} ${f(p3[1])}`
  );
}

/**
 * The straight-ish run beside a block: from (20, 0) to (20, RUN_H) through
 * three gently wandering knots, vertical at every knot and at both ends.
 */
export function runPath(seed: number): string {
  const r = rng(seed);
  const knots = 3;
  const step = RUN_H / knots;
  const cx = RUN_W / 2;
  let d = `M${cx} 0`;
  let prevX = cx;
  for (let i = 1; i <= knots; i++) {
    const y = i * step;
    const x = i === knots ? cx : cx + (r() * 2 - 1) * 2.5;
    const h = step * (0.34 + r() * 0.14);
    d += ` C${f(prevX)} ${f(y - step + h)} ${f(x)} ${f(y - h)} ${f(x)} ${f(y)}`;
    prevX = x;
  }
  return d;
}

/** The straight drop from the last stop into the frame (mobile): too short to wander. */
export const STRAIGHT_RUN = `M${RUN_W / 2} 0 L${RUN_W / 2} ${RUN_H}`;

/**
 * The walker's line in viewport px: `at` (a fraction) down the viewport, sliding to
 * the very bottom over the last stretch of scroll so the end of the road can be reached.
 */
export function walkLine(viewportH: number, scrollLeft: number, at: number): number {
  const stretch = viewportH * (1 - at);
  const tail = stretch > 0 ? Math.min(1, Math.max(0, 1 - scrollLeft / stretch)) : 1;
  return viewportH * (at + (1 - at) * tail);
}

/** How much of a segment the walker has passed: 0 above the line, 1 below. */
export function walked(segTop: number, segHeight: number, line: number): number {
  if (segHeight <= 0) return 1;
  return Math.min(1, Math.max(0, (line - segTop) / segHeight));
}
