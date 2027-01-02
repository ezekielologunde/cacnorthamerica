import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseLeaderStory, storyDescription } from "./leaderStory.ts";
import { slugifyLeaderName } from "./leaders.ts";

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
const migration = read("supabase/migrations/0031_past_leader_stories.sql");
const unquote = (s) => s.replace(/''/g, "'");
const stories = [...migration.matchAll(/^\('(past_\w+)', '((?:[^']|'')+)', '((?:[^']|'')+)'\)/gm)].map((m) => ({ name: unquote(m[2]), bio: unquote(m[3]) }));
const pioneers = [...migration.matchAll(/^\('((?:Pastor|Apostle)(?:[^']|'')+)', '((?:[^']|'')+)', '((?:[^']|'')+)', (?:'|null)/gm)].map((m) => ({ name: unquote(m[1]), bio: unquote(m[3]) }));

test("a story splits into paragraphs, with the sources kept apart", () => {
  assert.deepEqual(parseLeaderStory("One.\n\nTwo.\n\nSources: A; B."), { paragraphs: ["One.", "Two."], sources: "Sources: A; B." });
  assert.deepEqual(parseLeaderStory("Only a story."), { paragraphs: ["Only a story."], sources: null });
  assert.deepEqual(parseLeaderStory(null), { paragraphs: [], sources: null });
  assert.deepEqual(parseLeaderStory("  \n\n "), { paragraphs: [], sources: null });
});

test("a search description is the opening, cut at a word", () => {
  assert.equal(storyDescription("Short opening.\n\nMore."), "Short opening.");
  assert.equal(storyDescription(null), null);
  const long = storyDescription(`${"word ".repeat(60)}\n\nMore.`);
  assert.ok(long.length <= 158 && long.endsWith("word…"), long);
});

test("migration 0031 carries 18 stories and 3 pioneers, each with sources", () => {
  assert.equal(stories.length, 18);
  assert.equal(pioneers.length, 3);
  for (const { name, bio } of [...stories, ...pioneers]) {
    const { paragraphs, sources } = parseLeaderStory(bio);
    assert.ok(paragraphs.length >= 2, `${name}: too short`);
    assert.ok(sources, `${name}: no sources`);
    assert.ok(!/undefined|\bTODO\b/.test(bio), name);
  }
});

test("only leaders with a finished story are in the migration", () => {
  const names = [...stories, ...pioneers].map((s) => s.name).join("\n");
  for (const without of ["Abiara", "Okegwemeh", "Oloye", "Olutimehin", "Udofia", "Owoeye"]) assert.ok(!names.includes(without), without);
});

test("no redirect hides a real leader profile", () => {
  const redirected = new Set([...read("next.config.ts").matchAll(/source: "\/leadership\/([a-z0-9-]+)"/g)].map((m) => m[1]));
  const names = [...read("supabase/migrations/0012_restore_leaders.sql").matchAll(/^select '((?:[^']|'')+)'/gm)].map((m) => unquote(m[1]));
  assert.ok(names.length > 40, `only ${names.length} leaders found`);
  for (const name of [...names, ...pioneers.map((p) => p.name), "Pastor J. S. B. Odusona", "Pastor David O. Odubanjo"])
    assert.ok(!redirected.has(slugifyLeaderName(name)), `${name} can never open`);
});
