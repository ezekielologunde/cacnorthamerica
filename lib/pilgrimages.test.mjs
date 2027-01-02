import { editionWithFacts } from "./pilgrimages.ts";
import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  PILGRIMAGE_EDITIONS,
  allEditionYears,
  currentEdition,
  editionPath,
  formatUsd,
  getEdition,
  awaitingDeposit,
  groupDeposit,
  openEdition,
  pastEditions,
  pilgrimageCta,
} from "./pilgrimages.ts";

test("2027 is the current, open edition with the flyer's facts", () => {
  const e = currentEdition();
  assert.equal(e.year, 2027);
  assert.equal(e.status, "open");
  assert.equal(e.registrationOpen, true);
  assert.deepEqual(e.dates, { start: "2027-05-24", end: "2027-05-31", label: "May 24 – 31, 2027" });
  assert.equal(e.destination, "Israel");
  assert.equal(e.departure, "New York (JFK)");
  assert.equal(formatUsd(e.price), "$3,859");
  assert.equal(formatUsd(e.deposit), "$500");
  assert.equal(e.zelle, "cacnapilgrimage@gmail.com");
  assert.deepEqual(e.contacts.map((c) => c.display), ["(214) 213-5464", "(443) 226-8748"]);
  assert.deepEqual(e.ministers.filter((m) => m.lead).map((m) => m.name), ["Pastor Dr. H.O. Ilufoye", "L/Evang. Bola Mustapha"]);
  assert.ok(e.ministers.some((m) => m.name === "Pastor Dr. T.A.O. Agbeja"));
});

test("past years 2014-2026 exist with no invented facts", () => {
  const past = pastEditions();
  assert.deepEqual(past.map((e) => e.year), [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014]);
  for (const e of past) assert.deepEqual(Object.keys(e).sort(), ["registrationOpen", "status", "year"]);
});

test("lookups accept route params and reject unknown years", () => {
  assert.equal(getEdition("2027").year, 2027);
  assert.equal(getEdition(2019).status, "past");
  assert.equal(getEdition(2030), undefined);
  assert.equal(getEdition("1999"), undefined);
  assert.equal(getEdition("2027abc"), undefined);
  assert.equal(getEdition(""), undefined);
  assert.equal(openEdition(2027).year, 2027);
  assert.equal(openEdition(2026), undefined);
  assert.equal(openEdition("1999"), undefined);
});

test("the deposit total is the edition's deposit times the travelers", () => {
  assert.equal(groupDeposit(2027, 3).summary, "$500 per person, $1,500 for 3 travelers");
  assert.deepEqual(groupDeposit(2027, 1), { total: "$500", summary: "$500 for 1 traveler" });
  assert.equal(groupDeposit(2026, 2), undefined);
});

test("the team's Payment line expects the same group total", () => {
  assert.equal(awaitingDeposit(2027, 3), "Awaiting $1,500 Zelle deposit ($500 x 3)");
  assert.equal(awaitingDeposit(2027, 1), "Awaiting $500 Zelle deposit");
  assert.equal(awaitingDeposit(2026, 2), "Awaiting Zelle deposit");
  const route = readFileSync(new URL("../app/api/pilgrimage/register/route.ts", import.meta.url), "utf8");
  assert.match(route, /"Payment": awaitingDeposit\(r\.edition, r\.travelers\),/);
});

test("Register buttons go to the open pilgrimage on /pilgrimage pages only", () => {
  const cta = { href: "/pilgrimage/2027/register", year: 2027 };
  // "/en/..." is what the prerendered HTML sees for the same page.
  for (const p of ["/pilgrimage", "/pilgrimage/", "/pilgrimage/gallery", "/pilgrimage/2019", "/pilgrimage/2027/register", "/en/pilgrimage", "/en/pilgrimage/2027"]) {
    assert.deepEqual(pilgrimageCta(p), cta, p);
  }
  for (const p of ["/", "/en", "/calendar", "/events/cacna-2027", "/pilgrimages", "/blog/pilgrimage", "/admin/pilgrimage"]) {
    assert.equal(pilgrimageCta(p), undefined, p);
  }
});

test("with registration closed, the Register buttons stay as they are", () => {
  const e = getEdition(2027);
  e.registrationOpen = false;
  try {
    assert.equal(pilgrimageCta("/pilgrimage"), undefined);
  } finally {
    e.registrationOpen = true;
  }
});

test("years are unique, newest first, and paths are built from them", () => {
  const years = allEditionYears();
  assert.equal(new Set(years).size, years.length);
  assert.deepEqual(years, [...years].sort((a, b) => b - a));
  assert.equal(years.length, PILGRIMAGE_EDITIONS.length);
  assert.equal(editionPath(2027), "/pilgrimage/2027");
  assert.equal(editionPath(2027, "register"), "/pilgrimage/2027/register");
});

test("editionWithFacts: 2027 has every trip fact; a bare past year and unknown years do not", () => {
  assert.equal(editionWithFacts(2027)?.year, 2027);
  assert.equal(editionWithFacts("2027")?.year, 2027);
  assert.equal(editionWithFacts(2026), undefined);
  assert.equal(editionWithFacts(1999), undefined);
});
