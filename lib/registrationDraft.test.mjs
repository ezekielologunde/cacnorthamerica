// Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EMPTY_DRAFT, cardPageShown, clearDraft, clearPaidDraft, loadDraft, markCardPage, markSending, mayHaveArrived, packDraft, saveDraft } from "./registrationDraft.ts";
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

const row = { firstName: "Test", lastName: "Person", meals: ["tue_lunch"], noMeals: false };
const typed = {
  ...EMPTY_DRAFT, mode: "group", churchName: "Test Church", contactEmail: "test@example.com", dccZone: "Zone 1",
  registrants: [row, { firstName: "Second", lastName: "", meals: [], noMeals: true }], bulkNames: "Third Person\n", paymentMethod: "card", giftCents: 3700,
};

test("a typed draft comes back as it was, per year", () => {
  useStorage();
  saveDraft(2027, typed);
  assert.deepEqual(loadDraft(2027), typed);
  assert.equal(loadDraft(2028), null);
});

test("health notes, child care details, the robot token and the honeypot are never stored", () => {
  const items = useStorage();
  const secret = "SECRET";
  const banned = {
    allergies: secret, medicalNotes: secret, medications: secret, dietaryNeeds: secret, specialNeeds: secret, photoConsent: secret, hasAllergies: secret,
    care: { allergies: [{ type: "food", name: secret, severity: "severe" }], medicalNotes: secret },
    family: { emergencyName: secret }, childCare: { emergencyPhone: secret }, emergencyName: secret, emergencyPhone: secret, emergencyRelationship: secret,
    pickups: [{ name: secret, phone: secret }], turnstileToken: secret, [TURNSTILE_FIELD]: secret, [HONEYPOT_FIELD]: secret,
  };
  saveDraft(2027, { ...typed, ...banned, registrants: [{ ...row, ...banned }] });
  const stored = [...items.values()].join();
  assert.ok(stored.includes("Test Church"));
  assert.ok(!stored.includes(secret), stored);
  const draft = JSON.parse(stored);
  assert.deepEqual(Object.keys(draft).sort(), Object.keys(EMPTY_DRAFT).sort());
  assert.deepEqual(Object.keys(draft.registrants[0]).sort(), ["firstName", "lastName", "meals", "noMeals"]);
});

test("the Youth & Child form is not given a draft (owner decision)", () => {
  const youth = readFileSync(new URL("../components/register/YouthRegisterForm.tsx", import.meta.url), "utf8");
  assert.match(youth, /useRegistrationSend\(\)/);
  assert.doesNotMatch(youth, /registrationDraft|sessionStorage|localStorage/);
});

test("an untouched form stores nothing and restores nothing", () => {
  const items = useStorage();
  saveDraft(2027, { ...EMPTY_DRAFT, registrants: [{ firstName: "", lastName: "", meals: [], noMeals: false, allergies: "nuts" }] });
  assert.equal(items.size, 0);
  assert.equal(loadDraft(2027), null);
});

test("clearing removes the answers and the notes about sending them", () => {
  const items = useStorage();
  saveDraft(2027, typed);
  markSending(2027, true);
  markCardPage(2027, "cs_a");
  clearDraft(2027);
  assert.equal(items.size, 0);
});

test("a send without an answer is remembered until it is settled", () => {
  useStorage();
  assert.equal(mayHaveArrived(2027), false);
  markSending(2027, true);
  assert.equal(mayHaveArrived(2027), true);
  assert.equal(mayHaveArrived(2028), false);
  markSending(2027, false);
  assert.equal(mayHaveArrived(2027), false);
});

test("a paid confirmation clears what was paid for, not answers typed after it", () => {
  useStorage();
  saveDraft(2027, typed);
  markCardPage(2027, "cs_a");
  assert.equal(cardPageShown(2027), true);
  assert.deepEqual(loadDraft(2027), typed);
  clearPaidDraft(2027, "cs_a");
  assert.equal(loadDraft(2027), null);
  assert.equal(cardPageShown(2027), false);
  saveDraft(2027, typed);
  clearPaidDraft(2027, "cs_a");
  assert.deepEqual(loadDraft(2027), typed);
});

test("every way to pay comes back after a reload", () => {
  useStorage();
  for (const paymentMethod of ["zelle", "card", "deposit"]) {
    saveDraft(2027, { ...typed, paymentMethod });
    assert.equal(loadDraft(2027).paymentMethod, paymentMethod);
  }
});

test("an earlier confirmation leaves the next person's card payment alone", () => {
  useStorage();
  saveDraft(2027, typed);
  markCardPage(2027, "cs_b");
  clearPaidDraft(2027, "cs_a");
  assert.deepEqual(loadDraft(2027), typed);
  assert.equal(cardPageShown(2027), true);
  clearPaidDraft(2027, "cs_b");
  assert.equal(loadDraft(2027), null);
  markCardPage(2027, ""); // a reply without a session id still warns
  assert.equal(cardPageShown(2027), true);
});

test("damaged storage falls back to safe values", () => {
  const items = useStorage();
  saveDraft(2027, typed);
  const [key] = items.keys();
  for (const raw of ["{not json", "null", "[]", "5"]) {
    items.set(key, raw);
    assert.equal(loadDraft(2027), null);
  }
  const d = packDraft({
    mode: "vip", churchName: 7, contactName: "a".repeat(500), paymentMethod: "cash", giftCents: 1.5, bulkNames: {},
    registrants: ["x", { firstName: "One", meals: ["tue_lunch", "brunch", 3], noMeals: true }],
  });
  assert.deepEqual(d, {
    ...EMPTY_DRAFT, contactName: "a".repeat(120),
    registrants: [EMPTY_DRAFT.registrants[0], { firstName: "One", lastName: "", meals: ["tue_lunch"], noMeals: false }],
  });
  for (const giftCents of [-100, 500_001, "2500", null]) assert.equal(packDraft({ giftCents }).giftCents, 0);
  assert.equal(packDraft({ registrants: [] }).registrants.length, 1);
});

test("storage that throws never breaks the form", () => {
  const boom = () => {
    throw new Error("blocked");
  };
  const all = () => {
    saveDraft(2027, typed);
    markSending(2027, true);
    markCardPage(2027, "cs_a");
    clearPaidDraft(2027, "cs_a");
    clearDraft(2027);
    assert.equal(loadDraft(2027), null);
    assert.equal(mayHaveArrived(2027), false);
  };
  useStorage({ getItem: boom, setItem: boom, removeItem: boom });
  all();
  globalThis.window = Object.defineProperty({}, "sessionStorage", { get: boom });
  all();
});
