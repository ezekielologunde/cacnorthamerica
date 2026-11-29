import test from "node:test";
import assert from "node:assert/strict";
import { MEMBER_CHURCHES } from "./churches.ts";

test("every church website is a well-formed https URL", () => {
  for (const c of MEMBER_CHURCHES) {
    if (c.website === undefined) continue;
    const u = new URL(c.website);
    assert.equal(u.protocol, "https:", `${c.name}: website must be https`);
    assert.ok(!/(facebook|instagram|twitter|x\.com|tiktok|youtube)/i.test(u.hostname), `${c.name}: social pages are not websites`);
  }
});

test("church websites are unique per church name", () => {
  const names = MEMBER_CHURCHES.map((c) => c.name);
  assert.equal(new Set(names).size, names.length);
});
