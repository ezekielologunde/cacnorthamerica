// Run with: npm test. Every request is a fake: nothing here reaches a server.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EARLIER_CARD_PAGE, robotMessage, sendRegistration } from "./registrationSubmit.ts";

const ZELLE = { card: false, cardPageShown: false };
const CARD = { card: true, cardPageShown: false };
const CARD_AGAIN = { card: true, cardPageShown: true };
const answer = (status, body) => async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
const failure = (request, paying = ZELLE, ms) => sendRegistration(request, paying, ms).then(() => assert.fail("should have thrown"), (e) => e);
const lost = async () => {
  throw new TypeError("Failed to fetch");
};

// Node can't run JSX, so the forms are checked by their source.
test("coming back from the card payment page warns against paying twice, above the button", () => {
  assert.match(EARLIER_CARD_PAGE, /If you already paid, don't pay again: check your email for our confirmation, or contact us:$/);
  const source = (name) => readFileSync(new URL(`../components/register/${name}.tsx`, import.meta.url), "utf8");
  const send = source("registrationSend");
  assert.match(send, /<strong>\{EARLIER_CARD_PAGE\}<\/strong>\s*\{contactHelp\}/);
  assert.match(send, /if \(!e\.persisted\) return;[\s\S]*?if \(cardOpened\) setCardReturned\(true\);/);
  assert.match(send, /setClientSecret\(null\);\s*setCardReturned\(true\);/);
  const adult = source("RegisterForm");
  assert.match(adult, /setCardReturned\(cardPageShown\(year\)\);/);
  assert.match(adult, /clearDraft\(year\);[\s\S]*?sending\.forgetCard\(\);/);
  for (const form of [adult, source("YouthRegisterForm")]) {
    assert.match(form, /<CardPageWarning show=\{sending\.cardReturned\} contactHelp=\{contactHelp\} \/>\s*<button\s+type="submit"/);
  }
});

test("a success gives the next page", async () => {
  assert.deepEqual(await sendRegistration(answer(200, { checkoutUrl: "/next" }), ZELLE), { checkoutUrl: "/next" });
  assert.deepEqual(await sendRegistration(answer(200, { clientSecret: "cs_test" }), CARD), { clientSecret: "cs_test" });
});

test("a success without a next page is an error", async () => {
  for (const body of [{ success: true }, { checkoutUrl: null }, { checkoutUrl: "" }, "<html>", "null"]) {
    const e = await failure(answer(200, body));
    assert.equal(e.kind, "no-link");
    assert.match(e.message, /don't send a payment yet/);
  }
  assert.match((await failure(answer(200, { success: true }), CARD)).message, /Nothing was charged for this try/);
});

test("no clear answer on a Zelle or free registration: it may have arrived, check email first", async () => {
  const hang = (signal) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
  const cases = [
    ["network", await failure(lost)],
    ["timeout", await failure(hang, ZELLE, 10)],
    ["timeout", await failure(async (signal) => ({ status: 200, json: () => hang(signal) }), ZELLE, 10)],
    ["server", await failure(answer(504, "<html>"))],
    ["server", await failure(answer(503, "<html>"))],
    ["server", await failure(answer(500, { error: "Registration is temporarily unavailable" }))],
  ];
  for (const [kind, e] of cases) {
    assert.equal(e.kind, kind);
    assert.equal(e.outcomeUnknown, true);
    assert.equal(e.contact, true);
    assert.match(e.message, /may or may not have arrived/);
    assert.match(e.message, /check your email/);
    assert.doesNotMatch(e.message, /charged|fetch/i);
  }
});

test("the same failures on a card payment: nothing registered, nothing charged on this try", async () => {
  for (const request of [lost, answer(504, "<html>"), answer(500, { error: "Failed to create checkout session" })]) {
    const e = await failure(request, CARD);
    assert.match(e.message, /card payment page didn't open\. Nothing was charged for this try\./);
    assert.doesNotMatch(e.message, /arrived|already paid|checkout session/);
    assert.match((await failure(request, CARD_AGAIN)).message, /If you already paid on the card payment page, don't pay again/);
  }
});

test("the route's own 503 says nothing was saved, and is believed", async () => {
  const e = await failure(answer(503, { error: "We couldn't save your registration just now, so you are not registered yet." }));
  assert.equal(e.kind, "not-saved");
  assert.equal(e.outcomeUnknown, false);
  assert.match(e.message, /^We couldn't save your registration/);
});

test("turned away: robot check, too many tries, the server's own text, or none", async () => {
  let e = await failure(answer(429, { error: "Too many", reason: "rate-limit" }));
  assert.equal(e.kind, "rate-limit");
  assert.match(e.message, /Wait one minute/);
  e = await failure(answer(400, { error: "robot", reason: "turnstile" }));
  assert.equal(e.kind, "turnstile");
  assert.equal(e.outcomeUnknown, false);
  e = await failure(answer(400, { error: "Please enter a valid email address" }));
  assert.equal(e.message, "Please enter a valid email address");
  assert.equal(e.contact, false);
  assert.equal((await failure(answer(403, "<html>"))).kind, "refused");
});

test("an already registered person is a question with the names, not a failure", async () => {
  const paying = { card: true, cardPageShown: false };
  const answer = (names) => sendRegistration(async () => Response.json({ error: "x", reason: "repeat", names }, { status: 409 }), paying);
  await assert.rejects(answer(["Ann One", "Ben Two", 7]), (e) =>
    e.kind === "repeat" && e.names.join() === "Ann One,Ben Two" && !e.outcomeUnknown && /^Ann One and Ben Two are already registered.*nothing was charged/.test(e.message));
  await assert.rejects(answer([]), { kind: "answer" });
});

test("the robot line names the button that goes ahead with a repeat", () => {
  for (const s of ["loading", "ready", "expired"]) assert.match(robotMessage(s, true, "“Register anyway”"), /press “Register anyway”/i);
});

test("the robot line speaks only when there is something to do", () => {
  assert.equal(robotMessage("loading", false), "");
  assert.equal(robotMessage("ready", false), "");
  assert.match(robotMessage("failed", false), /didn't load/);
  assert.match(robotMessage("loading", true), /has not been sent yet/);
  assert.match(robotMessage("expired", true), /timed out/);
  assert.match(robotMessage("ready", true), /finished/);
});
