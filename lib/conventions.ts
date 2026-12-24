/** The Annual Convention is always held at the same village — this never
 *  changes year to year. */
export const CONVENTION_VENUE = "CAC Village, 14051 Stahley Rd, Blue Ridge Summit, PA 17214";
export const CONVENTION_VENUE_SHORT = "CAC Village, Blue Ridge Summit, PA";

export type RegistrantCategory = "adult" | "young_adult" | "child";

export interface PricingTier {
  category: RegistrantCategory;
  priceCents: number;
  /** ISO date — inclusive start of this tier's window. */
  startsOn: string;
  /** ISO date — inclusive end of this tier's window. */
  endsOn: string;
}

export interface ConventionYear {
  year: number;
  /** ISO date, e.g. "2026-07-13" (always a Monday). */
  startIso: string;
  /** ISO date, e.g. "2026-07-18" (always a Saturday). */
  endIso: string;
  /** Only known/confirmed for the current convention — future years don't have one yet. */
  theme?: string;
  /** Overrides CONVENTION_VENUE for a year that didn't meet at the usual
   *  site — e.g. 2020's virtual, COVID-era convention. Every other year
   *  meets at CAC Village and leaves this unset. */
  venue?: string;
  /** Only set once a real registration link exists for that year. An
   *  internal path (e.g. "/events/cacna-2027/register") renders as a normal
   *  same-site link (see hasExternalRegistrationUrl); an absolute URL opens
   *  in a new tab. */
  registrationUrl?: string;
  /** Registration fees by category and date window. Undefined/empty means
   *  registration for this year isn't open yet — pricing hasn't been set. */
  pricingTiers?: PricingTier[];
  /** Detail page for this year. */
  href: string;
  /** Theme scripture shown beside the theme. */
  scripture?: { reference: string; text?: string };
  /** The official flyers (web address already points at cacna.org). */
  flyers?: { programme: string; leaders: string; alt: { programme: string; leaders: string } };
  /** The real printed day-by-day programme, Monday to Saturday in order. When
   *  set it replaces the generic recurring pattern in sessionsFor(). */
  programme?: { label: string; desc: string }[];
  /** Church leadership featured on the flyer. Flyers push the officials as
   *  the main picture; that does not mean each of them ministers. */
  leaders?: { name: string; title: string; photo: string }[];
  /** Convention officers to call for information. */
  officers?: { name: string; role: string; phone: string }[];
  /** Short notes printed on the flyer (free food, hotels, nightly revival). */
  highlights?: string[];
  /** Original flier shown on the archive page once the year is past. */
  archiveFlier?: { src: string; alt: string; width: number; height: number };
  /** A few photos for the archive card. The note says what is actually known
   *  about when they were taken. */
  photos?: { note: string; items: { src: string; alt: string; width: number; height: number }[] };
  /** Original printed programme, linked from the archive page. */
  programmeDocument?: { href: string; label: string };
  /** Fees as published, for years whose date windows aren't all recorded
   *  (so they can't be expressed as pricingTiers without inventing dates). */
  feeNote?: string;
}

/** Every confirmed convention date, current and future. Add a new year here
 *  as soon as it's announced — everything downstream (nav CTA, events page,
 *  announcement bar) picks it up automatically. */
export const conventionYears: ConventionYear[] = [
  // 2017-2025 have no dedicated /events/cacna-YYYY detail page (excluded
  // from the [slug] "Save the Date" template via its FUTURE_YEARS filter,
  // since that copy is written for upcoming years, not archived ones) --
  // href points at the archive listing instead. None of them has pricingTiers.
  // 2017, 2018 and 2023 were recovered from the old cacnaconvention.org.
  {
    year: 2017, startIso: "2017-07-10", endIso: "2017-07-15",
    theme: "God of Wonders",
    // From the old site's 2017 registration page (Wayback capture 2017-07-30).
    feeNote: "Registration: ages 31 and older $100; ages 21–30 $50; 20 and under free. Late registration (June 1 – July 9) $150; at the convention ground $200.",
    archiveFlier: {
      src: "/photos/archive/cacna-2017-convention-flier.jpg", width: 1350, height: 900,
      alt: "Flier for the CACNA 2017 National Convention, God of Wonders, July 10 to 15, 2017 at CAC Village, with the daily programme",
    },
    href: "/archive",
  },
  {
    year: 2018, startIso: "2018-07-09", endIso: "2018-07-14",
    theme: "Love in Action",
    // From the old site's uploads. The file names date them to 23 July 2018,
    // nine days after the convention closed; they carry no captions.
    photos: { note: "Photos shared on July 23, 2018, after the convention.", items: [
      { src: "/photos/archive/2018/convention-2018-01.jpg", alt: "A packed hall standing in worship, with ministers in the front row and women in white standing beside the keyboard", width: 1400, height: 1050 },
      { src: "/photos/archive/2018/convention-2018-02.jpg", alt: "The congregation worshipping with raised hands", width: 1400, height: 1050 },
      { src: "/photos/archive/2018/convention-2018-03.jpg", alt: "Worshippers with raised hands beside the pulpit", width: 1400, height: 1050 },
      { src: "/photos/archive/2018/convention-2018-04.jpg", alt: "The congregation praying with hands on their heads", width: 1400, height: 1050 },
      { src: "/photos/archive/2018/convention-2018-05.jpg", alt: "Ministers at the front leading a full hall in worship", width: 1400, height: 1050 },
      { src: "/photos/archive/2018/convention-2018-06.jpg", alt: "A wide view of the hall during prayer, seen from behind the platform", width: 1400, height: 1050 },
      { src: "/photos/archive/2018/convention-2018-07.jpg", alt: "A choir in pink and black singing beside the keyboard", width: 1400, height: 1050 },
      { src: "/photos/archive/2018/convention-2018-08.jpg", alt: "Members of the congregation dancing in the aisle beside the rows of seats", width: 1400, height: 1050 },
    ] },
    archiveFlier: {
      src: "/photos/archive/cacna-2018-convention-flier.jpg", width: 1200, height: 758,
      alt: "Flier for the CACNA 2018 National Convention, Love in Action, July 9 to 14, 2018, with the daily programme",
    },
    href: "/archive",
  },
  {
    year: 2019, startIso: "2019-07-15", endIso: "2019-07-20",
    theme: "That the Scripture Might Be Fulfilled",
    href: "/archive",
  },
  {
    year: 2020, startIso: "2020-07-15", endIso: "2020-07-17",
    theme: "God in the Administration of Man",
    // Held via Zoom due to the COVID-19 pandemic -- the one year that
    // wasn't at CAC Village (confirmed against Convention's own
    // lib/content/convention.ts during the Phase B data reconciliation).
    venue: "Virtual (Zoom Video Conference) — held online due to the COVID-19 pandemic",
    href: "/archive",
  },
  {
    year: 2022, startIso: "2022-07-11", endIso: "2022-07-16",
    // From the printed 2022 convention booklet cover (CAC Village, Blue Ridge Summit, PA).
    theme: "Grow in the Grace and Knowledge of Our Lord Jesus",
    href: "/archive",
  },
  {
    year: 2023, startIso: "2023-07-10", endIso: "2023-07-15",
    theme: "Proving Our Growth Through Sound Doctrine",
    scripture: { reference: "2 Timothy 2:15" },
    programmeDocument: { href: "/docs/cacna-2023-convention-programme.pdf", label: "2023 convention programme (PDF)" },
    href: "/archive",
  },
  {
    year: 2024, startIso: "2024-07-15", endIso: "2024-07-20",
    theme: "Spiritual Power and Gifts for the Body of Christ",
    href: "/archive",
  },
  {
    year: 2025, startIso: "2025-07-14", endIso: "2025-07-19",
    theme: "Preparing God’s People for Leadership",
    href: "/archive",
  },
  {
    year: 2026,
    startIso: "2026-07-13",
    endIso: "2026-07-18",
    // No registrationUrl: the convention has concluded, and
    // cacnaconvention.cacsalvationcenter.org -- the domain this used to
    // point at -- was never actually wired up (confirmed 404, 2026-09-07).
    // Matches the 2020/2024 archived entries, which also have none.
    theme: "The Bible: God’s Message to Man",
    // Archival record of what 2026 actually cost — this convention has
    // already happened, so this only ever surfaces on the archive page, not
    // a live /register flow (getOpenPricing() below only reads pricingTiers
    // for the current/next convention).
    pricingTiers: [
      { category: "adult", priceCents: 12500, startsOn: "2025-10-01", endsOn: "2026-01-31" },
      { category: "adult", priceCents: 15000, startsOn: "2026-02-01", endsOn: "2026-04-30" },
      { category: "adult", priceCents: 20000, startsOn: "2026-05-01", endsOn: "2026-07-10" },
      { category: "adult", priceCents: 25000, startsOn: "2026-07-11", endsOn: "2026-07-18" },
      { category: "young_adult", priceCents: 10000, startsOn: "2025-10-01", endsOn: "2026-01-31" },
      { category: "young_adult", priceCents: 12500, startsOn: "2026-02-01", endsOn: "2026-04-30" },
      { category: "young_adult", priceCents: 15000, startsOn: "2026-05-01", endsOn: "2026-07-10" },
      { category: "young_adult", priceCents: 15000, startsOn: "2026-07-11", endsOn: "2026-07-18" },
      { category: "child", priceCents: 0, startsOn: "2025-10-01", endsOn: "2026-07-18" },
    ],
    archiveFlier: {
      src: "/photos/archive/cacna-2026-convention-flier.jpg", width: 1127, height: 1600,
      alt: "Flier for the CACNA 2026 Annual Convention, The Bible: God’s Message to Man, 13 to 18 July 2026",
    },
    href: "/events/cacna-2026",
  },
  {
    year: 2027,
    startIso: "2027-07-12",
    endIso: "2027-07-17",
    // Internal now that registration lives on this site (see
    // app/events/cacna-2027/register) — Nav's isExternalHref() picks this up
    // automatically.
    registrationUrl: "/events/cacna-2027/register",
    // Ported from Convention's lib/content/convention.ts during the Phase B
    // data reconciliation -- fees carried over from 2026 verbatim (the
    // owner's explicit choice, 2026-07-21, while aware these aren't
    // confirmed 2027 numbers). Originally meant to open 2026-10-01, but the
    // owner chose to open registration early instead (2026-07-23).
    pricingTiers: [
      { category: "adult", priceCents: 12500, startsOn: "2026-07-23", endsOn: "2027-01-31" },
      { category: "adult", priceCents: 15000, startsOn: "2027-02-01", endsOn: "2027-04-30" },
      { category: "adult", priceCents: 20000, startsOn: "2027-05-01", endsOn: "2027-07-10" },
      { category: "adult", priceCents: 25000, startsOn: "2027-07-11", endsOn: "2027-07-17" },
      { category: "young_adult", priceCents: 10000, startsOn: "2026-07-23", endsOn: "2027-01-31" },
      { category: "young_adult", priceCents: 12500, startsOn: "2027-02-01", endsOn: "2027-04-30" },
      { category: "young_adult", priceCents: 15000, startsOn: "2027-05-01", endsOn: "2027-07-10" },
      { category: "young_adult", priceCents: 15000, startsOn: "2027-07-11", endsOn: "2027-07-17" },
      { category: "child", priceCents: 0, startsOn: "2026-07-23", endsOn: "2027-07-17" },
    ],
    href: "/events/cacna-2027",
    theme: "Lessons from Israel’s History",
    scripture: {
      reference: "1 Corinthians 10:11 (NKJV)",
      text: "Now all these things happened to them as examples, and they were written for our admonition, upon whom the ends of the ages have come.",
    },
    flyers: {
      programme: "/images/cacna-2027-flyer-programme.jpg",
      leaders: "/images/cacna-2027-flyer-leadership.jpg",
      alt: {
        programme: "CACNA 2027 Annual Convention flyer: theme Lessons from Israel’s History, registration fees, the daily programme for July 12–17, 2027, and the convention contacts.",
        leaders: "CACNA 2027 Annual Convention flyer featuring church leadership: Pastor T.A.O. Agbeja, Regional Superintendent; Pastor E.O. Odejobi; Pastor S.O. Oladele, President; Prophet T.H.O. Oladeji; and Pastor Dr. Oluwagbemiga Famojuro, Chairman of the Convention Committee. July 12–17, 2027, CAC Village.",
      },
    },
    programme: [
      { label: "Registration & Ministers’ Prayers", desc: "Arrival and registration, then the Ministers’ Prayers." },
      { label: "Ministers’ Conference", desc: "Ministers meet together for their conference." },
      { label: "Departmental programmes", desc: "CACMA, Ministers’ Wives, Good Women, Youth & Young Adults and Children’s programmes." },
      { label: "Picnic, games & Worship Night", desc: "Picnic, games and sports, Sunday School and the Business Group, closing with Worship Night." },
      { label: "Convention Day & Empowerment Night", desc: "The Convention Day Program, followed by Empowerment Night." },
      { label: "Holy Communion & Departure", desc: "The Holy Communion Service, then departure." },
    ],
    leaders: [
      { name: "Pastor T.A.O. Agbeja", title: "Regional Superintendent, CAC North America", photo: "/images/pastor-agbeja-portrait.jpg" },
      { name: "Pastor E.O. Odejobi", title: "General Superintendent, CAC (Nigeria & Overseas)", photo: "/images/pastor-odejobi-portrait.jpg" },
      { name: "Pastor S.O. Oladele", title: "President, CAC (Nigeria & Overseas)", photo: "/images/pastor-oladele-portrait.jpg" },
      { name: "Prophet T.H.O. Oladeji", title: "General Evangelist (Nigeria & Overseas)", photo: "/images/prophet-oladeji-portrait.jpg" },
      { name: "Pastor Dr. Oluwagbemiga Famojuro", title: "Chairman, Convention Committee", photo: "/images/pastor-famojuro-portrait.jpg" },
    ],
    officers: [
      { name: "Pastor Dr. Oluwagbemiga Famojuro", role: "Chairman", phone: "917-709-1892" },
      { name: "Pastor Damilare Oyewusi", role: "Secretary", phone: "646-316-1043" },
    ],
    highlights: ["Combined revival for all, every night", "Free food for all", "Book your hotel early"],
  },
  { year: 2028, startIso: "2028-07-10", endIso: "2028-07-15", href: "/events/cacna-2028" },
  { year: 2029, startIso: "2029-07-09", endIso: "2029-07-14", href: "/events/cacna-2029" },
  { year: 2030, startIso: "2030-07-15", endIso: "2030-07-20", href: "/events/cacna-2030" },
];

/** True only when `registrationUrl` is set AND points off-site — an
 *  internal path like "/convention/register" should render as a normal
 *  same-site link, not an `<a target="_blank">`. */
export function hasExternalRegistrationUrl(cy: ConventionYear): boolean {
  return !!cy.registrationUrl && /^https?:\/\//.test(cy.registrationUrl);
}

/** The recurring six-day pattern, confirmed across five years of real
 *  convention livestreams — Monday through Saturday, every year. Only the
 *  calendar date changes; the rhythm doesn't. */
export const RECURRING_SESSION_PATTERN = [
  { label: "Registration & Revival Night", desc: "The convention opens as families arrive and register, followed by an evening Revival Night of worship and the Word." },
  { label: "Morning & Evening Sessions", desc: "A full day of teaching and worship under the convention theme, morning and evening." },
  { label: "Morning & Evening Sessions", desc: "Continued teaching sessions on the convention theme, with the Business Group Fellowship meeting alongside." },
  { label: "Sunday School, Business Group & Good Women Day", desc: "Sunday School General Session in the morning, the Business Group General Session and Good Women Convention by day, and a Praise Night to close the evening." },
  { label: "Theme Sessions & Revival Night", desc: "Morning and afternoon sessions on the convention theme, closing with a Revival Night of worship." },
  { label: "Holy Communion & Departure", desc: "The convention closes with a Holy Communion service — some years followed by a Graduation Program — before the family departs, refreshed and rooted." },
] as const;

const DAY_ABBR = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_ABBR = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTH_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];

/** Builds the day-by-day schedule for a given convention year, pairing the
 *  recurring pattern with that year's actual calendar dates. */
export function sessionsFor(cy: ConventionYear) {
  const [y, m, d] = cy.startIso.split("-").map(Number);
  const pattern: readonly { label: string; desc: string }[] = cy.programme ?? RECURRING_SESSION_PATTERN;
  return pattern.map((s, i) => {
    const date = new Date(Date.UTC(y, m - 1, d + i));
    const day = `${DAY_ABBR[i]} · ${MONTH_ABBR[date.getUTCMonth()]} ${date.getUTCDate()}`;
    return { day, ...s };
  });
}

/** Human-readable date range, e.g. "July 13–18, 2026". */
export function dateRangeLabel(cy: ConventionYear): string {
  const [, sm, sd] = cy.startIso.split("-").map(Number);
  const [, , ed] = cy.endIso.split("-").map(Number);
  return `${MONTH_FULL[sm - 1]} ${sd}–${ed}, ${cy.year}`;
}

/** True once 10pm ET on the convention's end date has passed. Approximate
 *  DST like lib/events.ts's isEventPast: EDT (UTC-4) March–October. */
export function isConventionPast(cy: ConventionYear): boolean {
  const [y, m, d] = cy.endIso.split("-").map(Number);
  const offset = m >= 3 && m <= 10 ? 4 : 5;
  return Date.now() > Date.UTC(y, m - 1, d, 22 + offset, 0);
}

/** The convention that's either upcoming or currently underway — the one the
 *  whole site should be pointing visitors toward right now. Falls back to the
 *  last listed year if every known date has passed (keeps everything defined
 *  instead of throwing while a new year gets confirmed). */
export function currentOrNextConvention(): ConventionYear {
  return conventionYears.find((cy) => !isConventionPast(cy)) ?? conventionYears[conventionYears.length - 1];
}

/** Years the calendar lists under "Future Convention dates": every one that
 *  hasn't ended, apart from the one already featured on that page. */
export function otherUpcomingConventions(activeYear: number): ConventionYear[] {
  return conventionYears.filter((cy) => cy.year !== activeYear && !isConventionPast(cy));
}

export type ConventionState = "upcoming" | "live" | "concluded-recent" | "concluded";

/** How long (days) after a convention ends it's still treated as the site's
 *  headline story — a recap window before it fades into plain archive. */
const CONCLUDED_RECENT_DAYS = 21;

/** True once the convention's start date has begun (midnight ET on startIso).
 *  Mirrors isConventionPast's DST approximation. */
function hasConventionStarted(cy: ConventionYear): boolean {
  const [y, m, d] = cy.startIso.split("-").map(Number);
  const offset = m >= 3 && m <= 10 ? 4 : 5;
  return Date.now() > Date.UTC(y, m - 1, d, 0 + offset, 0);
}

/** Single source of truth for "what should the site be featuring about this
 *  convention year right now" — upcoming (hasn't started), live (underway),
 *  concluded-recent (ended, still within the recap window), or concluded
 *  (fully archived). */
export function getConventionState(cy: ConventionYear): ConventionState {
  if (!hasConventionStarted(cy)) return "upcoming";
  if (!isConventionPast(cy)) return "live";
  const [y, m, d] = cy.endIso.split("-").map(Number);
  const offset = m >= 3 && m <= 10 ? 4 : 5;
  const endedAt = Date.UTC(y, m - 1, d, 22 + offset, 0);
  const daysSince = (Date.now() - endedAt) / 86400000;
  return daysSince <= CONCLUDED_RECENT_DAYS ? "concluded-recent" : "concluded";
}

/** The convention year most relevant to feature RIGHT NOW. Unlike
 *  currentOrNextConvention() (which rolls to next year the instant the
 *  current one is past), this holds onto a just-concluded convention through
 *  its recap window so the site can acknowledge it instead of silently
 *  flipping to "Save the Date" for next year. Falls through to
 *  currentOrNextConvention() once the recap window elapses. */
export function conventionToFeature(): { cy: ConventionYear; state: ConventionState } {
  const prior = [...conventionYears].reverse().find((cy) => isConventionPast(cy));
  if (prior && getConventionState(prior) === "concluded-recent") {
    return { cy: prior, state: "concluded-recent" };
  }
  const cy = currentOrNextConvention();
  return { cy, state: getConventionState(cy) };
}

/** Shape-compatible with lib/events.ts's ChurchEvent — kept structural (no
 *  import of that type) so this module never depends on lib/events.ts. */
export interface ConventionChurchEvent {
  id: string; title: string; desc: string; dateLabel: string; timeLabel: string;
  month: string; day: string; startLocal: string; endLocal: string; href: string; navLabel: string;
}

/** Builds a ChurchEvent-shaped object for any given convention year — used
 *  both for "whichever one is current" (lib/events.ts) and for a specific,
 *  permanently-fixed year (e.g. the 2026 archive page, which must keep
 *  showing 2026 regardless of which year is "current" by then). */
export function conventionChurchEvent(cy: ConventionYear): ConventionChurchEvent {
  const [, , startDay] = cy.startIso.split("-");
  return {
    id: `cacna-convention-${cy.year}`,
    title: `CACNA ${cy.year} Annual Convention`,
    desc: cy.theme
      ? `Christ Apostolic Church North America Annual Convention — theme “${cy.theme}.” Six days of worship, teaching, and family at ${CONVENTION_VENUE}.`
      : `Christ Apostolic Church North America Annual Convention — six days of worship, teaching, and family at ${CONVENTION_VENUE}.${cy.registrationUrl ? " Registration is open." : " Registration details announced closer to the date."}`,
    dateLabel: dateRangeLabel(cy), timeLabel: "All week", month: "JUL", day: startDay,
    startLocal: `${cy.startIso.replace(/-/g, "")}T180000`, endLocal: `${cy.endIso.replace(/-/g, "")}T220000`,
    href: cy.href, navLabel: `CACNA ${cy.year}`,
  };
}

// ---------------------------------------------------------------------------
// Registration pricing
// ---------------------------------------------------------------------------

/** The tiers active for `cy` on a given date, using America/New_York's
 *  calendar date (the convention's own timezone) rather than UTC, so a
 *  tier cutover lands on the convention's real local date regardless of
 *  the timezone the server process happens to run in. Empty when this
 *  year's registration isn't open yet (no pricingTiers set). */
export function activePricing(cy: ConventionYear, onDate: Date = new Date()): PricingTier[] {
  if (!cy.pricingTiers) return [];
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(onDate);
  return cy.pricingTiers.filter((t) => t.startsOn <= iso && t.endsOn >= iso);
}

/** The adult fee windows in order, which one `now` falls in, what follows it,
 *  and whether it is the final, at-the-ground price. */
export function feeWindows(cy: ConventionYear, now: PricingTier[]) {
  const windows = (cy.pricingTiers ?? []).filter((t) => t.category === "adult");
  const current = windows.find((t) => now.includes(t));
  const i = current ? windows.indexOf(current) : -1;
  return { windows, current, next: i < 0 ? undefined : windows[i + 1], atGround: i >= 0 && i === windows.length - 1 };
}

export function priceForCategory(tiers: PricingTier[], category: RegistrantCategory): number | null {
  return tiers.find((t) => t.category === category)?.priceCents ?? null;
}

// ---------------------------------------------------------------------------
// Detailed schedule (real per-session data, where it exists)
// ---------------------------------------------------------------------------

/** Which crowd a session targets -- ported from Convention's own
 *  lib/content/convention.ts (the two evolved independently but describe the
 *  exact same 2026 program; Convention's version had this field, CACNA's
 *  didn't). "all" covers general/ministers sessions everyone attends;
 *  breakout sessions instead list every group they run in parallel for. */
export type ScheduleAudience = "all" | "youth" | "adult" | "children";

export interface ScheduleSession {
  dayIso: string;
  startsAt: string;
  endsAt: string;
  title: string;
  ministerName?: string;
  ministerTitle?: string;
  track: "general" | "ministers" | "breakout";
  audience: ScheduleAudience[];
}

/** Real, session-by-session detail for years that have it transcribed (only
 *  2026 today, from the printed program). Years without an entry here fall
 *  back to the generic sessionsFor() pattern above. */
const DETAILED_SCHEDULE: Record<number, ScheduleSession[]> = {
  2026: [
    { dayIso: "2026-07-13", startsAt: "09:00", endsAt: "10:00", title: "Daily General Opening Session — Praise/Worship and Prayer", track: "general", audience: ["all"] },
    { dayIso: "2026-07-13", startsAt: "10:00", endsAt: "11:30", title: "Registration", track: "general", audience: ["all"] },
    { dayIso: "2026-07-13", startsAt: "11:45", endsAt: "13:15", title: "Registration", track: "general", audience: ["all"] },
    { dayIso: "2026-07-13", startsAt: "17:00", endsAt: "19:00", title: "Ministers Prayer Night", ministerName: "Prophet H. Oladeji", ministerTitle: "Gen. Evangelist, CAC Nigeria & Overseas", track: "ministers", audience: ["adult"] },
    { dayIso: "2026-07-14", startsAt: "10:00", endsAt: "11:30", title: "Ministers' Session 1 — Transformative Power of The Word", ministerName: "Pastor T. A. O. Agbeja", ministerTitle: "Regional Supt. Latunde Region", track: "ministers", audience: ["adult"] },
    { dayIso: "2026-07-14", startsAt: "11:45", endsAt: "13:15", title: "Ministers' Session 2 — Divine Guide For Our Living", ministerName: "Pastor Simeon Oladokun", ministerTitle: "Regional Supt. Anosike Region", track: "ministers", audience: ["adult"] },
    { dayIso: "2026-07-14", startsAt: "13:15", endsAt: "15:30", title: "Lunch Time", track: "general", audience: ["all"] },
    { dayIso: "2026-07-14", startsAt: "15:30", endsAt: "17:00", title: "Ministers' Session 3 — The Perfect Encourager In Time of Tries, Tribulations and Challenges", ministerName: "Right Rev. Prof. Dapo F. Asaju", ministerTitle: "Bishop of Ijesha Diocese", track: "ministers", audience: ["adult"] },
    { dayIso: "2026-07-14", startsAt: "17:00", endsAt: "19:00", title: "Revival Night", ministerName: "Prophet H. Oladeji", ministerTitle: "Gen. Evangelist, CAC Nigeria & Overseas", track: "general", audience: ["all"] },
    { dayIso: "2026-07-15", startsAt: "10:00", endsAt: "11:30", title: "Ministers' Session 4", ministerName: "Pastor S. O. Oladele", ministerTitle: "President, CAC Nigeria & Overseas", track: "ministers", audience: ["adult"] },
    { dayIso: "2026-07-15", startsAt: "11:45", endsAt: "13:15", title: "Break Out #1 — CACMWF, CACMA, CACNAGWA, Youth/Young Adult, Children", track: "breakout", audience: ["youth", "adult", "children"] },
    { dayIso: "2026-07-15", startsAt: "15:30", endsAt: "17:00", title: "Break Out #2 — CACMWF, CACMA, CACNAGWA, Youth/Young Adult, Children", track: "breakout", audience: ["youth", "adult", "children"] },
    { dayIso: "2026-07-15", startsAt: "17:00", endsAt: "19:00", title: "Revival Night", ministerName: "Prophet H. Oladeji", ministerTitle: "Gen. Evangelist, CAC Nigeria & Overseas", track: "general", audience: ["all"] },
    { dayIso: "2026-07-16", startsAt: "09:00", endsAt: "11:00", title: "Sunday School General Session for All", track: "general", audience: ["all"] },
    { dayIso: "2026-07-16", startsAt: "11:15", endsAt: "12:45", title: "Business Group General Session for All", track: "general", audience: ["all"] },
    { dayIso: "2026-07-16", startsAt: "13:00", endsAt: "14:15", title: "Break Out #3 — CACMWF, CACMA, CACNAGWA, Youth/Young Adult, Children", track: "breakout", audience: ["youth", "adult", "children"] },
    { dayIso: "2026-07-16", startsAt: "14:15", endsAt: "19:00", title: "Picnic, Sports & Games", track: "general", audience: ["all"] },
    { dayIso: "2026-07-16", startsAt: "19:00", endsAt: "21:00", title: "Praise Night", track: "general", audience: ["all"] },
    { dayIso: "2026-07-17", startsAt: "10:00", endsAt: "14:00", title: "Convention Program", track: "general", audience: ["all"] },
    { dayIso: "2026-07-17", startsAt: "14:00", endsAt: "17:00", title: "Ordination Service", track: "general", audience: ["all"] },
    { dayIso: "2026-07-17", startsAt: "17:00", endsAt: "19:00", title: "Impartation Night", ministerName: "Prophet H. Oladeji", ministerTitle: "Gen. Evangelist, CAC Nigeria & Overseas", track: "general", audience: ["all"] },
    { dayIso: "2026-07-18", startsAt: "09:00", endsAt: "10:00", title: "Holy Communion and Closing Service", ministerName: "Pastor S. O. Oladele", ministerTitle: "President, CAC Nigeria & Overseas", track: "general", audience: ["all"] },
  ],
};

export function getDetailedSchedule(year: number): ScheduleSession[] | null {
  return DETAILED_SCHEDULE[year] ?? null;
}

// ---------------------------------------------------------------------------
// Store (merch + materials) — apparel categories have no real catalog yet;
// add real products there (with a real id/slug/priceCents/sizes) once one
// exists, following registrationUrl's "empty means not live" convention.
// christian_education is a real, live catalog -- ported from Convention's
// lib/content/store-items.ts during the Phase G data merge (2026-09),
// verified directly against cacnachristianeducation.com/shop.
// ---------------------------------------------------------------------------

export interface StoreProduct {
  id: string;
  name: string;
  category: "convention" | "good_women" | "youth" | "merchandise" | "christian_education";
  priceCents: number;
  sizes: string[];
  /** Real product photo only — omit entirely rather than fabricate one. */
  imageSrc?: string;
  /** Still listed, but cannot be added to a cart or bought. */
  soldOut?: boolean;
}

export const storeProducts: StoreProduct[] = [
  { id: "merch-2026-convention-recording-flash-drive", name: "2026 Annual Convention Recording — Flash Drive", category: "merchandise", priceCents: 2000, sizes: [], soldOut: true },
  { id: "ce-2027-unified-bible-study-manual", name: "2027 Unified Bible Study Manual", category: "christian_education", priceCents: 1800, sizes: [], imageSrc: "/photos/store/store-2027-unified-bible-study-manual.jpg" },
  { id: "ce-2027-eko-ile-eko-oluko", name: "2027 Awon Eko Ile Eko Ojo Isimi — Iwe Oluko", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2027-eko-ile-eko-oluko.jpg" },
  { id: "ce-2027-eko-ile-eko-akeko", name: "2027 Awon Eko Ile Eko Ojo Isimi — Iwe Akeko", category: "christian_education", priceCents: 1800, sizes: [], imageSrc: "/photos/store/store-2027-eko-ile-eko-akeko.jpg" },
  { id: "ce-2027-sunday-school-teacher-manual", name: "2027 Sunday School Lessons Teacher’s Manual", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2027-sunday-school-teacher-manual.jpg" },
  { id: "ce-2027-sunday-school-student-manual", name: "2027 Sunday School Lessons Students Manual", category: "christian_education", priceCents: 1800, sizes: [], imageSrc: "/photos/store/store-2027-sunday-school-student-manual.jpg" },
  { id: "ce-2027-omi-iye-naa", name: "2027 Omi Iye Naa", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2027-omi-iye-naa.jpg" },
  { id: "ce-2027-living-water-devotional", name: "2027 The Living Water Devotional", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2027-living-water-devotional.jpg" },
  { id: "ce-2027-youth-young-adults-lesson", name: "2027 Youth and Young Adults Sunday School Lessons", category: "christian_education", priceCents: 1600, sizes: [], imageSrc: "/photos/store/store-2027-youth-young-adults-lesson.jpg" },
  { id: "ce-2027-pre-teens-elementary-lesson", name: "2027 Pre Teens Elementary Sunday School Lessons", category: "christian_education", priceCents: 1600, sizes: [], imageSrc: "/photos/store/store-2027-pre-teens-elementary-lesson.jpg" },
  { id: "ce-2027-children-lesson", name: "2027 Children Sunday School Lessons", category: "christian_education", priceCents: 1600, sizes: [], imageSrc: "/photos/store/store-2027-children-lesson.jpg" },
  { id: "ce-2026-youth-young-adults-lesson", name: "2026 Youth & Young Adults Teenagers Sunday School Lesson", category: "christian_education", priceCents: 1600, sizes: [], imageSrc: "/photos/store/store-2026-youth-young-adults-lesson.jpg" },
  { id: "ce-2026-pre-teen-lesson", name: "2026 Pre-Teen Sunday School Lesson", category: "christian_education", priceCents: 1600, sizes: [], imageSrc: "/photos/store/store-2026-pre-teen-lesson.jpg" },
  { id: "ce-2026-elementary-lesson", name: "2026 Elementary Sunday School Lesson", category: "christian_education", priceCents: 1600, sizes: [], imageSrc: "/photos/store/store-2026-elementary-lesson.jpg" },
  { id: "ce-2026-unified-bible-study-manual", name: "2026 Unified Bible Study Manual", category: "christian_education", priceCents: 1800, sizes: [], imageSrc: "/photos/store/store-2026-unified-bible-study-manual.jpg" },
  { id: "ce-2026-omi-iye-naa", name: "2026 Ọmi Ìyè Náà Ìwé Atọ́nisọ́nà Fún Àdúrà Ojoojúmọ́", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2026-omi-iye-naa.jpg" },
  { id: "ce-2026-living-water-devotional", name: "2026 Living Water Prayer and Bible Devotional", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2026-living-water-devotional.jpg" },
  { id: "ce-2026-eko-ile-eko-akekoo", name: "2026 Àwọn Ẹ̀kọ́ Ilé Ẹ̀kọ́ Ọjọ́ Ìsimi tí Akẹ́kọ̀ọ́", category: "christian_education", priceCents: 1800, sizes: [], imageSrc: "/photos/store/store-2026-eko-ile-eko-akekoo.jpg" },
  { id: "ce-2026-eko-ile-eko-oluko", name: "2026 Àwọn Ẹ̀kọ́ Ilé Ẹ̀kọ́ Ọjọ́ Ìsimi tí Olùkọ́", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2026-eko-ile-eko-oluko.jpg" },
  { id: "ce-2026-sunday-school-student-copy", name: "2026 Sunday School Student's Copy", category: "christian_education", priceCents: 1800, sizes: [], imageSrc: "/photos/store/store-2026-sunday-school-student-copy.jpg" },
  { id: "ce-2026-sunday-school-teacher-copy", name: "2026 Sunday School Teacher's Copy", category: "christian_education", priceCents: 2000, sizes: [], imageSrc: "/photos/store/store-2026-sunday-school-teacher-copy.jpg" },
  { id: "ce-2025-2026-unified-bible-study-manual", name: "2025–2026 Unified Bible Study Manual", category: "christian_education", priceCents: 1800, sizes: [], imageSrc: "/photos/store/store-2025-2026-unified-bible-study-manual.jpg" },
  { id: "ce-2025-elementary-manual", name: "2025 Elementary Manual — Children & Godly Leadership", category: "christian_education", priceCents: 1600, sizes: [], imageSrc: "/photos/store/store-2025-elementary-manual.jpg" },
];
