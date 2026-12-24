import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { conventionYears, isConventionPast, otherUpcomingConventions, currentOrNextConvention, activePricing, feeWindows } from "./conventions.ts";

test("convention years stay in ascending order (several helpers rely on it)", () => {
  const years = conventionYears.map((c) => c.year);
  assert.deepEqual(years, [...new Set(years)].sort((a, b) => a - b));
});

test("calendar's future list never contains a past or the featured year", () => {
  const active = currentOrNextConvention().year;
  const list = otherUpcomingConventions(active);
  assert.deepEqual(list.filter((c) => isConventionPast(c) || c.year === active), []);
});

test("every archive flier, programme and photo file exists in public/", () => {
  for (const c of conventionYears) {
    for (const path of [c.archiveFlier?.src, c.programmeDocument?.href, ...(c.photos?.items.map((p) => p.src) ?? [])]) {
      if (path) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
    }
  }
});

test("2027 fees change on the printed dates, New York time", () => {
  const cy = conventionYears.find((c) => c.year === 2027);
  const at = (iso) => {
    const f = feeWindows(cy, activePricing(cy, new Date(iso)));
    return [f.current?.priceCents, f.next?.priceCents, f.atGround];
  };
  assert.deepEqual(at("2027-01-31T23:59:00-05:00"), [12500, 15000, false]);
  assert.deepEqual(at("2027-02-01T00:01:00-05:00"), [15000, 20000, false]);
  assert.deepEqual(at("2027-04-30T23:59:00-04:00"), [15000, 20000, false]);
  assert.deepEqual(at("2027-05-01T00:01:00-04:00"), [20000, 25000, false]);
  assert.deepEqual(at("2027-07-10T23:59:00-04:00"), [20000, 25000, false]);
  assert.deepEqual(at("2027-07-12T09:00:00-04:00"), [25000, undefined, true]);
  assert.deepEqual(at("2027-07-18T00:01:00-04:00"), [undefined, undefined, false]);
});
