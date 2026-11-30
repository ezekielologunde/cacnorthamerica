import test from "node:test";
import assert from "node:assert/strict";
import { STORY_LIMITS, storyFields, storyNoticeTable, validatePilgrimageStory } from "./pilgrimageStory.ts";
import { approvedStories } from "./pilgrimageStories.ts";
import { HONEYPOT_FIELD } from "./spam.ts";

const good = (extra = {}) => ({
  firstName: "Grace",
  place: "Dallas, TX",
  year: "2023",
  story: "Walking where Jesus walked changed how I read the Gospels.",
  email: "grace@example.com",
  consent: true,
  ...extra,
});

const errorOn = (body, field) => {
  const r = validatePilgrimageStory(body);
  assert.equal(r.ok, false);
  assert.equal(r.spam, false);
  assert.equal(r.field, field, r.error);
  return r;
};

test("a complete story is accepted", () => {
  const r = validatePilgrimageStory(good());
  assert.equal(r.ok, true);
  assert.deepEqual(r.submission, {
    firstName: "Grace",
    place: "Dallas, TX",
    year: 2023,
    story: "Walking where Jesus walked changed how I read the Gospels.",
    email: "grace@example.com",
    consent: true,
  });
});

test("place and email are optional, and Not sure is a year", () => {
  const r = validatePilgrimageStory(good({ place: undefined, email: "", year: "unsure" }));
  assert.equal(r.ok, true);
  assert.equal(r.submission.place, "");
  assert.equal(r.submission.email, "");
  assert.equal(r.submission.year, null);
  assert.equal(storyFields(r.submission)["Year Went"], "Not sure");
});

test("consent unchecked or missing is rejected", () => {
  errorOn(good({ consent: false }), "consent");
  errorOn(good({ consent: undefined }), "consent");
  errorOn(good({ consent: "yes" }), "consent");
});

test("a filled honeypot is spam", () => {
  const r = validatePilgrimageStory(good({ [HONEYPOT_FIELD]: "http://spam.example" }));
  assert.deepEqual(r, { ok: false, spam: true });
});

test("a story too short or too long is rejected", () => {
  errorOn(good({ story: "Too short to count." }), "story");
  errorOn(good({ story: "   short padding here   " }), "story");
  errorOn(good({ story: "a".repeat(STORY_LIMITS.story + 1) }), "story");
  assert.equal(validatePilgrimageStory(good({ story: "a".repeat(STORY_LIMITS.story) })).ok, true);
});

test("a bad email is rejected", () => {
  errorOn(good({ email: "grace@example" }), "email");
  errorOn(good({ email: "not an email" }), "email");
});

test("first name and a listed year are required", () => {
  errorOn(good({ firstName: "  " }), "firstName");
  for (const year of [undefined, "2013", "2028", 2023, "23", "2023.0"]) errorOn(good({ year }), "year");
});

test("control characters are stripped; the story keeps its line breaks", () => {
  const r = validatePilgrimageStory(good({ firstName: " Gr\u0007ace\t ", place: "Dallas,\nTX", story: " Line one is here\r\nline two\u0000follows " }));
  assert.equal(r.ok, true);
  assert.equal(r.submission.firstName, "Gr ace");
  assert.equal(r.submission.place, "Dallas, TX");
  assert.equal(r.submission.story, "Line one is here\nline two follows");
});

test("link-stuffed stories are spam", () => {
  const r = validatePilgrimageStory(good({ story: "see http://a.example http://b.example http://c.example now" }));
  assert.deepEqual(r, { ok: false, spam: true });
});

test("the team notice escapes every value", () => {
  const html = storyNoticeTable([["Story", `<script>alert("x")</script>\nnext`]]);
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;<br>next"));
});

test("only approved stories are shown, newest first", () => {
  const shown = approvedStories([
    { name: "A pilgrim", year: 2019, quote: "q1", approved: true },
    { name: "B", year: 2024, quote: "q2", approved: false },
    { name: "C", year: 2023, quote: "q3", approved: true },
  ]);
  assert.deepEqual(shown.map((s) => s.name), ["C", "A pilgrim"]);
  assert.deepEqual(approvedStories(), []);
});
