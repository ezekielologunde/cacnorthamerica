---
project: cacnorthamerica
type: changelog
status: active
last_updated: 2027-01-02
tags: [project/cacnorthamerica]
---

# Changelog

Related: [[Project]] · [[Decisions]] · [[Features]] · [[Payments]] · [[Security]]

## 2027-01-02: Past leaders' stories and a North America Pioneers group
- 18 past leaders and three North America pioneers have a story with its sources. `/leadership/past` shows the opening on each card; `/leadership/[slug]` shows the full text, offices in the order held, and stacks the photo above the story on phones ([[Features]]).
- Removed redirects in `next.config.ts` that ran before the page and hid real profiles; `lib/leaderStory.test.mjs` fails if one comes back. The old addresses of two corrected names forward to the new ones.
- Profiles with a story are in the sitemap, which now refreshes hourly. Profiles without one stay out of search results.
- Deploy the code first, then apply migration 0031 ([[Database]]). Pages can take up to an hour to show a change to a story.

## 2027-01-02: Pay a convention registration by bank deposit
- Both convention forms offer "Bank deposit" next to Zelle and card, with no fee. The next page and the email show the amount, the Chase account, a `DEP-` reference and a request to email a photo of the receipt ([[Architecture]]).
- The check-in page shows "Awaiting bank deposit" with the same Mark registration paid button. Needs migration 0030 before the deploy.

## 2027-01-02: Ask before registering the same person twice
- If someone on a pilgrimage registration is already registered for that edition with the same email address, the form says so before anything is saved and offers "Register anyway" (`lib/repeatRegistration.ts`). If the lookup fails, the registration goes ahead.
- The two convention forms do the same, across both forms, before child care details are saved or a card payment page opens. A card registration counts once it is paid: the Stripe webhook now writes the check-in rows before the staff sheet, so a sheet outage no longer hides a paid person.
- A convention registration that could not be saved leaves no check-in rows behind and uses none of the address's daily confirmation emails.

## 2027-01-01: Convention registration forms recover from failures
- The adult form keeps typed answers in the browser tab (sessionStorage) across a reload, the Back button and a cancelled card payment. Allergy notes, the robot-check token and the honeypot are never stored. A Zelle or free registration clears them when it succeeds; a card payment clears them on its paid confirmation page. "Not you? Clear these answers" removes them at once.
- The Youth & Child form still stores nothing (owner decision, [[Decisions]]).
- Someone back from the card payment page sees a warning right above the button: if they already paid, don't pay again, with our email and phone. After a reload only the adult form can know this, because the Youth & Child form stores nothing.
- Both forms explain a robot check that fails or stalls, a timeout (30 seconds), a lost connection, too many tries and a server problem, with our email and phone. They say when a Zelle or free registration may already have arrived, and that a failed card try charged nothing. Back no longer leaves the button on "Submitting".
- The register page says the form takes Zelle or card, and to contact us first to pay by bank deposit or check. Quick help's Zelle answer now fits both pages.
- Code: `lib/registrationDraft.ts`, `lib/registrationSubmit.ts`, `components/register/registrationSend.tsx`.

## 2027-01-01: Convention registrations are not lost silently
- Free and Zelle registrations now make sure the staff sheet row is written. If neither the sheet nor the check-in list could save one, the visitor is told they are not registered yet and no email goes out.
- 10 tries a minute per connection (was 5), so families on one church wifi are not refused. Each refusal logs its reason, never what was typed.

## 2027-01-01: Pilgrimage registration form recovers from failures
- Typed answers and the sent reference stay in the browser tab (sessionStorage) across a reload. The dietary/medical box, robot-check token and honeypot are never stored, and "Not you? Clear these answers" removes the rest.
- The form explains a robot check that fails or stalls, a timeout, a lost connection and too many tries, with the team's contacts. It warns when a registration may already have arrived.
- 10 tries a minute per connection (was 5); up to 3 confirmation emails a day per address (was 1). Each rejection logs its reason, never what was typed.

## 2027-01-01: Pilgrimage payment wording and Register buttons
- The registration success screen and confirmation email show the group's deposit total. Every pilgrimage page now says one form covers up to 6 travellers and that Zelle is matched by the PIL- reference.
- On `/pilgrimage` pages the header and footer Register buttons go to the open pilgrimage (`pilgrimageCta` in `lib/pilgrimages.ts`); with registration closed they stay on the convention.

## 2026-12-30: Bible studies 41-43
- Added the blog posts for Studies 41 (Balaam's Blessings), 42 (Leadership Transition and Inheritance) and 43 (Offerings for the Festivals), as published on the Salvation Center site. Study 41's closing paragraph was written for the website, not taken from the manual.

## 2026-12-26 -- 21 Days of Prayer & Fasting 2027

- Event, page (`/events/prayer-fasting-2027`), flyer and sitemap line. New optional `daily` field on events: the calendar invite repeats nightly while the listing spans the whole series. Session length of one hour is assumed (the flyer gives only the start).
- New optional `flyer` field on events: shown on the front banner, Upcoming Programs, the calendar card and the announcement strip. A nightly series stays in Upcoming Programs after it starts. The youth site (repo yyam) lists it too.

## 2026-12-24 -- Front page error for visitors with motion turned off

- The banner changed its markup on the first client render when the device asked for reduced motion (React error #418). It now matches the server first, then applies the setting.
- The background video is added only after the page is running, so phones and reduced-motion visitors no longer start loading it.

## 2026-12-24 -- Latest News as picture tiles

- One large story, two beside it and four small tiles below, headlines written over the picture (owner's choice of layout). This replaces the three cards and title list described in the entry below.
- Tile headlines drop the subtitle after a colon or dash unless that would leave under three words (`shortTitle` in `lib/homePage.ts`). A post with no picture shows its category gradient.

## 2026-12-24 -- Front page carousel reordered, mission slide, picture-led news

- Carousel order: Welcome, Annual Convention, mission ("Raising generations of believers...", the wording on `/about`), upcoming programs, latest post, giving.
- Program slides come from `specialEvents`, soonest first, at most three, and drop off when over; the pilgrimage keeps its slide while upcoming. The convention's own calendar entry is left out so it is not shown twice.
- Latest News shows three posts that have a photo or video thumbnail, then the three newest other titles (`lib/homePage.ts`).

## 2026-12-23 -- Convention 2027 landing page with a 3D camp (PR #221)

- `/events/cacna-2027` redesigned in place as the landing page for the convention ads and flyers (`/convention` already redirects there). 2028 and later keep the shared event template; the register and schedule routes are unchanged.
- Order: first screen, registration fees, theme verse, six-day programme, revival nights, trip details, church leadership and flyers, closing call to register. Registration comes first by owner decision.
- New `components/convention/`: `Convention2027.tsx`, `CampHero.tsx`, `camp/scene.ts` and `convention-2027.css` (scoped to `.cv`). Stills in `public/images/convention-2027/`. Details: [[Frontend]].
- New dependency `three` (dev: `@types/three`); see [[Decisions]].
- `feeWindows()` in `lib/conventions.ts` gives the adult fee windows, the current and next one, and whether the at-the-ground price applies. The date changes are pinned in `lib/conventions.test.mjs`.
- 2027 programme wording for Monday and Tuesday brought in line with the flyer.

## 2026-11-29 -- pilgrimage: photo hero, boarding-pass ticket, site-colour restyle

- `/pilgrimage` and `/pilgrimage/2027` restyled in the site's own palette (ink, cream/white, gold, red highlights): dark hero with scrolling photo columns, a big boarding-pass ticket for the dates and deposit (replaces the circular date stamp), a photo strip, a photo mosaic linking to the gallery, and larger mobile-first cards. The hub adds a "since 2019" band and past-edition photo cards.
- New shared pieces in `components/pilgrimage/journey/`: `photos.ts` (photo registry with alt text and captions; sets for hero, strip and mosaic), `PhotoMarquee.tsx` (scrolling photos: pauses on hover and focus, has a Pause button, static scrollable row under `prefers-reduced-motion`), `Ticket`, and `colour.css` (scoped to `.pjc`). Focus rings: ink on light bands, gold on dark, two-tone on the transparent nav.
- Removed `DateStamp.tsx`. Frontend notes: [[Frontend]].

## 2026-11-28 -- pilgrimage: edition routes (/pilgrimage/[year])

- Each year is an edition page fed by `lib/pilgrimages.ts`: `/pilgrimage/2027` (the former main page) and `/pilgrimage/2027/{itinerary,register,travel-tips}`; unknown years 404 (`[year]/layout.tsx`, `dynamicParams = false`). Past years without facts get a short page; a closed year's register page says registration is closed. New `/pilgrimage/past` lists past years.
- 308 redirects: `/events/pilgrimage-2026[/...]` and the flat `/pilgrimage/{itinerary,register,travel-tips}` (with and without `/en`) go to `/pilgrimage/2027/...`.
- `/api/pilgrimage/register` takes a validated `edition` (registry year open for registration; defaults to the featured edition; 400 otherwise), shown in the team notice and Sheet row. Migration 0029 gains `edition integer not null default 2027` (still not applied).
- `PILGRIMAGE_EVENT_ID` exported from `lib/events.ts`; Hero, calendar, nav links, sitemap, emails and form constants read the registry.

## 2026-11-28 -- pilgrimage: Stories and Videos pages

- New page `/pilgrimage/stories`: pull-quote cards for pilgrims' stories from
  `lib/pilgrimageStories.ts` (empty to start; only `approved: true` entries show, newest
  first; add one only with the pilgrim's written yes), an honest empty state, and a
  "Share your story" form (`components/pilgrimage/StoryForm.tsx`: first name, optional
  city/church, year went 2019 to 2027 or Not sure, story 20 to 1200 characters, optional
  email, required consent to publish, honeypot, Turnstile; no photo uploads).
- New route `POST /api/pilgrimage/story`: the serve route's guard order, validator
  `lib/pilgrimageStory.ts` (tests in `lib/pilgrimageStory.test.mjs`), escaped notice email
  to cacnapilgrimage@gmail.com with mailto fallback, sheet row "Pilgrimage Story" in
  after(). No database table, no migration. Client helper `submitPilgrimageStory` in
  `lib/forms.ts`.
- New page `/pilgrimage/videos`: click-to-load youtube-nocookie embeds
  (`components/pilgrimage/PilgrimageVideoEmbed.tsx`, no autoplay, lazy iframe) from
  `lib/pilgrimageVideos.ts` (empty to start; IDs checked against `/^[\w-]{11}$/`, tests in
  `lib/pilgrimageVideos.test.mjs`); the empty state links to the church YouTube channel
  from `SITE.sameAs`.
- Both pages are in the sitemap. They carry their own header with a breadcrumb back to
  `/pilgrimage` until `PilgrimageNav` gains `stories` and `videos` tabs.

## 2026-11-28 -- pilgrimage moves to /pilgrimage

- The Holy Land Pilgrimage section now lives at `/pilgrimage` (`/itinerary`, `/register`,
  `/travel-tips`, `/gallery`). Every `/events/pilgrimage-2026*` URL, with or without `/en`,
  308-redirects in one hop to its new page (next.config.ts); the old WordPress pilgrim-tour
  URLs now point straight at `/pilgrimage`. Links in nav, calendar, the homepage hero slide
  (via lib/events.ts href), the confirmation email, JSON-LD and the sitemap updated. The
  event id `holy-land-pilgrimage-2026` is unchanged.

## 2026-11-29 -- pilgrimage: Previous Pilgrimages photo gallery

- New page `/events/pilgrimage-2026/gallery` ("Previous Pilgrimages", "Photos from the
  Holy Land"): 22 photos from past CACNA pilgrimages (including the 2023 trip) in five
  groups (At the Jordan River, Galilee and the churches, Jerusalem, Across the land,
  Together as a group), with a CTA to the register page and the photo-removal line
  (cacnapilgrimage@gmail.com).
- Photos come from the old pilgrimage site backup, reviewed one by one: flier with
  payment details, stock-looking shots, near-duplicates and text-overlay images left out.
  Saved to `public/images/pilgrimage/past/` with metadata stripped, longest side at most
  1600px, JPEG quality 80 (about 3.7 MB total); camera watermarks cropped off three.
  Captions describe only what the photo or a sign in it shows; no one is named.
- New client component `components/pilgrimage/PhotoLightbox.tsx`: grid of `next/image`
  tiles (fixed 4:3 frames, lazy) and a modal lightbox (Esc closes, arrow keys move,
  Tab stays inside, focus returns to the photo that opened it).
- `PilgrimageNav` gains a Gallery tab; the page is in the sitemap.

## 2026-11-29 -- pilgrimage: online registration, sample itinerary, sub-navigation

- New page `/events/pilgrimage-2026/register`: three steps (fill in the form, Zelle the
  $500 deposit with the reference code in the memo, the team confirms once the Zelle is
  matched), `PilgrimageRegisterForm` (Turnstile, honeypot), the included / not-included
  lists (same wording as the main page), a privacy note and the two leader contacts.
  Passport numbers and dates of birth are not collected online; the team collects
  passport details privately later.
- The form posts to `/api/pilgrimage/register`, which issues a `PIL-XXXXXX` reference,
  emails the team at cacnapilgrimage@gmail.com, and in `after()` writes a Sheet row
  (`Holy Land Pilgrimage Registration` tab), a Supabase row and the registrant
  confirmation. Without Resend the form falls back to mailto. No Stripe.
- Migration `0029_pilgrimage_registrations.sql` is **not applied** anywhere. Until it is,
  the Supabase insert fails and is logged, and the registrant confirmation email is not
  sent (its once-a-day check reads that table); the team email and Sheet row still work.
- New page `/events/pilgrimage-2026/itinerary`: a 9-day **sample** itinerary in Israel only,
  with a banner saying the travel agent confirms the final plan. No per-day dates and no
  flight times; the last two days say timing depends on the final flight schedule.
- `PilgrimageNav` (Overview, Itinerary, Travel Tips, Register) now sits under the hero on
  the register, itinerary and travel-tips pages. Register and itinerary added to the sitemap.
- Still undecided and not stated anywhere: refund policy, installment schedule, single
  supplement, hotel names, exact flight times.

## 2026-11-29

- Zones: corrected the two swapped First in the Americas entries in
  `lib/churches.ts` against cacfirstintheamericas.org. Jamaica (112-17 Francis
  Lewis Blvd) is Mountain of Blessing; Newark is Mountain of Joy at
  1097-1099 South Orange Ave (was "Mountain of Blessings", 169B Clinton Ave).
  Both now link to their branch pages.

## 2026-11-29 -- pilgrimage flyer: real CACNA pilgrim photos replace the stock photos

- The four Wikimedia crowd photos are gone. The flyer now uses the church's own pilgrim
  photos from the old pilgrimage site backup (Dead Sea, Jordan River baptism robes, tour
  bus, evening baptism group), and the pilgrimage page has a three-photo gallery strip
  under the flyer. Credit line: "Photos from past CACNA pilgrimages". Sources per file in
  `public/images/pilgrimage/CREDITS.md`. The church should confirm consent to show these
  members' faces publicly.
- Agbeja's initials corrected to T.A.O. on the pilgrimage and business-group pages.
## 2026-11-29 -- pilgrimage flyer: ministers up front, crowd photos instead of empty landscapes

- Flyer v3: the four ministers are now the main faces (larger portraits, directly under the
  title); four supporting crowd photos of pilgrims replace the empty-scene landscapes
  (Yardenit baptism site, Qasr el Yahud, Via Dolorosa procession, Western Wall at night).
  Wide shots of people from behind or small in frame; licences and sources in
  `public/images/pilgrimage/CREDITS.md`; page alt text and credit line updated.
- Fixed Ilufoye's portrait: the earlier one was a different man. It now comes from
  `leaders/hezekiah-ilufoye-2026.jpg`, which matches the old flyer.
- L/Evang. Bola Mustapha's photo is a crop from the old 2026 flyer (no church-published photo
  found). Replace `ministers/mustapha.jpg` with a better one when available.
## 2026-11-29 -- pilgrimage flyer: ministers' portraits added

- The 2027 flyer now carries the four ministers from the old 2026 flyer, as circular
  portraits with captions: Led by Pastor Dr. H.O. Ilufoye and L/Evang. Bola Mustapha,
  Directed by Pastor S.O. Oladele and Pastor Dr. T.A.O. Agbeja. Portraits are the
  church's own site photos (see `public/images/pilgrimage/CREDITS.md`).
- L/Evang. Bola Mustapha has no photo in the repo, so her slot is a BM monogram until
  `public/images/pilgrimage/ministers/mustapha.jpg` is supplied and the flyer re-rendered.
- The optional inclusions line was dropped from the flyer to make room; the page still lists
  the inclusions. Portrait and square PNG/JPG regenerated; page alt text updated.

## 2026-11-29 -- pilgrimage: new 2027 flyer replaces the old Nov 2026 / Egypt flyer

- `/events/pilgrimage-2026` now shows a redesigned flyer
  (`public/images/pilgrimage-2027-flyer-portrait.jpg`, 1080x1350): May 24 - June 1,
  2027, departing JFK, $3,859 per person, $500 deposit due now, leaders, contacts,
  no bank details and no Egypt. A 1080x1080 square version and PNG masters sit
  beside it in `public/images/` for WhatsApp and social posts. The Event JSON-LD
  `image` and the alt text point at the new flyer. The old
  `pilgrimage-2026-flyer.jpg` is deleted.
- Photos are free-licensed Holy Land site photos (no people), not pilgrim photos:
  two CC0 and two CC BY from Wikimedia Commons. Sources, authors and licences are in
  `public/images/pilgrimage/CREDITS.md`, with a credit line under the flyer on the page.
  The owner has no photos from past pilgrimages; real ones can replace these later.
- Flyer source is `scripts/flyer/pilgrimage-2027.html`, rendered by
  `scripts/flyer/render.ps1` (headless Chrome). To swap a photo, replace the file in
  `public/images/pilgrimage/` (or change the matching `<img src>`), re-render, and
  re-export the JPG/PNG.

## 2026-11-28 -- blog: Bible Study Manual Studies 38 and 39

- Added Bible Study 38 "Aaron's Staff Blossoms" (Numbers 17) and Study 39 "The Red Heifer
  and Purification Laws" (Numbers 18–19) as Reflection posts in `lib/blog.ts`, same shape
  as Studies 31–37: an opening KJV verse the study cites (Numbers 17:8; Hebrews 9:14),
  plain-language prose, the study's own reflection questions and prayer points. Dated
  November 28, 2026 (publish date); no images; byline falls back to "CACNA".

## 2026-11-28 -- pilgrimage travel tips and FAQ page

- New page `/events/pilgrimage-2026/travel-tips`: a 7-question FAQ (with FAQPage structured data)
  and 11 travel-tip cards (passport and entry, luggage, weather and dress, meals, tipping,
  flights, health, phones and power, safety, itinerary changes). Adapted from the old
  cacnapilgrimage.org Travel Tips page, updated to the 2027 facts: Israel only, $10/day tips,
  $184 travel insurance, Israel entry authorization about 60 days before departure.
  Added to the sitemap. Not yet linked from the main pilgrimage page (pending the flyer PR).
- Cancellation and refund terms are not published; the FAQ tells people to ask the team.

## 2026-11-28 -- pilgrimage page: Israel-only content and the travel agent's inclusions

- `/events/pilgrimage-2026`: removed the Egypt highlight (Burning Bush, Mount Horeb),
  the St. Catherine night, the Egypt lunch, PCR tests and the $90 Egypt visa fee;
  the route is now described as Israel only (the Aviatours quote is Israel-only).
- Included / not-included lists now follow the Aviatours quote: JFK flights, airport
  transfers, 4-star hotels, breakfast and dinner, guided tours with a private coach,
  entrance fees, luggage handling. Not included: personal expenses, beverages, lunches,
  airline seat selection, $10/day tips, $184 travel insurance, Israel entry
  authorization (about $7-$20, 60 days before departure).
- Event location in structured data is now "Israel (departing JFK)".
- Still outdated: the old flyer image, which shows 2026 dates and $4,549.

## 2026-11-28 -- pilgrimage rescheduled: May 24 – June 1, 2027, $3,859

- Replaced the "postponed / price to be confirmed" placeholders on
  `/events/pilgrimage-2026`, `lib/events.ts`, the homepage hero slide and the
  calendar's Offer data with the confirmed details: May 24 – June 1, 2027,
  $3,859 per person from JFK, $500 deposit due now.
- Restored the Zelle and bank wire/transfer block on the page; dropped the old
  $2,000 second payment (Oct 31, no longer applies). Event JSON-LD now has
  start/end dates, status `EventRescheduled` and an Offer. See [[Payments]].
- Not changed: the page still describes Israel and Egypt and the old
  inclusions; the travel agent's quote is Israel-only.

## 2026-11-28

- Zones page: optional `website` on `MemberChurch` (lib/churches.ts) and a
  "Visit website" link (new tab, `rel="noopener noreferrer"`) on zone cards
  and "Find a Church Near You" results. 24 churches linked, each URL opened
  and matched to the church; unverified ones left blank. `lib/churches.test.mjs`
  guards https-only and no social-media hosts.

## 2026-11-12 -- more Owoseni messages with embedded Spotify players

- Five more posts from Pastor R.T. Owoseni's Sunday messages (The Unchanging
  God, Confronting Your Giants, Attracting Great Mercy, Obtaining God's
  Promises by Faith, Growing in Faith), same pattern as "Dealing with Anger".
- New `BlogPost.spotify` field: renders Spotify's embedded player above the
  text (only open.spotify.com episode URLs). CSP `frame-src` now allows
  https://open.spotify.com.

## 2026-11-12 -- one Ilorin message as a full blog story

- New post "Dealing with Anger" (`dealing-with-anger-pastor-owoseni`): one of
  Pastor R.T. Owoseni's Sunday messages (CAC Salvation Centre, Ilorin), written
  from the message's own notes, bylined to him, linking to the episode on
  Spotify, his Spotify show, and the full message on the Ilorin site (the
  canonical home of the text). He authorized the feature.
- Removed the "Messages from Ilorin" sidebar card and `lib/ilorinMessages.ts`.
- Blog bodies now render `[text](https://...)` links (https only, new tab).

## 2026-11-11 -- slimmer header nav + Messages from Ilorin

- Header: Who We Are, Ministries, Convention, Events & Media, Store, Contact,
  plus the Give pill and the convention CTA. Events & Media = Calendar & Events,
  Golden Jubilee, Watch Online, Blog & News, Gallery. Watchwords, Holy Land
  Pilgrimage, Ministers Retreat, Hope For All Summit, Serve and Forms are no
  longer header items (footer / own pages only). `NavGroup.footerOnly` added
  (Get Involved is footer-only); `upcomingEventLinks` removed.
- Pastor R.T. Owoseni's Ilorin messages are featured as a normal blog story
  (see 2026-11-12 below), not as a sidebar card.

## 2026-11-11 -- Google Consent Mode v2 for Analytics and ads (PR 163)

- `gtagInitScript()` now sets consent defaults before any `config` call: all four Google storage signals denied for the EEA, UK and Switzerland, granted elsewhere; `wait_for_update: 500`.
- On `/blog`, Google's AdSense consent message (once published in the AdSense console) upgrades consent; other pages in those regions stay cookieless. The console step is still open: [[Tasks]]. Details: [[Security]].
- Six checks added to `scripts/check-adsense.mjs`.

## 2026-11-08 -- round 2: children's care details, shared nav, content refresh (PR 160)

- **Children's care details:** Youth & Child registration now collects allergies, medical notes, medications, dietary/special needs, photo consent, emergency contact, pickups and guardian consent for each child 12 or under (`lib/childCare.ts`, `components/register/ChildCareFields.tsx`). Stored in new `cacna.child_care_details` (migration 0026; RLS forced, no policies, service role only), saved by `app/api/register/route.ts` before anything else and deleted if a later step fails; refuses with 503 if it cannot save. Admin allergy flag on `/admin/check-in` and a printable `/admin/check-in/children` sheet. **Apply 0026 before deploying.** See [[Database]], [[Security]], [[Backend]].
- **Content freshness:** `lib/contentRevalidation.ts` revalidates by route-file pattern (the old `revalidatePath("/blog")` never matched under next-intl); daily cron `GET /api/cron/refresh-content` (`0 9 * * *`, bearer `CRON_SECRET`, constant-time check in `lib/cronAuth.ts`). See [[Architecture]].
- **Home:** Latest News, hero and Upcoming Programs now include posts/events published in the admin (`lib/blogPosts.ts`, `lib/dbEvents.ts`, `lib/blogMerge.ts`).
- **Navigation:** header and footer render one list, `lib/nav.ts`, with current-page highlighting (`lib/navMatch.ts`). See [[Frontend]].
- **Yoruba-friendly touches:** `lib/yoruba.ts` inline phrases. See [[Decisions]].
- Open owner items in [[Tasks]].

## 2026-11-08 -- video blog posts, Pastor Agbeja interview (PR 156)

- Blog posts can now carry an optional `video` (YouTube id, title, channel, channel link), shown click-to-play above the text with a credit line. Rendered by `VideoFacade` in `app/(site)/[locale]/blog/[slug]/page.tsx`. The field exists only in `lib/blog.ts`; posts created in the admin console cannot set it.
- Added the Ancient Alters #0001 interview with Regional Superintendent Pastor Dr. T.A.O. Agbeja as a Featured story (`lib/featuredStories.ts`) and as the blog post `pastor-agbeja-ancient-alters-interview`. The write-up uses only the video's published description.

## 2026-11-07 -- secrets kept out of analytics, one AdSense ID (PR 155)

- Mergestorm review of #73: a padded AdSense ID gave `ads.txt` a valid line but a bad script URL, and only `/register/confirmation` was stripped from GA `page_location`. Both fixed.
- `adsenseClientId()` is now the single normalizer (`ads.txt`, `AdSenseScript`, `BlogAd`, `GoogleTags`, `google-adsense-account` meta). `BlogAd` no longer loads `adsbygoogle.js` itself.
- Query stripped from GA `page_location` and from Vercel Analytics / Speed Insights URLs on the three confirmation pages and `/giving/cancel` (and `/admin` for Vercel); confirmation pages send `no-referrer`. Google tags moved out of the root layout so `/admin` never loads them. Details and the GA4 setting to change: [[Security]].
- `scripts/check-adsense.mjs` now runs in `npm test`.

## 2026-11-06 -- registration contact fields and Quick help

- Adult form: one required **DCC / Zone / Church** field (people who do not know their zone enter their church). Youth form: DCC / Zone is optional (church name is already required).
- **Phone is required** on both forms (client and server, at least 7 digits).
- New **Quick help** panel (`components/register/QuickHelp.tsx`) on both registration pages: how to register, unknown DCC/zone, confirmation email, Zelle and card help, contact links. Support wording only; no refund text.

## 2026-11-06 -- optional gift on convention registration
- Card payments on both registration forms can add an optional gift ($1 to $5,000). It is its own Stripe line item, recorded in the session summary (`gift`), logged as a separate `Giving` row and receipted with the giving email. The registration row's Total and Amount Charged exclude it. The processing fee is still sized on the registration only, so the church absorbs Stripe's percentage on the gift. Zelle and free registrations are not offered it. See `lib/registrationGift.ts`.

## 2026-09-10 to 2026-11-05 -- summary from `git log origin/master --first-parent`

PR titles are the source; details in the linked notes.

- 2026-09-16 #36 Yoruba locale removed; single-locale English, plain URLs
- 2026-11-06 AdSense limited to blog pages only (`/blog`, `/blog/*`).
- 2026-11-05 #73 AdSense readiness: env-gated site-wide script, `/ads.txt`,
  robots/sitemap updates, breadcrumb JSON-LD on blog posts, owner checklist in
  `docs/adsense-readiness.md`
- 2026-11-01 #38 canonical host `cacnorthamerica.com`; #44/#46 form spam
  guards and contact honeypot; #45 purpose email addresses
- 2026-11-02 #71 disclosed processing-fee line on every Stripe Checkout; #80
  Youth & Child registration; #82 per-person check-in codes, QR dropped; #83
  staff check-in page + `checkin_people` (0015); #84 Zelle registration +
  mark-paid (0016); #85 logo in designed emails
- 2026-11-03 #95 optional ACH gifts; #97 Zelle giving records the pledge
  before emailing; #99 canonical host `cacna.org`; #102 contact/mail-from
  on `@cacna.org`; #103/#105/#106 Stripe embedded checkout, hosted default;
  #107 admin password reset; #109/#111/#112/#115 Cloudflare Turnstile; #113
  Apps Script `doGet` for the admin Operations page; #114 large-gift confirm
- 2026-11-04 #121-#123 AdSense (blog-only, off until env set) and CSP;
  #116/#119 "26 Zones & DCCs"; #117/#118 flash drive (sold out); #125-#128
  giving redesign; #129-#133 recurring gifts behind `GIVING_RECURRING_ENABLED`
  (0018); #135 `/youth`, `/yyam` -> `yyam.cacna.org`
- 2026-11-05 #136 `/serve` page and volunteer form (0019)
- 2026-11-05 docs: added [[Database]], [[Backend]], [[Frontend]],
  [[Security]], [[Payments]], [[Bugs]]; i18n and canonical-host notes marked
  superseded

## 2026-09-07 — Canonical host restored to cacna.cacsalvationcenter.org

`cacna.cacsalvationcenter.org` is now attached to the `cacnorthamerica` Vercel project and serving the site, so the `SITE_URL` default in `lib/site.ts` goes back to it (PR #31 had reverted it to `cacnorthamerica.vercel.app` while the subdomain was not wired up). Until this ships, every page's canonical, hreflang alternates and the sitemap declare the vercel.app host, so Google indexes vercel.app and treats the subdomain as a duplicate; Search Console on the sibling site cannot see the subdomain at all (only a `www.cacsalvationcenter.org` URL-prefix property is verified there). Added a permanent host-based redirect in `next.config.ts` from `cacnorthamerica.vercel.app` to the subdomain for every non-API path, and `.env.example` now shows the expected `NEXT_PUBLIC_SITE_URL`. The Vercel env var and the Supabase redirect allow-list still have to be updated by hand: see [[Tasks]].

## 2026-09-07 — Dead cacnaconvention.org link removed from the 2026 convention data

Found while cross-checking dead links on the sibling church site: `cacnaconvention.org` (the vendor page used for 2026 registration payments — a different domain from `cacna-convention.vercel.app`) returns "403 Access forbidden!" to a normal browser, not just bots. `lib/conventions.ts`'s 2026 entry no longer has a `registrationUrl` — matches the 2020/2024 archived entries, which also have none, since the convention is over and there's nothing to register for. `app/(site)/[locale]/events/cacna-2026/page.tsx`'s `CACNA_REG` is now `cy2026.registrationUrl` (no longer non-null-asserted): the JSON-LD `Offer` is omitted entirely when it's undefined instead of citing a dead URL, and the two CTA buttons (already correctly hidden once the event is past) are now also guarded on `CACNA_REG` being set, not just on `!isPast`. The parallel dead link on the sibling site (`cacnaconvention.org` hardcoded in its own blog CTA and its own `/events/cacna-2026` page) is fixed there directly.

## 2026-09-05 — Homepage hero video background + Ministries nav mega-menu

Implemented the approved design (see `docs/superpowers/specs/2026-09-05-homepage-hero-nav-redesign-design.md`). The Welcome and Convention hero slides now use a `video` background (poster-fallback, since no real video file has been supplied yet -- `public/videos/welcome-hero.mp4` and `public/videos/convention-hero.mp4` are placeholders for the site owner to fill in); the other 4 slides are unchanged. Removed the floating ambient background words (GRACE/FAITH/HOPE/LOVE/FAMILY) since the video already supplies motion. Added a "Ministries" mega-menu to the primary nav (2-column grid, text-only) linking all 6 sub-ministry pages plus `/children`, so content added during the Convention merge is finally discoverable from the nav bar instead of only `/ministries` or the footer; removed the now-redundant `/ministries` link from the "Who We Are" dropdown.

## 2026-09-05 — Phase H: final data-completeness audit, two real gaps fixed

Ran a full audit of every remaining Convention data source before deciding
the fate of the Convention repo/Vercel project. Found two real gaps: the
6 sub-ministry pages were missing the 3-photo strips Convention's own
versions show (fixed via a new `PhotoStrip` component + `lib/
mainGalleryPhotos.ts`, reusing photos already self-hosted for `/gallery`
-- no new assets needed), and the register page had no full fee ladder
(fixed -- a new "Registration Fees" section shows every price tier per
category with a "Current Rate" badge, sourced from data already in
`lib/conventions.ts`). Everything else re-checked in this pass (gallery
photos, sub-ministry content, contacts, statement of faith, store,
registration guidelines) was already correctly in place.

## 2026-09-05 — Drafted Yoruba for all sub-ministry pages, Youth, and Give (site owner reviewing)

Third translation pass, same day. Unlike the first two (which only carried
over Convention's own already-reviewed Yoruba), this one drafts genuinely
new Yoruba text -- the site owner is a Yoruba speaker and asked to proceed
on that basis, reviewing the draft directly rather than leaving it as
placeholder indefinitely. Covers: all 5 `SubConferencePage`-based pages
(cacma, christian-education, good-women, ministers-wives, business-group),
the Youth page's full bespoke copy, and `/give`'s three campaign cards.
The Give work required a real structural change -- `lib/giving.ts`'s
`GivingCampaign` type now carries an optional `translations.yo` field and
a `localizeCampaign()` helper, since that data feeds three different
components (`/giving`, the blog's `GivingAdWidget`, and the homepage
`Hero` carousel). Every drafted string is flagged with `_translationStatus`
in `messages/yo.json` pending the owner's review. Direct quotes, schedule
content, and business listings still deliberately stay English -- same
reasoning as the first two passes.

## 2026-09-05 — More real Yoruba: store, online, about, give, sub-ministry chrome

Second translation pass, same day. The entire Store cart/checkout flow
(`StoreCatalog.tsx`) is now genuinely bilingual -- add/remove/checkout
labels, cart headings, category names, and error text all matched
Convention's `Store` namespace almost verbatim. Also wired up: one CTA on
`/online`, `/about`'s "Biblically Based"/"Kingdom Focused" sub-headings,
`/give`'s hero eyebrow, and `SubConferencePage`'s shared "Executive
Committee" default heading (now an async component so it can call
`getTranslations`). Deliberately left the sub-ministry pages' bespoke
intro/theme copy and `/give`'s campaign body text (in `lib/giving.ts`,
not page-level JSX) untranslated -- neither has a safe 1:1 match without
either rewriting real content or restructuring the data model.

## 2026-09-05 — Real Yoruba translations: register, contact, plan-your-visit, sitemap, children

Discovered Convention's `messages/yo.json` already has real, reviewed
Yoruba matching most of what was just merged into CACNA (since that UI was
itself ported from Convention's own design). Wired up genuine `next-intl`
translations for the register form and page headings, the Contact page's
Convention Committee labels, `/plan-your-visit`'s headings and category
labels, `/sitemap`'s title, and `/children`'s coordinator/morning/afternoon
labels -- verified live on `/yo/...`. Following Convention's own pattern,
only UI chrome is translated; substantive content (guidelines, schedules,
business listings) stays English on both locales, same as it does on
Convention itself.

## 2026-09-05 — Remaining Convention data: store catalog, registration info

Final data-audit pass of the Convention merge. Checked every remaining
`lib/content/*` file in Convention against CACNA: `statement-of-faith.ts`,
`welcome.ts`, `leadership.ts`, `archive.ts`, and `anniversary.ts` were all
already fully covered (verified, no changes). Two real gaps found and
ported: a real 12-product Christian Education catalog (Sunday School
lessons, Bible study manuals, with real prices and photos) that was sitting
completely unused -- added as a new `christian_education` store category
with real product photos in `public/photos/store/` and a thumbnail added
to `StoreCatalog`; and registration guidelines + payment options copy,
added to `/events/[slug]/register` via a new `lib/registrationInfo.ts`.
The 30-member Convention Committee roster stays off the public site,
matching Convention's own restraint.

## 2026-09-05 — Content merge Phases C-F: overlapping pages, sub-ministry schedules, net-new pages, branding cleanup

Third phase of merging the Convention site into CACNA (see [[Decisions]]),
stacked on Phase B's branch. `/contact` gained a 3-person "Convention
Committee" block; `/about` gained an "About the Convention" section plus
CACNA's actual 1976 founding (Rev. Goke Oyedeji, Brooklyn NY) which wasn't
on the page before; `/online` gained a convention-week-only YouTube
playlist embed (separate from the existing single-video live-check).
`/giving` and `/blog` needed no changes after verification. All 6
sub-ministry pages (cacma, youth, christian-education, good-women,
ministers-wives, business-group) gained their real 2026 day-by-day
schedule, transcribed from Convention's per-ministry program files;
`SubConferencePage` gained an optional `schedule` prop for this. Added
`/children` (new) and linked it from `/ministries`. Added `/plan-your-visit`
(travel/hotels/weather/packing/nearby essentials/rules) and a
human-readable `/sitemap`, both linked from the footer. Fixed `lib/site.ts`'s
`ROUTES` list (was missing every sub-ministry page) and two stale external
links to the standalone Convention site on the 2026/2027 event pages.
Verified via `npm run build` + `tsc --noEmit` + a manual browser walk of
every new/changed page.

## 2026-09-05 — Convention data reconciliation, staff-passcode gate, check-in QR

Second phase of merging the Convention site into CACNA (see [[Decisions]]),
stacked on the i18n branch below. `lib/conventions.ts` gained 2027's real
pricing tiers and 2026's schedule sessions gained the `audience` field,
both ported from Convention's `lib/content/convention.ts` after a
field-by-field diff; also recorded that the 2020 convention was virtual
(COVID) via a new optional `venue` override, surfaced on the archive page.
The register flow (`RegisterForm`, `/api/register`) gained a third
"Complimentary" tab gated by a server-checked `STAFF_PASSCODE`, and the
confirmation page now renders a check-in QR code once payment (or a free/
comp registration) is confirmed -- both via a new `lib/checkoutSummary.ts`
carrying registration details through the URL and Stripe metadata, the same
pattern Convention's own Supabase-removal rewrite used. Verified end-to-end
against the local dev server: Complimentary tab renders, wrong passcode
403s, correct passcode logs to Sheets and renders a real QR on confirmation.

## 2026-09-05 — Bilingual (en/yo) routing foundation

First phase of merging the Convention site into CACNA (see [[Decisions]]).
Added next-intl, moved every public route under `app/(site)/[locale]/`,
made Nav/Footer genuinely locale-aware (including fixing a stale
`FooterExperience` link that pointed external to the standalone Convention
site's registration page -- it now points at whatever this site's own
current-year convention register/save-the-date route is). `npm run build`
prerenders ~140 pages at both `/en/...` and `/yo/...`; `/admin/**` and
`/api/**` are unaffected. Individual page content isn't translated yet
beyond Nav/Footer -- see [[Tasks]].

Condensed from `git log --oneline`. The project's history is almost
entirely a single long stream of content/copy/UX passes on top of a schema
and admin console that arrived complete via the fork — key milestones below.

## Foundation (schema + port)

- Initial schema: `profiles`, `events`, `departments`,
  `sermons_livestreams`, `announcements`, `churches`, `media`,
  `site_content`, `site_settings` (0001)
- Leadership, zones, and event-registration schema added (0002)
- Full schema replacement to port the cac-salvation-center app structure:
  `admin_profiles`, `blog_posts`, `contact_submissions`, `gallery_images`,
  `newsletter_subscribers`, `products`, `orders`, `prayer_requests`,
  `testimonies` (0003)
- CAC World News table added (0004)

## Leadership & content build-out

- Real photos added progressively for zone/DCC superintendents, past
  Secretaries/Treasurers, and CACNA leaders (commits `618404d` through
  `fedbae7`, `c402ce1`, `a7c0559`)
- Real ministry histories added for CACMA, Music, Evangelical, Christian
  Education departments
- Ministries page redesigned into one interactive directory (`f068943`)

## Homepage iteration (heaviest churn area)

Many redesigns/reversions of the homepage hero — carousel vs. slideshow vs.
static welcome, Instagram block added then removed, multiple "consolidate
sections" and "revert" pairs (e.g. `a2a2430` → `a1359e0` revert), settling on
a "news/events/ads carousel — the college site pattern" (`e055b72`) with a
later redesign adding shared gradient tokens, real video Watch section, and
photo marquee (`6fb8cd8`).

## Feature drops / scope narrowing

- `testimonies` and `prayer_requests` tables dropped (0008)
- Convention registration schema added then dropped again once the decision
  was made to cross-link the dedicated Convention site instead (0007, then
  0009, `1522461`)

## Zone Directory / church finder

- Iteratively built the "Find a Church Near You" geolocation search over
  multiple passes adding real member-church addresses zone by zone
  (`6e11483`, `f221475`, `767234a`, `ebbcbc5`, `908c915`), plus an honest
  coverage-gap message (`2c805e2`)

## Accessibility & correctness passes

- 6 WCAG 2.1 AA issues fixed in an audit pass (`46160b2`)
- Canonical domain fixed across sitemap/llms.txt/SITE_URL (`e352201`,
  `7e0daf1`)

## Recent (latest commits)

- Enriched Christian Education content from the 2026 CED convention
  booklet; added 3 real churches (`08c785a`)
- Cross-linked CACNA with the dedicated Convention site (`1522461`)
- Brought Convention handoff content onto CACNA: Statement of Faith,
  gallery, department pages (`dbf0f68`)
- Added a dedicated Youth & Young Adult page (`9ca08d1`)
- Added the CACNA Singles Ministry Virtual Game Night (Sat Oct 31, 2026, 6:00 PM ET, Zoom, link TBA) to `specialEvents` in `lib/events.ts`; text-only, no detail page or flyer yet; end time 8:00 PM is an assumption
- Added Operation Impact Brazil: Preparing the Ground (Nov 8-10, 2026, 8:00 PM ET, Zoom prayer meeting, CAC North America Empowerment Department) to `specialEvents` in `lib/events.ts`; text-only; end time 9:00 PM on Nov 10 is an assumption; Zoom ID and passcode copied from the flier
- Added Bible Study 31 "Offerings from the Tribal Leaders" (Numbers 7), Study 33 "Consequences of Complaints" (Numbers 10–11) and Study 34 "Miriam's Rebellion" (Numbers 12) as Reflection posts in `lib/blog.ts`
- Added Bible Study 35 "The Twelve Spies" (Numbers 13), Study 36 "Israel's Fear and Rebellion" (Numbers 14) and Study 37 "Offerings' Ordinance in Canaan and Korah's Rebellion" (Numbers 15–16) as Reflection posts in `lib/blog.ts`
- Added the Business Group Fellowship Quarterly Summit "Investment: Triple Net" (Mon Oct 26, 2026, 8:30 PM ET, Zoom) to `specialEvents`; already past, so it lists under Past events on /calendar; Zoom meeting ID/passcode deliberately not published; end time 10:00 PM is an assumption
- Added a Golden Jubilee look-back page (`/golden-jubilee`) for the 50th anniversary celebrated Oct 10, 2026 at CAC Village; facts only from the printed programme (no photos, adverts or giving details); listed in the sitemap and search, linked from /history and /about
- Updated `cacna.leaders` from the Golden Jubilee brochure p12 (migration 0020, applied to the live project 2026-11-05 at the owner's instruction): replaced the superintendents of Bethel DCC (Olowomeye), Western DCC (Adeleke), South Florida DCC (Olukitibi) and Philadelphia Zone (Ademoye) with their old photos and bios cleared; added zones Staten Island, Ontario and Winnipeg; added Agbeja's Chancellor (Bible Institute) role; appended regional roles to seven superintendents; spellings Aroniyi and Zaccheaus. `zone_name` values were not renamed (the brochure says "Vineyard of Comfort" where the table says "Agbala Itura"; lib/churches.ts matches names exactly, so that rename needs a coordinated code change)
- Added a Forms directory: public `/forms` page and admin `/admin/forms` overview (admin sidebar link, sitemap entry), both driven by `lib/siteForms.ts`; admin counts read `contact_submissions`, `newsletter_subscribers`, `serve_signups`, `checkin_people` (current convention year) and `giving_invoices`; admin page not yet checked while signed in
- Added the admin social cross-post tool (`/admin/social`, `lib/social/*`, migrations 0027/0028 not applied; PR #161); CSP `media-src 'self' blob:` for the video preview
