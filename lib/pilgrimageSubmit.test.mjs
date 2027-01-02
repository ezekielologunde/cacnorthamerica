// Run with: npm test. fetch is always stubbed: nothing here reaches a server.
import test from "node:test";
import assert from "node:assert/strict";
import { postPilgrimageRegistration, robotMessage } from "./pilgrimageSubmit.ts";

const realFetch = globalThis.fetch;
test.afterEach(() => {
  globalThis.fetch = realFetch;
});

const answer = (status, body) => {
  globalThis.fetch = async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
};
const failure = async (ms) => {
  const e = await postPilgrimageRegistration({}, ms).then(() => assert.fail("should have thrown"), (e) => e);
  return e;
};

test("a success or mailto answer carries its reference", async () => {
  answer(200, { success: true, reference: "PIL-7K3Q9M" });
  assert.deepEqual(await postPilgrimageRegistration({}), { status: "sent", reference: "PIL-7K3Q9M" });
  answer(200, { method: "mailto", reference: "PIL-7K3Q9M" });
  assert.deepEqual(await postPilgrimageRegistration({}), { status: "mailto", reference: "PIL-7K3Q9M" });
});

test("a success without a reference is an error, not a registration", async () => {
  for (const body of [{ success: true }, { success: true, reference: "" }, { method: "mailto" }, "<html>", "null"]) {
    answer(200, body);
    assert.equal((await failure()).kind, "no-reference");
  }
});

test("a lost connection never shows the browser's own words", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };
  const e = await failure();
  assert.equal(e.kind, "network");
  assert.doesNotMatch(e.message, /fetch/i);
  assert.match(e.message, /may or may not have arrived/);
  assert.match(e.message, /check your email/);
});

test("no answer in time is a timeout, including while reading the answer", async () => {
  const hang = (signal) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
  globalThis.fetch = (_url, { signal }) => hang(signal);
  const e = await failure(10);
  assert.equal(e.kind, "timeout");
  assert.match(e.message, /may or may not have arrived/);
  globalThis.fetch = async (_url, { signal }) => ({ status: 200, json: () => hang(signal) });
  assert.equal((await failure(10)).kind, "timeout");
});

test("server answers map to plain messages", async () => {
  answer(429, { error: "Too many requests" });
  let e = await failure();
  assert.equal(e.kind, "rate-limit");
  assert.doesNotMatch(e.message, /Too many requests/);
  answer(400, { error: "We couldn't confirm you're not a robot.", reason: "turnstile" });
  assert.equal((await failure()).kind, "turnstile");
  answer(504, "FUNCTION_INVOCATION_TIMEOUT");
  e = await failure();
  assert.equal(e.kind, "server");
  assert.match(e.message, /may or may not have arrived/);
  answer(400, { error: "Invalid request" });
  e = await failure();
  assert.equal(e.kind, "refused");
  assert.doesNotMatch(e.message, /Invalid request/);
});

test("a field the server names keeps the server's message", async () => {
  answer(400, { error: "Please enter a phone number.", field: "phone" });
  const e = await failure();
  assert.deepEqual([e.kind, e.message, e.field], ["validation", "Please enter a phone number.", "phone"]);
});

test("an already registered person is a question with the names, not a failure", async () => {
  const answer = (body) => (globalThis.fetch = async () => Response.json(body, { status: 409 }));
  answer({ error: "x", reason: "repeat", names: ["Ann One", 7] });
  await assert.rejects(postPilgrimageRegistration({}), (e) => e.kind === "repeat" && e.names.join() === "Ann One" && /^Ann One is already registered/.test(e.message));
  answer({ error: "x", reason: "repeat", names: [] });
  await assert.rejects(postPilgrimageRegistration({}), { kind: "refused" });
});

test("the robot check speaks up when it fails, or when asked too early", () => {
  for (const s of ["loading", "ready", "expired"]) assert.equal(robotMessage(s, false), "");
  assert.match(robotMessage("failed", false), /can't be sent yet/);
  assert.match(robotMessage("loading", true), /not been sent/);
  assert.match(robotMessage("expired", true), /timed out/);
  assert.match(robotMessage("ready", true), /finished.*the button below/);
  // The other button would ask about the repeat again.
  for (const s of ["loading", "ready", "expired"]) assert.match(robotMessage(s, true, "“Register anyway”"), /press “Register anyway”/i);
});
