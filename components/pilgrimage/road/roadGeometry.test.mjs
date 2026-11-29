// Run: node --test components/pilgrimage/road/roadGeometry.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { LANE_X, RUN_H, TURN_H, laneOf, runPath, seedOf, turnPath, walkLine, walked } from "./roadGeometry.ts";

const nums = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);

test("lanes alternate, starting with the road on the left", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(laneOf), ["left", "right", "left", "right", "left"]);
  // CSS lanes are 34% / 66%: keep the viewBox in step.
  assert.equal(LANE_X.left, 340);
  assert.equal(LANE_X.right, 660);
});

test("geometry is deterministic (same seed, same d) and varies by stop", () => {
  const a = seedOf("jordan", 0);
  assert.equal(a, seedOf("jordan", 0));
  assert.notEqual(a, seedOf("jordan", 1));
  assert.notEqual(a, seedOf("galilee", 0));
  assert.equal(turnPath(340, 660, a), turnPath(340, 660, a));
  assert.equal(runPath(a), runPath(a));
  assert.notEqual(turnPath(340, 660, a), turnPath(340, 660, seedOf("galilee", 0)));
});

test("a turn leaves and arrives vertically, exactly in its lanes", () => {
  for (let i = 0; i < 50; i++) {
    const n = nums(turnPath(340, 660, seedOf("s", i)));
    // M x0 y0 C c1x c1y ... (2 cubics): first handle and last handle share x with their ends.
    assert.deepEqual(n.slice(0, 2), [340, 0]);
    assert.equal(n[2], 340, "start tangent is vertical");
    assert.deepEqual(n.slice(-2), [660, TURN_H]);
    assert.equal(n[n.length - 4], 660, "end tangent is vertical");
    // Smooth at the joined midpoint: handle, mid and handle are collinear.
    const [hx, hy, mx, my] = n.slice(4, 8);
    const [kx, ky] = n.slice(8, 10);
    const cross = (mx - hx) * (ky - my) - (my - hy) * (kx - mx);
    assert.ok(Math.abs(cross) < 40, `midpoint is smooth (cross ${cross})`);
  }
});

test("a run starts and ends on the road's centre line, vertical at both ends", () => {
  for (let i = 0; i < 50; i++) {
    const n = nums(runPath(seedOf("r", i)));
    assert.deepEqual(n.slice(0, 3), [20, 0, 20]);
    assert.deepEqual(n.slice(-2), [20, RUN_H]);
    assert.equal(n[n.length - 4], 20);
    // It wanders only gently.
    for (let k = 0; k < n.length; k += 2) assert.ok(Math.abs(n[k] - 20) <= 3);
  }
});

test("walked progress clamps to 0..1 around the walker's line", () => {
  assert.equal(walked(500, 200, 400), 0);
  assert.equal(walked(500, 200, 600), 0.5);
  assert.equal(walked(500, 200, 900), 1);
  assert.equal(walked(500, 0, 100), 1);
});

test("the walker's line reaches the viewport bottom at the end of the page", () => {
  assert.equal(walkLine(1000, 5000, 0.6), 600); // mid-page: 60% down
  assert.equal(walkLine(1000, 400, 0.6), 600); // the last stretch starts here
  assert.equal(walkLine(1000, 200, 0.6), 800);
  assert.equal(walkLine(1000, 0, 0.6), 1000); // fully scrolled: everything on screen is walked
});
