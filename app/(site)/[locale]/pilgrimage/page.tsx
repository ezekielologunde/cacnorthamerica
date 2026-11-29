import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "./hub.css";
import { MobileStickyCta } from "@/components/events/MobileStickyCta";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { BookingBand } from "@/components/pilgrimage/journey/BookingBand";
import { DateStamp } from "@/components/pilgrimage/journey/DateStamp";
import { MoreOnPilgrimage } from "./MoreOnPilgrimage";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Camera } from "lucide-react";
import { currentEdition, editionPath, editionWithFacts, formatUsd } from "@/lib/pilgrimages";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

// The evergreen front door of the pilgrimage, the address printed on flyers.
// It speaks for the yearly tradition (since 2019) and features whichever
// edition lib/pilgrimages.ts marks current; nothing here names a year by hand.

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage";

export async function generateMetadata(): Promise<Metadata> {
  const cur = currentEdition();
  const next =
    cur?.dates && cur.price !== undefined && cur.deposit !== undefined
      ? ` The ${cur.year} pilgrimage: ${cur.dates.label}, ${formatUsd(cur.price)} per person, ${formatUsd(cur.deposit)} deposit.`
      : "";
  return {
    title: cur?.dates
      ? `Holy Land Pilgrimage — ${cur.dates.label.replace("–", "to")} | CACNA Latunde Region`
      : "Holy Land Pilgrimage | CACNA Latunde Region",
    description: `Every year since 2019 the CACNA Latunde Region walks the places of the Gospel together in the Holy Land.${next}`,
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

// The places a pilgrimage walks, each with a photo from an earlier year.
// The photos are not tagged by year, so no caption names one.
const places: { name: string; text: string; src: string; alt: string; caption: string; position?: string }[] = [
  {
    name: "The Jordan River",
    text: "We are baptized in the river where John baptized Jesus.",
    src: "/images/pilgrimage/past/jordan-river-baptism-2.jpg",
    alt: "CACNA pilgrims in white robes being baptized in the Jordan River",
    caption: "Into the water at the Jordan, in white robes.",
  },
  {
    name: "Galilee",
    text: "The lake and the shore towns where Jesus called His disciples and taught the crowds.",
    src: "/images/pilgrimage/past/ancient-galilee-boat-sign.jpg",
    alt: "Pilgrims beside the sign for the Ancient Galilee Boat, with the Sea of Galilee behind",
    caption: "By the lake, on the way to the Ancient Galilee Boat.",
  },
  {
    name: "Jerusalem",
    text: "The Old City, the Mount of Olives, and holy communion together at the Garden Tomb.",
    src: "/images/pilgrimage/past/jerusalem-old-city-panorama.jpg",
    alt: "The Old City of Jerusalem seen from the Mount of Olives under a cloudy sky",
    caption: "The Old City from the Mount of Olives.",
    position: "50% 68%",
  },
  {
    name: "Masada and the Dead Sea",
    text: "The desert fortress, then a float in the waters at the lowest point on earth.",
    src: "/images/pilgrimage/past/group-on-the-shore.jpg",
    alt: "CACNA pilgrims in orange shirts standing together on the shore of the Dead Sea",
    caption: "Matching shirts on the shore of the Dead Sea.",
    position: "50% 55%",
  },
];

/** "May 24 – Jun 1" for the stamp, as on the edition page. */
function stampDates(start: string, end: string): string {
  const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${fmt(start)} – ${fmt(end)}`;
}

export default async function PilgrimagePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const cur = currentEdition();
  const open = cur?.registrationOpen === true;
  const facts = cur ? editionWithFacts(cur.year) : undefined;
  const reg = cur ? editionPath(cur.year, "register") : null;

  const eventLd =
    cur?.dates && cur.price !== undefined
      ? {
          "@context": "https://schema.org",
          "@type": "Event",
          name: `Holy Land Pilgrimage ${cur.year}`,
          description: `CACNA Latunde Region Pilgrimage to the Holy Land, ${cur.dates.label}.${cur.departure ? ` Departing ${cur.departure}.` : ""} ${formatUsd(cur.price)} per person${cur.deposit !== undefined ? `; ${formatUsd(cur.deposit)} deposit` : ""}.`,
          startDate: cur.dates.start,
          endDate: cur.dates.end,
          // 2027 was moved from November 2026; schema.org asks for the old date.
          ...(cur.year === 2027
            ? { previousStartDate: "2026-11-02", eventStatus: "https://schema.org/EventRescheduled" }
            : { eventStatus: "https://schema.org/EventScheduled" }),
          offers: {
            "@type": "Offer",
            price: String(cur.price),
            priceCurrency: "USD",
            availability: open ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
            url: `${SITE_URL}${editionPath(cur.year, "register")}`,
          },
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          image: `${SITE_URL}${cur.flyer?.src ?? cur.hero?.src ?? ""}`,
          url: `${SITE_URL}${editionPath(cur.year)}`,
          location: {
            "@type": "Place",
            name: `${cur.destination ?? "Israel"}${cur.departure ? ` (departing ${cur.departure})` : ""}`,
            address: { "@type": "PostalAddress", addressCountry: "IL" },
          },
          organizer: { "@type": "Church", name: SITE.name, url: SITE_URL },
          performer: { "@type": "Church", name: SITE.name, url: SITE_URL },
        }
      : null;

  const ld = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

  return (
    <main id="main-content" className="pjh">
      {eventLd && <script type="application/ld+json" dangerouslySetInnerHTML={ld(eventLd)} />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ld(
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Events", path: "/calendar" },
            { name: "Holy Land Pilgrimage", path: PAGE_PATH },
          ]),
        )}
      />
      <Nav heroDark />

      {/* Hero: a guide teaching the group, under the site's ink overlay */}
      <section className="pj-hero" aria-labelledby="pjh-title">
        <Image
          src="/images/pilgrimage/past/guide-teaching-the-group.jpg"
          alt="A guide explaining a site to a large group of CACNA pilgrims in white caps"
          fill
          preload
          sizes="100vw"
          quality={80}
          className="pj-hero__img"
          style={{ objectPosition: "50% 45%" }}
        />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--red" aria-hidden />

        <div className="pj-hero__grid">
          <div>
            <Link href="/calendar" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> Events
            </Link>
            <h1 id="pjh-title">
              <RevealText immediate>Every year,</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>the Holy Land.</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead">
                Since 2019 the CACNA Latunde Region has gone on pilgrimage together as a church family: down into the Jordan where
                Jesus was baptized, along the shore of Galilee where He called His disciples, and up to Jerusalem, where He died and
                rose again. We read the Scripture where it happened and pray there together.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="pj-hero__actions">
                {cur && open && reg && <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register for {cur.year}</Link>}
                {cur && <Link href={editionPath(cur.year)} className="pj-btn pj-btn--ghost press">The {cur.year} journey</Link>}
              </div>
            </Reveal>
          </div>
          {cur?.dates && (
            <div className="pj-hero__stampcell">
              <Reveal delay={200} from="scale">
                <DateStamp
                  dates={stampDates(cur.dates.start, cur.dates.end)}
                  year={cur.year}
                  top={cur.destination ?? "Israel"}
                  bottom={cur.departure ? `From ${cur.departure.match(/\((\w+)\)/)?.[1] ?? cur.departure}` : "Since 2019"}
                />
              </Reveal>
            </div>
          )}
        </div>
      </section>

      {/* The edition the site features, with the booking band */}
      {cur && (
        <section className="pj-sec pj-cream" aria-labelledby="pjh-now-title">
          <div className="pj-wrap">
            <div className="pjh-now__head">
              <Reveal>
                {open && <p className="pjh-status">Registration is open</p>}
                <h2 id="pjh-now-title" className="pj-h2">
                  The {cur.year}
                  <br />
                  <em>pilgrimage.</em>
                </h2>
              </Reveal>
              <Reveal delay={80}>
                <p className="pj-lead">
                  {cur.destination ?? "Israel"}
                  {cur.departure ? `, departing ${cur.departure}` : ""}. Pastors lead us, and a licensed guide walks with us from
                  place to place. {open ? "A deposit holds your seat." : "Registration for this year has closed."}
                </p>
              </Reveal>
            </div>

            {facts && (
              <Reveal>
                <BookingBand
                  dates={facts.dates.label}
                  departure={facts.departure}
                  price={formatUsd(facts.price)}
                  deposit={formatUsd(facts.deposit)}
                  zelle={facts.zelle}
                  contacts={facts.contacts}
                  registerHref={open ? reg : null}
                />
              </Reveal>
            )}

            <Reveal>
              <p className="pjh-now__more pjh-prose">
                Read about <Link href={editionPath(cur.year)}>the {cur.year} journey</Link>, walk through{" "}
                <Link href={editionPath(cur.year, "itinerary")}>the itinerary</Link> day by day, and look over{" "}
                <Link href={editionPath(cur.year, "travel-tips")}>the travel tips</Link> before you go.
                {cur.flyer && (
                  <>
                    {" "}
                    You can also{" "}
                    <a href={cur.flyer.src} target="_blank" rel="noopener noreferrer">
                      open the {cur.year} flyer<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    .
                  </>
                )}
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {/* Places we walk: photo cards of different sizes */}
      <section className="pj-sec pj-sand" aria-labelledby="pjh-places-title">
        <div className="pj-wrap">
          <Reveal>
            <h2 id="pjh-places-title" className="pj-h2">
              Places
              <br />
              <em>we walk.</em>
            </h2>
            <p className="pj-lead">The road changes a little from year to year. These are the places at the heart of it.</p>
          </Reveal>
          <ul className="pjh-places">
            {places.map((p, i) => (
              <li key={p.name}>
                <Reveal delay={(i % 2) * 90}>
                  <figure className="pjh-place">
                    <div className="pjh-place__img">
                      <Image
                        src={p.src}
                        alt={p.alt}
                        fill
                        sizes="(min-width: 1140px) 660px, (min-width: 761px) 58vw, 90vw"
                        style={p.position ? { objectPosition: p.position } : undefined}
                      />
                    </div>
                    <div className="pjh-place__body">
                      <h3 className="pj-h3">{p.name}</h3>
                      <p>{p.text}</p>
                      <figcaption>
                        <Camera size={16} strokeWidth={2.2} aria-hidden />
                        {p.caption}
                      </figcaption>
                    </div>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What earlier groups brought home */}
      <section className="pj-sec pj-dark" aria-labelledby="pjh-home-title">
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-wrap pjh-home">
          <Reveal>
            <h2 id="pjh-home-title" className="pj-h2">
              What earlier groups
              <br />
              <em>brought home.</em>
            </h2>
            <div className="pjh-prose">
              <p>
                Every year the pilgrims come home with photographs, videos and stories. The photographs from the road are in{" "}
                <Link href="/pilgrimage/gallery">the gallery</Link>. Pilgrims write down what the journey meant to them in{" "}
                <Link href="/pilgrimage/stories">their stories</Link>, and some moments are better watched than read, so there are{" "}
                <Link href="/pilgrimage/videos">videos</Link> too.
              </p>
              <p>
                Every year we have gone, back to 2019, is listed under <Link href="/pilgrimage/past">past pilgrimages</Link>.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} from="scale">
            <div className="pjh-home__photo">
              <Image
                src="/images/pilgrimage/past/baptismal-robes-by-the-river.jpg"
                alt="CACNA pilgrims in white baptismal robes gathered beside the Jordan River on a past pilgrimage"
                fill
                sizes="(min-width: 961px) 540px, 90vw"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <MoreOnPilgrimage />
      <FooterExperience />
      {cur && open && reg && cur.deposit !== undefined && (
        <MobileStickyCta href={reg} label={`Register — ${formatUsd(cur.deposit)} deposit`} external={false} />
      )}
    </main>
  );
}
