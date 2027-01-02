// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { EMPTY_DRAFT, clearDone, loadDone, loadDraft, markSending, mayHaveArrived, packDraft, resizeCompanions, saveDone, saveDraft } from "./pilgrimageDraft.ts";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "./spam.ts";

function useStorage(overrides = {}) {
  const items = new Map();
  globalThis.window = {
    sessionStorage: {
      getItem: (k) => items.get(k) ?? null,
      setItem: (k, v) => void items.set(k, v),
      removeItem: (k) => void items.delete(k),
      ...overrides,
    },
  };
  return items;
}
test.afterEach(() => {
  delete globalThis.window;
});

const typed = { ...EMPTY_DRAFT, fullName: "Test Person", travelers: 2, companions: [{ name: "Second Person", relationship: "" }], room: "double", consent: true };

test("a typed draft comes back as it was, per edition", () => {
  useStorage();
  saveDraft(2027, typed);
  assert.deepEqual(loadDraft(2027), typed);
  assert.equal(loadDraft(2028), null);
});

test("the needs note, the robot token and the honeypot are never stored", () => {
  const items = useStorage();
  saveDraft(2027, { ...typed, needs: "SECRET-NEEDS", turnstileToken: "SECRET-TOKEN", [TURNSTILE_FIELD]: "SECRET-TOKEN", [HONEYPOT_FIELD]: "SECRET-POT" });
  const stored = [...items.values()].join();
  assert.ok(stored.includes("Test Person"));
  assert.ok(!stored.includes("SECRET"), stored);
});

test("an untouched form stores nothing and restores nothing", () => {
  const items = useStorage();
  saveDraft(2027, EMPTY_DRAFT);
  assert.equal(items.size, 0);
  assert.equal(loadDraft(2027), null);
});

test("sending clears the draft and keeps only the reference", () => {
  const items = useStorage();
  saveDraft(2027, typed);
  saveDone(2027, { status: "sent", reference: "PIL-7K3Q9M" });
  assert.equal(loadDraft(2027), null);
  assert.ok(![...items.values()].join().includes("Test Person"));
  assert.deepEqual(loadDone(2027), { status: "sent", reference: "PIL-7K3Q9M" });
  clearDone(2027);
  assert.equal(loadDone(2027), null);
});

test("the number of travelers comes back with the reference, if it is a real one", () => {
  useStorage();
  saveDone(2027, { status: "sent", reference: "PIL-7K3Q9M", travelers: 3 });
  assert.deepEqual(loadDone(2027), { status: "sent", reference: "PIL-7K3Q9M", travelers: 3 });
  for (const travelers of [0, 7, 1.5, "3"]) {
    saveDone(2027, { status: "sent", reference: "PIL-7K3Q9M", travelers });
    assert.deepEqual(loadDone(2027), { status: "sent", reference: "PIL-7K3Q9M" });
  }
});

test("a stored success without a real reference is ignored", () => {
  useStorage();
  for (const done of [{ status: "sent", reference: "" }, { status: "sent", reference: "PIL-1" }, { status: "idle", reference: "PIL-7K3Q9M" }]) {
    saveDone(2027, done);
    assert.equal(loadDone(2027), null);
  }
});

test("damaged storage falls back to safe values", () => {
  const items = useStorage();
  saveDraft(2027, typed);
  const [key] = items.keys();
  for (const raw of ["{not json", "null", "[]", "5"]) {
    items.set(key, raw);
    assert.equal(loadDraft(2027), null);
  }
  const d = packDraft({ fullName: 7, travelers: 99, companions: ["x"], room: "penthouse", passport: null, consent: "yes", church: "a".repeat(500) });
  assert.deepEqual(d, { ...EMPTY_DRAFT, church: "a".repeat(200) });
  assert.equal(packDraft({ travelers: 3, companions: [{ name: "One" }] }).companions.length, 2);
});

test("storage that throws never breaks the form", () => {
  const boom = () => {
    throw new Error("blocked");
  };
  useStorage({ getItem: boom, setItem: boom, removeItem: boom });
  const all = () => {
    saveDraft(2027, typed);
    saveDone(2027, { status: "sent", reference: "PIL-7K3Q9M" });
    clearDone(2027);
    assert.equal(loadDraft(2027), null);
    assert.equal(loadDone(2027), null);
  };
  all();
  globalThis.window = Object.defineProperty({}, "sessionStorage", { get: boom });
  all();
});

test("changing the number of travelers keeps the names already typed", () => {
  const one = [{ name: "One", relationship: "Friend" }];
  assert.deepEqual(resizeCompanions(one, 3), [one[0], { name: "", relationship: "" }]);
  assert.deepEqual(resizeCompanions(one, 1), []);
});

test("a send without an answer is remembered until it succeeds or is refused", () => {
  useStorage();
  assert.equal(mayHaveArrived(2027), false);
  markSending(2027, true);
  assert.equal(mayHaveArrived(2027), true);
  markSending(2027, false);
  assert.equal(mayHaveArrived(2027), false);
  markSending(2027, true);
  saveDone(2027, { status: "sent", reference: "PIL-7K3Q9M" });
  assert.equal(mayHaveArrived(2027), false);
});
