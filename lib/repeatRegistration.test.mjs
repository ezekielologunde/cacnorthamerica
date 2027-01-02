// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { ilikeExact, listNames, repeatedNames, sameEmail } from "./repeatRegistration.ts";

test("a person already registered is found however the name is typed", () => {
  for (const typed of ["Ann One", " ann  ONE ", "One, Ann", "\u00c0nn One"]) {
    assert.deepEqual(repeatedNames([typed, "Ben Two"], ["Ann One"], undefined), [typed.trim()]);
  }
});

test("a new person, or a partly matching name, is not a repeat", () => {
  assert.deepEqual(repeatedNames(["Ben Two"], ["Ann One"], undefined), []);
  assert.deepEqual(repeatedNames(["Ann"], ["Ann One"], undefined), []);
  assert.deepEqual(repeatedNames(["Ann One"], [], undefined), []);
  assert.deepEqual(repeatedNames(["", "-"], ["", "."], undefined), []);
});

test("register anyway covers only the names the visitor was shown", () => {
  const registered = ["Ann One", "Ben Two"];
  assert.deepEqual(repeatedNames(["Ann One"], registered, ["Ann One"]), []);
  // Someone else was added after the warning: ask again, about everyone.
  assert.deepEqual(repeatedNames(["Ann One", "Ben Two"], registered, ["Ann One"]), ["Ann One", "Ben Two"]);
  for (const junk of [true, "Ann One", {}, [1, null]]) assert.deepEqual(repeatedNames(["Ann One"], registered, junk), ["Ann One"]);
});

test("names read as a sentence, and like wildcards are literal", () => {
  assert.equal(listNames(["A"]), "A");
  assert.equal(listNames(["A", "B", "C"]), "A, B and C");
  assert.equal(ilikeExact("a_b%c\\d"), "a\\_b\\%c\\\\d");
});

test("a * in an email never matches someone else's", () => {
  // PostgREST would read it as "anything"; the email check lets it through.
  assert.equal(ilikeExact("*@*.*").includes("*"), false);
  assert.equal(sameEmail("*@*.*", "ann@x.test"), false);
  assert.equal(sameEmail("a_n@x.test", "ann@x.test"), false);
  assert.equal(sameEmail(" Ann@X.test", "ann@x.test"), true);
});
