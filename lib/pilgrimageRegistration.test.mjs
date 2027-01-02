import { passportLabel } from "./pilgrimageRegistration.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  PILGRIMAGE_LIMITS,
  PILGRIMAGE_MAX_TRAVELERS,
  REFERENCE_RE,
  mayConfirmAgain,
  newPilgrimageReference,
  rejectionReason,
  validatePilgrimageRegistration,
} from "./pilgrimageRegistration.ts";
import { HONEYPOT_FIELD } from "./spam.ts";

const good = (extra = {}) => ({
  fullName: "Adebola Grace Mustapha",
  email: "grace@example.com",
  phone: "(214) 555-0100",
  cityState: "Dallas, TX",
  travelers: 2,
  companions: [{ name: "Tunde Mustapha", relationship: "Husband" }],
  room: "double",
  shareWith: "",
  passport: "valid",
  citizenship: "United States",
  church: "CAC Mountain of Joy",
  emergencyName: "Bisi Adeyemi",
  emergencyPhone: "443-555-0199",
  needs: "Vegetarian\nUses a cane on long walks",
  depositAck: true,
  consent: true,
  ...extra,
});

const errorOn = (body, field) => {
  const r = validatePilgrimageRegistration(body);
  assert.equal(r.ok, false);
  assert.equal(r.spam, false);
  assert.equal(r.field, field, r.error);
  return r;
};

test("a complete registration is accepted and cleaned", () => {
  const r = validatePilgrimageRegistration(good({ fullName: "  Adebola\tGrace  Mustapha ", needs: " Vegetarian\r\nCane\u0007 " }));
  assert.equal(r.ok, true);
  assert.equal(r.registration.fullName, "Adebola Grace Mustapha");
  assert.equal(r.registration.needs, "Vegetarian\nCane");
  assert.equal(r.registration.travelers, 2);
  assert.deepEqual(r.registration.companions, [{ name: "Tunde Mustapha", relationship: "Husband" }]);
  assert.equal(r.registration.room, "double");
  assert.equal(r.registration.passport, "valid");
});

test("optional fields may be left out", () => {
  const r = validatePilgrimageRegistration(good({ travelers: 1, companions: [], church: undefined, needs: undefined, shareWith: null }));
  assert.equal(r.ok, true);
  assert.equal(r.registration.church, "");
  assert.equal(r.registration.needs, "");
  assert.deepEqual(r.registration.companions, []);
});

test("each required field missing is rejected on that field", () => {
  for (const field of ["fullName", "email", "phone", "cityState", "citizenship", "emergencyName", "emergencyPhone"]) {
    errorOn(good({ [field]: "" }), field);
    errorOn(good({ [field]: "   " }), field);
    errorOn(good({ [field]: undefined }), field);
  }
  errorOn(good({ room: undefined }), "room");
  errorOn(good({ room: "penthouse" }), "room");
  errorOn(good({ passport: undefined }), "passport");
  errorOn(good({ passport: "expired" }), "passport");
  errorOn(good({ travelers: undefined }), "travelers");
});

test("sharing a room needs the other person's name", () => {
  errorOn(good({ room: "share", shareWith: "" }), "shareWith");
  assert.equal(validatePilgrimageRegistration(good({ room: "share", shareWith: "Sister Funmi" })).ok, true);
});

test("too-long strings are rejected, never truncated", () => {
  for (const [field, max] of Object.entries(PILGRIMAGE_LIMITS)) {
    errorOn(good({ [field]: "a".repeat(max + 1) }), field);
  }
  errorOn(good({ companions: [{ name: "a".repeat(201) }] }), "companion-0");
  errorOn(good({ companions: [{ name: "Tunde", relationship: "a".repeat(81) }] }), "companion-0");
});

test("non-string text and non-boolean flags are rejected", () => {
  errorOn(good({ fullName: 42 }), "fullName");
  errorOn(good({ consent: "yes" }), "consent");
  errorOn(good({ depositAck: 1 }), "depositAck");
});

test("honeypot or link-stuffing is spam", () => {
  assert.deepEqual(validatePilgrimageRegistration(good({ [HONEYPOT_FIELD]: "http://x.example" })), { ok: false, spam: true });
  const links = "see https://a.example https://b.example https://c.example";
  assert.deepEqual(validatePilgrimageRegistration(good({ needs: links })), { ok: false, spam: true });
  assert.deepEqual(validatePilgrimageRegistration(good({ companions: [{ name: links }] })), { ok: false, spam: true });
});

test("a bad email address is rejected", () => {
  for (const email of ["grace", "grace@", "grace@example", "gr ace@example.com"]) errorOn(good({ email }), "email");
});

test("the number of travelers must be 1 to 6 and match the names given", () => {
  for (const travelers of [0, 7, 2.5, "2", -1]) errorOn(good({ travelers }), "travelers");
  errorOn(good({ travelers: 3 }), "travelers");
  errorOn(good({ travelers: 1 }), "travelers");
  errorOn(good({ companions: "Tunde" }), "travelers");
  errorOn(good({ companions: [{ name: "" }] }), "companion-0");
  errorOn(good({ travelers: 3, companions: [{ name: "Tunde" }, { name: " " }] }), "companion-1");
  errorOn(good({ companions: ["Tunde"] }), "companion-0");
  const six = Array.from({ length: PILGRIMAGE_MAX_TRAVELERS - 1 }, (_, i) => ({ name: `Traveler ${i + 2}` }));
  assert.equal(validatePilgrimageRegistration(good({ travelers: PILGRIMAGE_MAX_TRAVELERS, companions: six })).ok, true);
});

test("the deposit acknowledgement and contact consent must both be ticked", () => {
  errorOn(good({ depositAck: false }), "depositAck");
  errorOn(good({ depositAck: undefined }), "depositAck");
  errorOn(good({ consent: false }), "consent");
});

test("passport numbers, dates of birth and other ID fields are never accepted", () => {
  const r = validatePilgrimageRegistration(
    good({ passportNumber: "X1234567", passportExpiry: "2030-01-01", dob: "1970-01-01", dateOfBirth: "1970-01-01", ssn: "123-45-6789", cardNumber: "4242424242424242" }),
  );
  assert.equal(r.ok, true);
  const json = JSON.stringify(r.registration);
  for (const leaked of ["X1234567", "1970-01-01", "123-45-6789", "4242424242424242", "2030-01-01"]) assert.ok(!json.includes(leaked), leaked);
  assert.deepEqual(
    Object.keys(r.registration).sort(),
    ["church", "citizenship", "cityState", "companions", "consent", "depositAck", "edition", "email", "emergencyName", "emergencyPhone", "fullName", "needs", "passport", "phone", "room", "shareWith", "travelers"],
  );
  assert.deepEqual(Object.keys(r.registration.companions[0]).sort(), ["name", "relationship"]);
});

test("non-object bodies are invalid", () => {
  for (const body of [null, undefined, "x", [], 5]) assert.equal(validatePilgrimageRegistration(body).ok, false);
});

test("references are PIL- plus six unambiguous characters", () => {
  const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const ref = newPilgrimageReference();
    assert.match(ref, REFERENCE_RE);
    seen.add(ref);
  }
  assert.ok(seen.size > 495);
});

test("edition defaults to the featured edition and must be a registry year open for registration", () => {
  const r = validatePilgrimageRegistration(good());
  assert.equal(r.ok, true);
  assert.equal(r.registration.edition, 2027);
  assert.equal(validatePilgrimageRegistration(good({ edition: 2027 })).registration.edition, 2027);
  errorOn(good({ edition: 1999 }), "edition");
  errorOn(good({ edition: 2026 }), "edition");
  errorOn(good({ edition: "2027" }), "edition");
  errorOn(good({ edition: 2027.5 }), "edition");
});

test("the valid-passport option names the date six months after the return", () => {
  assert.equal(passportLabel("valid"), "Valid until at least December 1, 2027 (6+ months after May 31, 2027)");
});

test("the logged rejection reason names the field, never what was typed", () => {
  const typed = "typed-by-visitor";
  assert.equal(rejectionReason(validatePilgrimageRegistration(good({ email: typed }))), "validation: email");
  assert.equal(rejectionReason(validatePilgrimageRegistration(good({ companions: [{ name: " ", relationship: typed }] }))), "validation: companion-0");
  assert.equal(rejectionReason(validatePilgrimageRegistration(null)), "validation: body");
  assert.equal(rejectionReason(validatePilgrimageRegistration(good({ needs: "https://a.example https://b.example https://c.example" }))), "spam links");
});

test("an address gets up to three confirmations a day, and none when the count is unknown", () => {
  assert.deepEqual([0, 1, 2, 3, 4, null].map(mayConfirmAgain), [true, true, true, false, false, false]);
});
