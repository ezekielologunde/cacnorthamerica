// Run with: npm test  (node's built-in runner strips the types from navMatch.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { activeGroupId, isCurrentPage, isWithin } from "./navMatch.ts";

// Same shape as lib/nav.ts's sections, trimmed to what matching reads.
const groups = [
  { id: "about", href: "/about", links: [{ href: "/about" }, { href: "/leadership" }, { href: "https://cacworld.org/" }] },
  { id: "ministries", href: "/ministries", links: [{ href: "/youth" }, { href: "/children" }] },
  {
    id: "convention",
    href: "/events/cacna-2027",
    match: (p) => /^\/events\/cacna-\d{4}(\/|$)/.test(p),
    links: [{ href: "/events/cacna-2027/register" }, { href: "/youth#register" }, { href: "/archive" }],
  },
  {
    id: "events-media",
    href: "/calendar",
    match: (p) => p.startsWith("/events/"),
    links: [{ href: "/calendar" }, { href: "/blog" }, { href: "/pilgrimage" }],
  },
];

test("a section is active on its own pages and on pages beneath them", () => {
  assert.equal(activeGroupId("/leadership", groups), "about");
  assert.equal(activeGroupId("/leadership/past", groups), "about");
  assert.equal(activeGroupId("/blog/ancient-altars-interview", groups), "events-media");
  assert.equal(activeGroupId("/events/cacna-2027/register/youth", groups), "convention");
  // The pilgrimage left /events/ (2026-11); its footer link keeps it, and
  // every page beneath /pilgrimage, under Events & Media.
  assert.equal(activeGroupId("/pilgrimage", groups), "events-media");
  assert.equal(activeGroupId("/pilgrimage/stories", groups), "events-media");
  assert.equal(activeGroupId("/pilgrimage/2027/register", groups), "events-media");
});

test("a listed page beats a section that only claims it by pattern", () => {
  assert.equal(activeGroupId("/events/cacna-2027", groups), "convention");
  assert.equal(activeGroupId("/events/cacna-2026/schedule", groups), "convention");
});

test("anchors and external links never claim a page", () => {
  // /youth#register sits under Convention, but /youth is a Ministries page.
  assert.equal(activeGroupId("/youth", groups), "ministries");
  assert.equal(activeGroupId("/", groups), null);
  assert.equal(activeGroupId("/contact", groups), null);
});

test("isWithin needs a whole path segment, not a prefix", () => {
  assert.equal(isWithin("/aboutus", "/about"), false);
  assert.equal(isWithin("/about/", "/about"), true);
  assert.equal(isWithin("/anything", "/"), false);
  assert.equal(isWithin("/", "/"), true);
});

test("isCurrentPage is exact, ignoring a trailing slash", () => {
  assert.equal(isCurrentPage("/giving", "/giving"), true);
  assert.equal(isCurrentPage("/giving/", "/giving"), true);
  assert.equal(isCurrentPage("/giving/cancel", "/giving"), false);
  assert.equal(isCurrentPage("/about", "/about#convention"), false);
  assert.equal(isCurrentPage("/", "https://cacworld.org/"), false);
});
