import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { conventionYears, isConventionPast, otherUpcomingConventions, currentOrNextConvention } from "./conventions.ts";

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
