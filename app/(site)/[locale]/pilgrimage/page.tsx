import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "@/components/pilgrimage/journey/colour.css";
import "./hub.css";
import "./videos/videos.css";
import { MobileStickyCta } from "@/components/events/MobileStickyCta";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { Ticket } from "@/components/pilgrimage/journey/Ticket";
import { ZelleCard } from "@/components/pilgrimage/journey/ZelleCard";
import { PhotoMarquee } from "@/components/pilgrimage/journey/PhotoMarquee";
import { HUB_HERO_COLUMNS, HUB_MOSAIC, HUB_STRIP, PHOTOS, type TripPhoto } from "@/components/pilgrimage/journey/photos";
import { MoreOnPilgrimage } from "./MoreOnPilgrimage";
import { PilgrimageVideoEmbed } from "@/components/pilgrimage/PilgrimageVideoEmbed";
import { publishedVideos } from "@/lib/pilgrimageVideos";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { currentEdition, editionPath, editionWithFacts, formatUsd, pastEditions } from "@/lib/pilgrimages";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

// The evergreen front door of the pilgrimage, the address printed on flyers.
// It speaks for the yearly tradition (since 2014) and features whichever
// edition lib/pilgrimages.ts marks current; nothing here names a year by hand.
// Same look as the edition page: colour.css (.pjc) plus ./hub.css (.pjh-*).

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
    description: `Every year since 2014 the CACNA Latunde Region walks the places of the Gospel together in the Holy Land.${next}`,
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

// The big photo cards on the light band near the end of the page. The photos
// are not tagged by year, so none sits under a year.
const onward: { title: string; text: string; href: string; photo: TripPhoto }[] = [
  { title: "Past pilgrimages", text: "Every year we have gone, back to 2014.", href: "/pilgrimage/past", photo: PHOTOS.ruins },
  { title: "Photo gallery", text: "The photographs pilgrims bring home from the road.", href: "/pilgrimage/gallery", photo: PHOTOS.terrace },
  { title: "Pilgrim stories", text: "What the journey meant, in the pilgrims' own words.", href: "/pilgrimage/stories", photo: PHOTOS.robes },
  { title: "Videos", text: "Some moments are better watched than read.", href: "/pilgrimage/videos", photo: PHOTOS.boat },
];

export default async function PilgrimagePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const cur = currentEdition();
  const open = cur?.registrationOpen === true;
  const facts = cur ? editionWithFacts(cur.year) : undefined;
  const reg = cur ? editionPath(cur.year, "register") : null;
  const years = [...(cur ? [cur.year] : []), ...pastEditions().map((e) => e.year)].sort((a, b) => a - b);
  const feature = PHOTOS.baptism2;
  const videos = publishedVideos().slice(0, 2);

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
    <main id="main-content" className="pjc">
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

      {/* Hero: the headline on solid ink, past pilgrims' photos drifting beside it */}
      <section className="pjc-hero" aria-labelledby="pjh-title">
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--red" aria-hidden />
        <div className="pjc-hero__grid">
          <div className="pjc-hero__text">
            <Link href="/calendar" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> Events
            </Link>
            <h1 id="pjh-title">
              <RevealText immediate>Every year,</RevealText>
              <br />
              <RevealText immediate delay={0.12} className="pjc-hero__accent">the Holy Land.</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pjc-hero__lead">
                Since 2014 the CACNA Latunde Region has gone on pilgrimage together as a church family: down into the Jordan where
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
          <div className="pjc-hero__media">
            <PhotoMarquee columns={HUB_HERO_COLUMNS} label="Photos from past pilgrimages" />
          </div>
        </div>
      </section>

      {/* The featured edition as a boarding pass, overlapping the hero's bottom edge */}
      {facts && (
        <section className="pj-sec pjt-sec" aria-label={`Booking the ${facts.year} pilgrimage`}>
          <div className="pj-wrap">
            <Ticket
              year={facts.year}
              dates={facts.dates.label}
              start={facts.dates.start}
              end={facts.dates.end}
              departure={facts.departure}
              destination={facts.destination}
              price={formatUsd(facts.price)}
              deposit={formatUsd(facts.deposit)}
              zelle={facts.zelle}
              registerHref={open ? reg : null}
            />
            {open && <ZelleCard address={facts.zelle} deposit={formatUsd(facts.deposit)} />}
          </div>
        </section>
      )}

      {/* The featured edition: one big photo card */}
      {cur && (
        <section className="pj-sec pj-cream pjh-feature-sec" aria-labelledby="pjh-now-title">
          <div className="pj-wrap">
            <Reveal>
              <article className="pjh-feature">
                <div className="pjh-feature__img">
                  <Image src={feature.src} alt={feature.alt} fill sizes="(min-width: 900px) 600px, 100vw" style={{ objectPosition: feature.position }} />
                </div>
                <div className="pjh-feature__body">
                  {open && <p className="pjh-pill">Registration is open</p>}
                  <h2 id="pjh-now-title" className="pj-h2">
                    The {cur.year} <em>pilgrimage.</em>
                  </h2>
                  <p className="pj-lead">
                    {cur.destination ?? "Israel"}
                    {cur.departure ? `, departing ${cur.departure}` : ""}. Pastors lead us, and a licensed guide walks with us from
                    place to place. {open ? "A deposit holds your seat." : "Registration for this year has closed."}
                  </p>
                  <div className="pjh-feature__actions">
                    {open && reg && <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register</Link>}
                    <Link href={editionPath(cur.year)} className="pj-btn pj-btn--line press">The {cur.year} journey</Link>
                  </div>
                  <ul className="pjh-feature__links">
                    <li><Link href={editionPath(cur.year, "itinerary")} className="pj-link">The itinerary, day by day</Link></li>
                    <li><Link href={editionPath(cur.year, "travel-tips")} className="pj-link">Travel tips &amp; FAQ</Link></li>
                    {cur.flyer && (
                      <li>
                        <a href={cur.flyer.src} target="_blank" rel="noopener noreferrer" className="pj-link">
                          The {cur.year} flyer<span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              </article>
            </Reveal>
          </div>
        </section>
      )}

      {/* The flyer and the videos, up front: what people share and what people watch */}
      {(cur?.flyer || videos.length > 0) && (
        <section className="pj-sec pj-sand pjh-watch-sec" aria-labelledby="pjh-watch-title">
          <div className="pj-wrap">
            <Reveal>
              <h2 id="pjh-watch-title" className="pj-h2">
                See it. <em>Share it.</em>
              </h2>
              <p className="pj-lead">
                The flyer to pass along, and two videos from the road. Each video loads from YouTube only when you press play.
              </p>
            </Reveal>
            <div className="pjh-watch">
              {cur?.flyer && (
                <figure className="pjh-flyer">
                  <a href={cur.flyer.src} target="_blank" rel="noopener noreferrer" className="pjh-flyer__link">
                    <Image
                      src={cur.flyer.src}
                      alt={cur.flyer.alt}
                      width={cur.flyer.width}
                      height={cur.flyer.height}
                      sizes="(min-width: 900px) 380px, 80vw"
                      className="pjh-flyer__img"
                    />
                    <span className="sr-only"> (opens the full flyer in a new tab)</span>
                  </a>
                  <figcaption>
                    The {cur.year} flyer.{" "}
                    <a href={cur.flyer.src} download className="pj-link">Download it</a>
                  </figcaption>
                </figure>
              )}
              {videos.length > 0 && (
                <ul className="pjh-videos">
                  {videos.map((v) => (
                    <li key={v.youtubeId} className="pjh-video">
                      <PilgrimageVideoEmbed youtubeId={v.youtubeId} title={v.title} />
                      <h3 className="pjh-video__title">{v.title}</h3>
                      <p className="pjh-video__text">{v.description}</p>
                    </li>
                  ))}
                  <li className="pjh-videos__all">
                    <Link href="/pilgrimage/videos" className="pj-link">All pilgrimage videos</Link>
                  </li>
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* A long strip of past pilgrims' photos */}
      <section className="pj-sec pj-dark" aria-labelledby="pjh-strip-title">
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-wrap">
          <div className="pjc-strip-head">
            <h2 id="pjh-strip-title" className="pj-h2">A church family <em>on the road.</em></h2>
            <p className="pj-lead">Pilgrims from the CACNA Latunde Region on past journeys to the Holy Land.</p>
          </div>
          <PhotoMarquee photos={HUB_STRIP} label="Photo strip from past pilgrimages" />
        </div>
      </section>

      {/* The tradition: every year since 2014 */}
      <section className="pj-sec pj-sand" aria-labelledby="pjh-since-title">
        <div className="pj-wrap pjh-since">
          <Reveal>
            <p className="pjh-since__num" aria-hidden>2014</p>
            <h2 id="pjh-since-title" className="pj-h2">
              Every year <em>since 2014.</em>
            </h2>
            <p className="pj-lead">
              The pilgrimage is a yearly journey for the region. Each year a new group goes down to the Jordan, out on the Sea of
              Galilee and up to Jerusalem, with pastors to lead and a licensed guide to walk with us.
            </p>
          </Reveal>
          <ol className="pjh-since__years" aria-label="Pilgrimage years">
            {years.map((y) => (
              <li key={y}>
                <Link href={editionPath(y)} className={cur && y === cur.year ? "is-current" : undefined}>
                  <span className="sr-only">The </span>
                  {y}
                  <span className="sr-only"> pilgrimage</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Life on the pilgrimage: a mosaic from the gallery */}
      <section className="pj-sec pj-dark" aria-labelledby="pjh-life-title">
        <div className="pj-hero__glow pj-hero__glow--red" aria-hidden />
        <div className="pj-wrap">
          <div className="pjc-sec-head">
            <Reveal>
              <h2 id="pjh-life-title" className="pj-h2">Life on <em>the pilgrimage.</em></h2>
              <p className="pj-lead">Prayer in the river, the whole group on the steps, our coach with the church&apos;s name in the window: moments from past years.</p>
            </Reveal>
            <Link href="/pilgrimage/gallery" className="pj-btn pj-btn--gold press">See the photo gallery</Link>
          </div>
          <ul className="pjc-mosaic">
            {HUB_MOSAIC.map((p, i) => (
              <li key={p.src} className={p.portrait && i > 0 ? "is-tall" : undefined}>
                <figure>
                  <Image src={p.src} alt={p.alt} fill loading="lazy" sizes={i === 0 ? "(min-width: 900px) 560px, 100vw" : "(min-width: 900px) 280px, 50vw"} style={p.position ? { objectPosition: p.position } : undefined} />
                  <figcaption>{p.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What earlier groups brought home: big photo cards on a light band */}
      <section className="pj-sec pj-cream" aria-labelledby="pjh-home-title">
        <div className="pj-wrap">
          <Reveal>
            <h2 id="pjh-home-title" className="pj-h2">
              What earlier groups <em>brought home.</em>
            </h2>
            <p className="pj-lead">Photographs, stories and videos from the road, and every year we have gone.</p>
          </Reveal>
          <ul className="pjh-cards">
            {onward.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="pjh-card">
                  <span className="pjh-card__img">
                    <Image src={c.photo.src} alt="" fill loading="lazy" sizes="(min-width: 900px) 540px, 100vw" style={c.photo.position ? { objectPosition: c.photo.position } : undefined} />
                  </span>
                  <span className="pjh-card__body">
                    <strong className="pjh-card__title">{c.title}</strong>
                    <span>{c.text}</span>
                  </span>
                  <span className="pjh-card__go" aria-hidden><ArrowRight size={20} strokeWidth={2.5} /></span>
                </Link>
              </li>
            ))}
          </ul>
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
