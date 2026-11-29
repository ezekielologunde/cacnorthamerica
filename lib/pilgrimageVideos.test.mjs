import test from "node:test";
import assert from "node:assert/strict";
import { isYoutubeId, publishedVideos } from "./pilgrimageVideos.ts";

test("an 11-character YouTube ID is valid", () => {
  for (const id of ["abcdefghijk", "A1_b-C2_d-E", "___________"]) assert.equal(isYoutubeId(id), true, id);
});

test("anything else is not a YouTube ID", () => {
  for (const id of ["", "abcdefghij", "abcdefghijkl", "abc def ghi", "abcdefghij!", "abcdefghij\n", "https://youtu.be/abcdefghijk", null, undefined, 12345678901]) {
    assert.equal(isYoutubeId(id), false, String(id));
  }
});

test("only videos with a valid ID are published, newest first", () => {
  const shown = publishedVideos([
    { title: "old", youtubeId: "aaaaaaaaaaa", description: "", year: 2019 },
    { title: "bad", youtubeId: "not-an-id", description: "", year: 2025 },
    { title: "new", youtubeId: "bbbbbbbbbbb", description: "", year: 2023 },
  ]);
  assert.deepEqual(shown.map((v) => v.title), ["new", "old"]);
  assert.deepEqual(publishedVideos(), []);
});
