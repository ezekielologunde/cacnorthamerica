// The Holy Land Pilgrimage editions registry: the single source of facts for
// each year's trip (dates, price, deposit, Zelle, contacts, ministers, flyer,
// hero photo, whether registration is open). Pages, emails, forms and the
// registration API read from here; nothing else hardcodes these facts.
//
// Pure, importing only the dependency-free lib/region.ts, so
// lib/pilgrimages.test.mjs can run it under plain `node --test`.
//
// Adding 2028: add an entry with status "open" and registrationOpen true, and
// set 2027 to "past". /pilgrimage/2028 and its sub pages then exist through
// generateStaticParams; unknown years 404. Past years carry only the facts we
// actually have: a year with no facts is just { year, status: "past" }.

import { REGION_NAME } from "./region.ts";

export type EditionStatus = "open" | "closed" | "past";

export interface PilgrimageContact {
  name: string;
  /** Digits only, for tel: links. */
  phone: string;
  /** As printed, e.g. "(214) 213-5464". */
  display: string;
}

export interface PilgrimageMinister {
  name: string;
  role: "Led by" | "Directed by";
  /** The two leaders get the larger portraits. */
  lead: boolean;
  photo: string;
}

export interface PilgrimagePhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface PilgrimageEdition {
  year: number;
  status: EditionStatus;
  /** ISO dates (YYYY-MM-DD) for JSON-LD, plus the printed label. */
  dates?: { start: string; end: string; label: string };
  /** Departure moment for the countdown, ISO with offset. */
  departsAt?: string;
  destination?: string;
  /** e.g. "New York (JFK)". */
  departure?: string;
  /** Whole US dollars. */
  price?: number;
  deposit?: number;
  zelle?: string;
  contacts?: PilgrimageContact[];
  ministers?: PilgrimageMinister[];
  flyer?: PilgrimagePhoto;
  hero?: PilgrimagePhoto;
  registrationOpen: boolean;
}

/** Newest first. */
export const PILGRIMAGE_EDITIONS: readonly PilgrimageEdition[] = [
  {
    year: 2027,
    status: "open",
    dates: { start: "2027-05-24", end: "2027-06-01", label: "May 24 – June 1, 2027" },
    departsAt: "2027-05-24T00:00:00-04:00",
    destination: "Israel",
    departure: "New York (JFK)",
    price: 3859,
    deposit: 500,
    zelle: "cacnapilgrimage@gmail.com",
    contacts: [
      { name: "L/Evang. Bola Mustapha", phone: "2142135464", display: "(214) 213-5464" },
      { name: "Pastor Dr. H.O. Ilufoye", phone: "4432268748", display: "(443) 226-8748" },
    ],
    ministers: [
      { name: "Pastor Dr. H.O. Ilufoye", role: "Led by", lead: true, photo: "/images/pilgrimage/ministers/ilufoye.jpg" },
      { name: "L/Evang. Bola Mustapha", role: "Led by", lead: true, photo: "/images/pilgrimage/ministers/mustapha.jpg" },
      { name: "Pastor S.O. Oladele", role: "Directed by", lead: false, photo: "/images/pilgrimage/ministers/oladele.jpg" },
      { name: "Pastor Dr. T.A.O. Agbeja", role: "Directed by", lead: false, photo: "/images/pilgrimage/ministers/agbeja.jpg" },
    ],
    flyer: {
      src: "/images/pilgrimage-2027-flyer-portrait.jpg",
      width: 1080,
      height: 1350,
      alt: `Flyer for the CACNA ${REGION_NAME} Holy Land Pilgrimage 2027: May 24 to June 1, 2027, departing New York (JFK), $3,859 per person with a $500 deposit due now. Led by Pastor Dr. H.O. Ilufoye and L/Evang. Bola Mustapha, directed by Pastor S.O. Oladele and Pastor Dr. T.A.O. Agbeja, with their portraits and photos of past CACNA pilgrims.`,
    },
    hero: {
      src: "/images/pilgrimage/past/baptismal-robes-by-the-river.jpg",
      width: 1600,
      height: 1200,
      alt: "CACNA pilgrims in white baptismal robes beside the Jordan River on a past pilgrimage",
    },
    registrationOpen: true,
  },
  // Yearly since 2019. No facts are recorded for these years here yet.
  ...[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019].map((year): PilgrimageEdition => ({ year, status: "past", registrationOpen: false })),
];

/** "$3,859" from 3859. */
export const formatUsd = (amount: number): string => `$${amount.toLocaleString("en-US")}`;

/** The edition for a year (number or route param string); undefined if unknown. */
export function getEdition(year: number | string): PilgrimageEdition | undefined {
  const y = typeof year === "number" ? year : /^\d{4}$/.test(year) ? Number(year) : NaN;
  return PILGRIMAGE_EDITIONS.find((e) => e.year === y);
}

/** The edition the site features: the open one, else the newest that is not past. */
export function currentEdition(): PilgrimageEdition | undefined {
  return PILGRIMAGE_EDITIONS.find((e) => e.status === "open") ?? PILGRIMAGE_EDITIONS.find((e) => e.status !== "past");
}

/** Past editions, newest first. */
export function pastEditions(): PilgrimageEdition[] {
  return PILGRIMAGE_EDITIONS.filter((e) => e.status === "past");
}

/** Every year in the registry, newest first (for generateStaticParams). */
export function allEditionYears(): number[] {
  return PILGRIMAGE_EDITIONS.map((e) => e.year);
}

/** The edition whose registration is open for this year, else undefined. */
export function openEdition(year: number | string): PilgrimageEdition | undefined {
  const e = getEdition(year);
  return e && e.status === "open" && e.registrationOpen ? e : undefined;
}

/** "/pilgrimage/2027" or "/pilgrimage/2027/register". */
export function editionPath(year: number, sub?: "itinerary" | "register" | "travel-tips"): string {
  return sub ? `/pilgrimage/${year}/${sub}` : `/pilgrimage/${year}`;
}

/** An edition with every trip fact recorded: what the edition pages need. */
export type EditionWithFacts = PilgrimageEdition &
  Required<Pick<PilgrimageEdition, "dates" | "destination" | "departure" | "price" | "deposit" | "zelle" | "contacts" | "ministers" | "flyer" | "hero">>;

/** The edition for a year if all its trip facts are recorded, else undefined. */
export function editionWithFacts(year: number | string): EditionWithFacts | undefined {
  const e = getEdition(year);
  return e && e.dates && e.destination && e.departure && e.price && e.deposit && e.zelle && e.contacts && e.ministers && e.flyer && e.hero
    ? (e as EditionWithFacts)
    : undefined;
}
