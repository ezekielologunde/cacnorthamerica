// Run with: npm test  (node's built-in runner strips the types from the .ts files).
import test from "node:test";
import assert from "node:assert/strict";
import { csvCell, toCsv } from "./csv.ts";
import { readCount } from "./adminCount.ts";
import { cleanAdminQuery, orIlike, MAX_ADMIN_QUERY_LENGTH } from "./adminSearch.ts";

test("csvCell quotes commas, quotes and newlines", () => {
  assert.equal(csvCell("a,b"), '"a,b"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell("line1\nline2"), '"line1\nline2"');
  assert.equal(csvCell("plain"), "plain");
});

test("csvCell turns null and undefined into empty cells", () => {
  assert.equal(csvCell(null), "");
  assert.equal(csvCell(undefined), "");
  assert.equal(csvCell(0), "0");
});

test("csvCell defuses spreadsheet formulas", () => {
  for (const evil of ["=1+1", "+SUM(A1)", "-2+3", "@cmd", "\tx", '=HYPERLINK("http://x","y")']) {
    assert.ok(csvCell(evil).replace(/^"/, "").startsWith("'"), `not defused: ${evil}`);
  }
});

// Excel/Sheets read a leading + as a formula: "+1-212-555-0100" would become a sum.
test("csvCell also protects phone numbers that begin with +", () => {
  assert.equal(csvCell("+1-212-555-0100"), "'+1-212-555-0100");
  assert.equal(csvCell("+12125550100"), "'+12125550100");
  assert.equal(csvCell("(929) 307-5344"), "(929) 307-5344");
});

test("toCsv writes a BOM, CRLF line ends and a final newline", () => {
  const out = toCsv(["Email", "Name"], [["a@b.org", "Ann, Jr."]]);
  assert.equal(out, '﻿Email,Name\r\na@b.org,"Ann, Jr."\r\n');
});

test("toCsv with no rows is just the header", () => {
  assert.equal(toCsv(["A"], []), "﻿A\r\n");
});

test("readCount returns the count", async () => {
  assert.equal(await readCount("x", Promise.resolve({ count: 7, error: null })), 7);
});

test("readCount keeps a real zero as 0", async () => {
  assert.equal(await readCount("x", Promise.resolve({ count: 0, error: null })), 0);
});

// postgrest-js reports a HEAD request for a missing table as success with no
// count (error null, count null, status 204). That must read as "unknown".
test("readCount returns null, not 0, for a missing table seen through a HEAD request", async () => {
  const logged = [];
  const n = await readCount("pilgrims", Promise.resolve({ count: null, error: null, status: 204 }), (...a) => logged.push(a));
  assert.equal(n, null);
  assert.equal(logged.length, 1);
});

test("readCount returns null, never 0, when the query errors (missing table)", async () => {
  const logged = [];
  const n = await readCount("pilgrims", Promise.resolve({ count: null, error: { code: "42P01" } }), (...a) => logged.push(a));
  assert.equal(n, null);
  assert.equal(logged.length, 1);
});

test("readCount returns null when the query rejects", async () => {
  const n = await readCount("x", Promise.reject(new Error("network")), () => {});
  assert.equal(n, null);
});

test("cleanAdminQuery trims, caps and ignores non-strings", () => {
  assert.equal(cleanAdminQuery("  ann  "), "ann");
  assert.equal(cleanAdminQuery(["first", "second"]), "first");
  assert.equal(cleanAdminQuery(undefined), "");
  assert.equal(cleanAdminQuery(5), "");
  assert.equal(cleanAdminQuery("x".repeat(500)).length, MAX_ADMIN_QUERY_LENGTH);
});

test("orIlike builds an or-filter across columns", () => {
  assert.equal(orIlike(["a", "b"], "ann"), "a.ilike.%ann%,b.ilike.%ann%");
});

test("orIlike returns null for an empty or all-structural query", () => {
  assert.equal(orIlike(["a"], ""), null);
  assert.equal(orIlike(["a"], " ,() "), null);
});

test("orIlike cannot inject another filter or a wildcard", () => {
  const f = orIlike(["name", "email"], "x,reference.eq.1)");
  // Exactly the two intended conditions: the injected text is only search text.
  const parts = f.split(",");
  assert.equal(parts.length, 2);
  assert.ok(parts[0].startsWith("name.ilike.%") && parts[1].startsWith("email.ilike.%"), f);
  assert.ok(!/[()]/.test(f), f);
  assert.equal(orIlike(["a"], "50%_off"), "a.ilike.%50\\%\\_off%");
  assert.equal(orIlike(["a"], "a*b"), "a.ilike.%ab%");
});
