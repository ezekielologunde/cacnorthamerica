// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { homeNews, homePrograms, postPicture, shortTitle } from "./homePage.ts";

const post = (slug, dateIso, extra = {}) => ({ slug, title: slug, dateIso, ...extra });
const photo = { image: { url: "/a.jpg", alt: "" } };

test("news shows the newest posts with pictures and still lists newer ones without", () => {
  const posts = [post("old", "2026-01-01", photo), post("p1", "2026-05-01", photo), post("plain", "2026-12-01"), post("clip", "2026-06-01", { video: { id: "abc" } }), post("p2", "2026-04-01", photo)];
  const { withPicture, more } = homeNews(posts, 3, 2);
  assert.deepEqual(withPicture.map((p) => p.slug), ["clip", "p1", "p2"]);
  assert.deepEqual(more.map((p) => p.slug), ["plain", "old"]);
  assert.equal(postPicture(posts[3]).url, "https://i.ytimg.com/vi/abc/mqdefault.jpg");
});

test("small tiles drop a subtitle but keep a title that would be cut to nothing", () => {
  assert.equal(shortTitle("Faith Through Grief and Hard Lessons: Pastor Agbeja on Ancient Alters"), "Faith Through Grief and Hard Lessons");
  assert.equal(shortTitle("Revival: God Moves Again"), "Revival: God Moves Again");
});

test("the pilgrimage keeps a carousel slide while it is upcoming", () => {
  const ev = ["a", "b", "c", "trip"].map((id) => ({ id }));
  assert.deepEqual(homePrograms(ev, "trip", 3).map((e) => e.id), ["a", "b", "trip"]);
  assert.deepEqual(homePrograms(ev.slice(0, 3), "trip", 3).map((e) => e.id), ["a", "b", "c"]);
});
