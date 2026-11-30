import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "./itinerary.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { JourneyLine } from "@/components/pilgrimage/journey/JourneyLine";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Flag, Info } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { REGION_NAME, regionTitle } from "@/lib/region";
import { editionPath, editionWithFacts, formatUsd, openEdition } from "@/lib/pilgrimages";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }): Promise<Metadata> {
  const e = editionWithFacts((await params).year);
  if (!e) return {};
  return {
    title: regionTitle(`Sample Itinerary: Holy Land Pilgrimage ${e.year}`),
    description:
      `A sample day-by-day plan for the CACNA ${REGION_NAME} Holy Land Pilgrimage in Israel, ${e.dates.label}: Caesarea, the Sea of Galilee, Nazareth, Jericho, Jerusalem, Bethlehem, Masada and the Dead Sea.`,
    alternates: { canonical: `${SITE_URL}${editionPath(e.year, "itinerary")}` },
  };
}

type DayPhoto = { src: string; alt: string; position?: string };

const PAST = "/images/pilgrimage/past";
const FLIGHT_NOTE = "Timing depends on the final flight schedule.";

// A sample only: the travel agent confirms the final day-by-day plan. No dates
// per day on purpose, and no flight times. Photos are from past CACNA
// pilgrimages, placed only on days whose sites they show.
const days: { title: string; stops: string[]; note?: string; photos?: DayPhoto[] }[] = [
  {
    title: "Depart the USA",
    stops: ["Overnight flight from New York (JFK) to Israel"],
  },
  {
    title: "Arrive in Israel",
    stops: ["Arrive at Ben Gurion Airport", "Transfer with the group", "Overnight in the Tel Aviv area"],
  },
  {
    title: "Caesarea, Megiddo & Mount Carmel",
    stops: [
      "Caesarea Maritima and its Roman aqueduct",
      "Megiddo",
      "Mount Carmel, with a panorama of the Baha'i Gardens",
      "On to Tiberias",
    ],
    photos: [
      { src: `${PAST}/beach-by-ancient-aqueduct.jpg`, alt: "CACNA pilgrims in white caps on the beach beside the stone arches of an ancient aqueduct", position: "50% 60%" },
    ],
  },
  {
    title: "The Sea of Galilee",
    stops: [
      "Boat ride on the Sea of Galilee",
      "The ancient boat at Ginosar",
      "Mount of Beatitudes",
      "Tabgha",
      "Capernaum",
      "Yardenit baptism site on the Jordan River",
    ],
    photos: [
      { src: `${PAST}/ancient-galilee-boat-sign.jpg`, alt: "The sign for the Ancient Galilee Boat, with pilgrims on the shore of the Sea of Galilee behind it", position: "50% 40%" },
      { src: `${PAST}/capernaum-entrance.jpg`, alt: "The entrance sign at Capernaum: 'Capharnaum, the town of Jesus'", position: "50% 30%" },
      { src: `${PAST}/yardenit-baptismal-site-entrance.jpg`, alt: "Pilgrims in white walking into Yardenit, the baptismal site on the Jordan River", position: "50% 35%" },
    ],
  },
  {
    title: "Nazareth, Cana & Jericho",
    stops: [
      "Nazareth: Church of the Annunciation, Joseph's workshop and Mary's well",
      "Cana",
      "Through the Jordan Valley to Jericho and the Mount of Temptation",
      "Ascend to Jerusalem",
    ],
    photos: [
      { src: `${PAST}/mount-of-temptation-group.jpg`, alt: "CACNA pilgrims in orange shirts under the Mount of Temptation sign, with the mountain behind them", position: "50% 28%" },
    ],
  },
  {
    title: "Jerusalem",
    stops: [
      "Mount of Olives",
      "Garden of Gethsemane and the Basilica of the Agony",
      "Mount Zion and the Upper Room",
      "St. Anne and the Pool of Bethesda",
      "Western Wall",
      "The Cardo",
      "Via Dolorosa and the Stations of the Cross",
      "Communion service at the Garden Tomb",
    ],
    photos: [
      { src: `${PAST}/jerusalem-old-city-panorama.jpg`, alt: "The Old City of Jerusalem seen from the Mount of Olives", position: "50% 68%" },
    ],
  },
  {
    title: "Bethlehem & Jerusalem",
    stops: [
      "Bethlehem: Church of the Nativity and Shepherds' Field",
      "Yad Vashem",
      "Israel Museum and the Shrine of the Book",
      "Farewell dinner, with a personalized pilgrim certificate",
    ],
  },
  {
    title: "Qumran, Masada & the Dead Sea",
    stops: ["Qumran viewpoint", "Masada by cable car", "Float in the Dead Sea"],
    note: FLIGHT_NOTE,
    photos: [
      { src: `${PAST}/group-on-the-shore.jpg`, alt: "CACNA pilgrims in orange shirts on the shore of the Dead Sea", position: "50% 50%" },
    ],
  },
  {
    title: "Fly home",
    stops: ["Transfers to the airport and the flight home"],
    note: FLIGHT_NOTE,
  },
];

export default async function PilgrimageItineraryPage({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const { locale, year } = await params;
  const e = editionWithFacts(year);
  if (!e) notFound();
  const PAGE_PATH = editionPath(e.year, "itinerary");
  setRequestLocale(locale);
  const isOpen = Boolean(openEdition(e.year));
  const reg = editionPath(e.year, "register");

  const more = [
    { label: `The ${e.year} journey`, href: editionPath(e.year) },
    { label: "Travel tips & FAQ", href: editionPath(e.year, "travel-tips") },
    ...(isOpen ? [{ label: "Register", href: reg }] : []),
    { label: "Photo gallery", href: "/pilgrimage/gallery" },
    { label: "Pilgrim stories", href: "/pilgrimage/stories" },
    { label: "Videos", href: "/pilgrimage/videos" },
    { label: "Past pilgrimages", href: "/pilgrimage/past" },
  ];

  return (
    <main id="main-content" className="gi-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/pilgrimage" },
              { name: String(e.year), path: editionPath(e.year) },
              { name: "Sample itinerary", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />

      {/* Hero: Jerusalem from the Mount of Olives, under the site's ink overlay */}
      <section className="pj-hero gi-hero" aria-labelledby="gi-title">
        <Image
          src={`${PAST}/jerusalem-old-city-panorama.jpg`}
          alt="The Old City of Jerusalem seen from the Mount of Olives"
          fill
          preload
          sizes="100vw"
          quality={80}
          className="pj-hero__img"
          style={{ objectPosition: "50% 65%" }}
        />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href={editionPath(e.year)} className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The {e.year} pilgrimage
            </Link>
            <h1 id="gi-title">
              <RevealText immediate>Sample</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>itinerary</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead">
                Nine days in Israel, from the coast and the Sea of Galilee to Jerusalem, Bethlehem and the Dead Sea. {e.dates.label}.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="pj-hero__actions">
                {isOpen && <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register ({formatUsd(e.deposit)} deposit)</Link>}
                <Link href={editionPath(e.year, "travel-tips")} className="pj-btn pj-btn--ghost press">Travel tips &amp; FAQ</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Day by day on the gold journey line */}
      <section className="pj-sec pj-sand" aria-labelledby="gi-days-title">
        <div className="pj-wrap">
          <div className="gi-head">
            <Reveal>
              <h2 id="gi-days-title" className="pj-h2">Day by day.</h2>
              <p className="pj-note" role="note">
                <Info size={17} strokeWidth={2.2} aria-hidden />
                <span><strong>Sample itinerary:</strong> our travel agent confirms the final day-by-day plan, so the order and the sites may still change.</span>
              </p>
            </Reveal>
          </div>

          <JourneyLine>
            <ol className="pj-stops gi-days">
              {days.map((d, i) => (
                <li key={d.title} className="pj-stop">
                  <span className="pj-pin gi-pin" data-pj-pin aria-hidden>{i + 1}</span>
                  <Reveal className="pj-stop__card" from={i % 2 ? "left" : "right"}>
                    <article className="pj-card" aria-labelledby={`gi-day-${i + 1}`}>
                      {d.photos && (
                        <div className="gi-photos" data-count={d.photos.length}>
                          {d.photos.map((p) => (
                            <div key={p.src} className="gi-photo">
                              <Image
                                src={p.src}
                                alt={p.alt}
                                fill
                                sizes={d.photos!.length > 1 ? "(min-width: 761px) 180px, 30vw" : "(min-width: 761px) 520px, 90vw"}
                                style={p.position ? { objectPosition: p.position } : undefined}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="pj-card__body">
                        <h3 id={`gi-day-${i + 1}`} className="pj-h3">Day {i + 1}: {d.title}</h3>
                        <ul className="gi-stops">
                          {d.stops.map((s) => <li key={s}>{s}</li>)}
                        </ul>
                        {d.note && (
                          <p className="gi-note"><Clock size={15} strokeWidth={2.4} aria-hidden />{d.note}</p>
                        )}
                        {d.photos && <p className="gi-credit">{d.photos.length > 1 ? "Photos" : "Photo"} from a past CACNA pilgrimage.</p>}
                      </div>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ol>
          </JourneyLine>

          <Reveal>
            <div className="pj-end">
              <span className="pj-end__pin" aria-hidden><Flag size={24} strokeWidth={2.4} /></span>
              {isOpen ? (
                <>
                  <h2 className="pj-h3">Coming with us?</h2>
                  <p>
                    Register online, then hold your place with the <strong className="pj-nums">{formatUsd(e.deposit)}</strong> deposit by Zelle. Before you pack, read the{" "}
                    <Link href={editionPath(e.year, "travel-tips")} className="gi-inline">travel tips &amp; FAQ</Link>.
                  </p>
                  <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register for {e.year}</Link>
                </>
              ) : (
                <>
                  <h2 className="pj-h3">Registration has closed</h2>
                  <p>
                    Registration for the {e.year} pilgrimage has closed. The{" "}
                    <Link href={editionPath(e.year, "travel-tips")} className="gi-inline">travel tips &amp; FAQ</Link> are still here for the group.
                  </p>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* More on the pilgrimage */}
      <nav className="pj-sec pj-paper gi-more" aria-labelledby="gi-more-title">
        <div className="pj-wrap">
          <h2 id="gi-more-title" className="pj-h3">More on the pilgrimage</h2>
          <ul>
            {more.map((m) => (
              <li key={m.href}>
                <Link href={m.href}>{m.label}<ArrowRight size={16} strokeWidth={2.4} aria-hidden /></Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <FooterExperience />
    </main>
  );
}
