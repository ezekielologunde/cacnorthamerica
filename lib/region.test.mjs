import test from "node:test";
import assert from "node:assert/strict";

// REGION_NAME is read once, when the module loads, so each case sets the env
// var first and imports a fresh copy of the module (the query string makes it
// a separate module instance).
let n = 0;
async function loadWith(value) {
  const saved = process.env.NEXT_PUBLIC_REGION_NAME;
  if (value === undefined) delete process.env.NEXT_PUBLIC_REGION_NAME;
  else process.env.NEXT_PUBLIC_REGION_NAME = value;
  try {
    return await import(`./region.ts?case=${n++}`);
  } finally {
    if (saved === undefined) delete process.env.NEXT_PUBLIC_REGION_NAME;
    else process.env.NEXT_PUBLIC_REGION_NAME = saved;
  }
}

test("with no env var the region is Latunde Region", async () => {
  const { REGION_NAME, regionTitle } = await loadWith(undefined);
  assert.equal(REGION_NAME, "Latunde Region");
  assert.equal(regionTitle("Holy Land Pilgrimage"), "Holy Land Pilgrimage | CACNA Latunde Region");
});

test("an empty env var falls back to Latunde Region", async () => {
  const { REGION_NAME } = await loadWith("");
  assert.equal(REGION_NAME, "Latunde Region");
});

test("NEXT_PUBLIC_REGION_NAME renames the region in titles", async () => {
  const { REGION_NAME, regionTitle } = await loadWith("Test Region");
  assert.equal(REGION_NAME, "Test Region");
  assert.equal(regionTitle("Holy Land Pilgrimage"), "Holy Land Pilgrimage | CACNA Test Region");
});
