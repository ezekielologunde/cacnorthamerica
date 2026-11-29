import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/pilgrimage.css";
import { PastEventBanner } from "@/components/events/PastEventBanner";
import { MobileStickyCta } from "@/components/events/MobileStickyCta";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageNav } from "@/components/pilgrimage/PilgrimageNav";
import { DepartureCountdown } from "@/components/pilgrimage/DepartureCountdown";
import { JourneyPath } from "@/components/pilgrimage/JourneyPath";
import { pilSerif } from "@/components/pilgrimage/serif";
import { Reveal } from "@/components/ui/Reveal";
import Image from "next/image";
import Link from "next/link";
import { specialEvents, PILGRIMAGE_EVENT_ID } from "@/lib/events";
import { editionPath, editionWithFacts, formatUsd, getEdition, openEdition } from "@/lib/pilgrimages";
import { PilgrimageHeroBand } from "@/components/pilgrimage/PilgrimageHeroBand";
import { notFound } from "next/navigation";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }): Promise<Metadata> {
  const edition = getEdition((await params).year);
  if (!edition) return {};
  const e = editionWithFacts(edition.year);
  return {
    title: e ? `Holy Land Pilgrimage — ${e.dates.label} | CACNA Latunde Region` : `Holy Land Pilgrimage ${edition.year} | CACNA Latunde Region`,
    description: e
      ? `CACNA Latunde Region Pilgrimage to the Holy Land, ${e.dates.label}. From ${e.departure}, ${formatUsd(e.price)} per person; ${formatUsd(e.deposit)} deposit. Led by ${e.ministers.filter((m) => m.lead).map((m) => m.name).join(" & ")}.`
      : `The ${edition.year} CACNA Latunde Region Holy Land Pilgrimage, one of the yearly journeys to Israel since 2019.`,
    alternates: { canonical: `${SITE_URL}${editionPath(edition.year)}` },
  };
}

const ev = specialEvents.find((e) => e.id === PILGRIMAGE_EVENT_ID)!;

const included = [
  "Round-trip flights from New York (JFK), airline taxes included as known today",
  "Transfers between the airport and hotels in Israel",
  "4-star hotels",
  "Daily breakfast & dinner",
  "Daily tours with a licensed English-speaking guide and a deluxe bus, operated exclusively for the group",
  "Entrance fees to the sites visited, as per the program",
  "Luggage handling at the airport and hotels in Israel",
];

const notIncluded = [
  "Personal expenses, beverages and lunches",
  "Preassigned seating on the airline",
  "Recommended tips: $10 per person per day for restaurant and hotel staff",
  "Travel insurance: $184 (travelers living in NY or WA are priced by age and trip cost; those living outside the USA, including PR, Hawaii and the Virgin Islands, must buy their own)",
  "Israel entry authorization: about $7–$20, to be completed at least 60 days before departure",
];

const places: { name: string; desc: string; photo?: string; alt?: string; position?: string }[] = [
  {
    name: "Galilee",
    desc: "The lake and shore towns where Jesus called His disciples and taught the crowds.",
    photo: "/images/pilgrimage/past/group-on-a-wooden-boat.jpg",
    alt: "CACNA pilgrims seated on a wooden boat on the Sea of Galilee",
  },
  {
    name: "Jordan River",
    desc: "Baptism in the river where Jesus was baptized by John.",
    photo: "/images/pilgrimage/past/jordan-river-baptism-1.jpg",
    alt: "CACNA pilgrims in white robes being baptized in the Jordan River",
    position: "40% 50%",
  },
  {
    name: "Jerusalem",
    desc: "The Old City, the Mount of Olives, and holy communion at the Garden Tomb.",
    photo: "/images/pilgrimage/past/jerusalem-old-city-panorama.jpg",
    alt: "The Old City of Jerusalem seen from the Mount of Olives",
    position: "50% 70%",
  },
  {
    name: "Bethlehem",
    desc: "The town where He was born.",
  },
  {
    name: "Masada & the Dead Sea",
    desc: "The desert fortress, then a float in the waters at the lowest point on earth.",
    photo: "/images/pilgrimage/past/group-on-the-shore.jpg",
    alt: "CACNA pilgrims in orange shirts on the shore of the Dead Sea",
    position: "50% 55%",
  },
];

const strip = [
  { src: "/images/pilgrimage/gallery-dead-sea.jpg", alt: "CACNA pilgrims in orange shirts and caps on the shore of the Dead Sea" },
  { src: "/images/pilgrimage/gallery-jordan.jpg", alt: "CACNA pilgrims in white baptismal robes beside the Jordan River" },
  { src: "/images/pilgrimage/gallery-jerusalem.jpg", alt: "CACNA pilgrims in yellow shirts resting on a bench in Jerusalem" },
];

export default async function PilgrimageEditionPage({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const { locale, year } = await params;
  setRequestLocale(locale);

  const edition = getEdition(year);
  if (!edition) notFound();
  const e = editionWithFacts(edition.year);
  if (!e) return <PastEditionPage year={edition.year} />;

  // Register calls to action only while this edition takes registrations.
  const isPast = !openEdition(e.year);
  const reg = editionPath(e.year, "register");
  const FLYER = e.flyer.src;
  const price = formatUsd(e.price);
  const deposit = formatUsd(e.deposit);
  const contactNames = e.contacts.map((c) => c.name).join(" or ");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: ev.title,
    description: ev.desc,
    startDate: e.dates.start,
    endDate: e.dates.end,
    // The 2027 trip was moved from November 2026; the registry has no field for that.
    ...(e.year === 2027
      ? { previousStartDate: "2026-11-02", eventStatus: "https://schema.org/EventRescheduled" }
      : { eventStatus: "https://schema.org/EventScheduled" }),
    offers: { "@type": "Offer", price: String(e.price), priceCurrency: "USD", availability: "https://schema.org/InStock", url: `${SITE_URL}${reg}` },
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: `${SITE_URL}${FLYER}`,
    url: `${SITE_URL}${editionPath(e.year)}`,
    location: { "@type": "Place", name: "Israel (departing JFK)", address: { "@type": "PostalAddress", addressCountry: "IL" } },
    organizer: { "@type": "Church", name: SITE.name, url: SITE_URL },
    performer: { "@type": "Church", name: SITE.name, url: SITE_URL },
  };
  return (
    <main id="main-content" className={pilSerif.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Events", path: "/calendar" }, { name: ev.navLabel ?? ev.title, path: "/pilgrimage" }, { name: String(e.year), path: editionPath(e.year) }])).replace(/</g, "\\u003c") }} />
      <Nav heroDark />
      {e.status === "past" && <PastEventBanner />}

      {/* Hero: pilgrims at the Jordan River, graded to dusk */}
      <section className="pil pil-hero mm-hero">
        <Image
          src={e.hero.src}
          alt={e.hero.alt}
          fill
          preload
          sizes="100vw"
          quality={80}
          className="pil-hero-img"
        />
        <div className="pil-hero-dusk" aria-hidden="true" />
        <div className="pil-hero-scrim" aria-hidden="true" />
        <div className="pil-hero-inner">
          <h1 className="pil-serif">Walk where Jesus walked</h1>
          <p className="pil-hero-meta">
            {e.destination}<span aria-hidden="true">·</span>{e.dates.label}<span aria-hidden="true">·</span>A yearly journey since 2019
          </p>
          {!isPast && (
            <div className="pil-hero-actions">
              <Link href={reg} className="pil-btn pil-btn--gold">Register ({deposit} deposit)</Link>
              <a href="#journey" className="pil-btn pil-btn--ghost">See the journey</a>
            </div>
          )}
          <div className="pil-hero-foot">
            <DepartureCountdown />
            <a href="#journey" className="pil-cue" aria-label="Scroll to the journey">
              <span aria-hidden="true">Scroll</span>
              <i aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <PilgrimageNav current="overview" />

      {/* The road to the Holy Land: five stations */}
      <section id="journey" className="pil pil-road-sec" aria-labelledby="journey-title">
        <div className="pil-road-head">
          <h2 id="journey-title" className="pil-serif">The road to the Holy Land</h2>
          <p>From the first conversation to the photos you bring home, the pilgrimage follows one road. Here it is, one station at a time.</p>
        </div>

        <JourneyPath>
          <ol className="pil-stations">
            {/* 1. Discover */}
            <li className="pil-station" id="discover" aria-labelledby="discover-title">
              <span className="pil-marker" aria-hidden="true">1</span>
              <Reveal className="pil-station-head">
                <h2 id="discover-title" className="pil-serif">Discover</h2>
                <p className="pil-station-lead">The CACNA Latunde Region pilgrimage to Israel: a yearly journey since 2019, departing {e.departure} and following the life, death and resurrection of Jesus Christ.</p>
              </Reveal>
              <div className="pil-station-body pil-two">
                <Reveal>
                  <h3 className="pil-h3">Who leads it</h3>
                  <ul className="pil-ministers">
                    {e.ministers.map((m) => (
                      <li key={m.name}>
                        <figure>
                          <Image src={m.photo} alt={`Portrait of ${m.name}`} width={72} height={72} sizes="72px" />
                          <figcaption>
                            <strong>{m.name}</strong>
                            <span>{m.role}</span>
                          </figcaption>
                        </figure>
                      </li>
                    ))}
                  </ul>
                  <div className="pil-flyer">
                    <a href={FLYER} target="_blank" rel="noopener noreferrer" className="pil-flyer-thumb" aria-label={`View the ${e.year} pilgrimage flyer full size (opens in a new tab)`}>
                      <Image src={FLYER} alt={e.flyer.alt} width={e.flyer.width} height={e.flyer.height} sizes="112px" style={{ width: "100%", height: "auto", display: "block" }} />
                    </a>
                    <div>
                      <h3 className="pil-h3" style={{ marginBottom: 0 }}>The {e.year} flyer</h3>
                      <div className="pil-flyer-links">
                        <a href={FLYER} target="_blank" rel="noopener noreferrer" className="pil-link">View<span className="sr-only"> the flyer (opens in a new tab)</span></a>
                        <a href={FLYER} download={`CACNA-Holy-Land-Pilgrimage-${e.year}-flyer.jpg`} className="pil-link">Download<span className="sr-only"> the flyer</span></a>
                      </div>
                    </div>
                  </div>
                </Reveal>
                <Reveal delay={90}>
                  <figure className="pil-discover-photo">
                    <Image src="/images/pilgrimage/past/group-among-ancient-ruins.jpg" alt="A large group of CACNA pilgrims in caps posing among ancient stone ruins" fill sizes="(max-width: 900px) 100vw, 560px" className="pil-photo" />
                  </figure>
                  <p className="pil-caption">Pilgrims among ancient ruins on a past CACNA pilgrimage.</p>
                </Reveal>
              </div>
            </li>

            {/* 2. Prepare */}
            <li className="pil-station" id="prepare" aria-labelledby="prepare-title">
              <span className="pil-marker" aria-hidden="true">2</span>
              <Reveal className="pil-station-head">
                <h2 id="prepare-title" className="pil-serif">Prepare</h2>
                <p className="pil-station-lead">One price from JFK covers the flights, hotels, guide and sites. Here is what it includes, and what to budget for yourself.</p>
              </Reveal>
              <div className="pil-station-body">
                <Reveal>
                  <div className="pil-price">
                    <p className="pil-price-big pil-serif">{price}</p>
                    <p>Per person, departing {e.departure}. <strong>{deposit} deposit</strong> holds your place and is due now.</p>
                  </div>
                </Reveal>
                <div className="pil-two">
                  <Reveal>
                    <h3 className="pil-h3">What&apos;s included</h3>
                    <ul className="pil-list">
                      {included.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </Reveal>
                  <Reveal delay={90}>
                    <div className="pil-notinc">
                      <h3 className="pil-h3">Not included</h3>
                      <ul className="pil-list pil-list--not">
                        {notIncluded.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                    <Link href={editionPath(e.year, "travel-tips")} className="pil-link" style={{ marginTop: 12 }}>Read the travel tips &amp; FAQ</Link>
                  </Reveal>
                </div>
              </div>
            </li>

            {/* 3. Register */}
            <li className="pil-station" id="register" aria-labelledby="register-title">
              <span className="pil-marker" aria-hidden="true">3</span>
              <Reveal className="pil-station-head">
                <h2 id="register-title" className="pil-serif">Register</h2>
                <p className="pil-station-lead">A {deposit} deposit by Zelle reserves your seat. Three steps and you are on the road.</p>
              </Reveal>
              <div className="pil-station-body pil-two">
                <Reveal>
                  <ol className="pil-steps">
                    <li><span>Fill in the registration form for each traveller.</span></li>
                    <li><span>Send the <strong>{deposit} deposit by Zelle</strong> to {e.zelle}.</span></li>
                    <li><span>Send your payment confirmation to {contactNames}.</span></li>
                  </ol>
                  {!isPast && <Link href={reg} className="pil-btn pil-btn--sea">Go to the registration form</Link>}
                </Reveal>
                <Reveal delay={90}>
                  <div className="pil-pay">
                    <div>
                      <h3>Zelle Transfer</h3>
                      <p className="pil-num">{e.zelle}</p>
                    </div>
                    <div>
                      <h3>Truist Bank — Wire / Transfer</h3>
                      <p>Routing: <span className="pil-num">055003308</span></p>
                      <p>Account: <span className="pil-num">1210006673307</span></p>
                    </div>
                    <div>
                      <p style={{ marginBottom: 12 }}>Send all payment confirmations to {contactNames}.</p>
                      <div className="pil-contacts">
                        {e.contacts.map((c) => (
                          <a key={c.phone} href={`tel:${c.phone}`} className="pil-contact">
                            <span>{c.name}</span>
                            <strong>{c.display}</strong>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            </li>

            {/* 4. Walk */}
            <li className="pil-station" id="walk" aria-labelledby="walk-title">
              <span className="pil-marker" aria-hidden="true">4</span>
              <Reveal className="pil-station-head">
                <h2 id="walk-title" className="pil-serif">Walk</h2>
                <p className="pil-station-lead">From the Sea of Galilee to Jerusalem, on the ground the Gospels describe.</p>
              </Reveal>
              <div className="pil-station-body">
                <div className="pil-places">
                  {places.map((p, i) => (
                    <Reveal key={p.name} delay={i * 70} className="pil-place" style={p.photo ? undefined : { background: "var(--pil-sea)" }}>
                      {p.photo && (
                        <Image src={p.photo} alt={p.alt ?? ""} fill sizes={i === 0 ? "(max-width: 900px) 100vw, 760px" : "(max-width: 900px) 100vw, 380px"} className="pil-photo" style={p.position ? { objectPosition: p.position } : undefined} />
                      )}
                      <div>
                        <h3 className="pil-serif">{p.name}</h3>
                        <p>{p.desc}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
                <Link href={editionPath(e.year, "itinerary")} className="pil-btn pil-btn--olive">See the day-by-day itinerary</Link>
              </div>
            </li>

            {/* 5. Remember */}
            <li className="pil-station" id="remember" aria-labelledby="remember-title">
              <span className="pil-marker" aria-hidden="true">5</span>
              <Reveal className="pil-station-head">
                <h2 id="remember-title" className="pil-serif">Remember</h2>
                <p className="pil-station-lead">Every year the pilgrims come home with photos, videos and stories. See what earlier groups brought back.</p>
              </Reveal>
              <div className="pil-station-body">
                <Reveal>
                  <div className="pil-strip">
                    {strip.map((g, i) => (
                      <Link key={g.src} href="/pilgrimage/gallery" aria-label={i === 0 ? "Open the photo gallery" : undefined} tabIndex={i === 0 ? undefined : -1}>
                        <Image src={g.src} alt={g.alt} fill sizes={i === 0 ? "(max-width: 900px) 100vw, 480px" : "(max-width: 900px) 50vw, 340px"} className="pil-photo" />
                      </Link>
                    ))}
                  </div>
                </Reveal>
                <div className="pil-more">
                  <Link href="/pilgrimage/gallery" className="pil-btn pil-btn--olive">Photo gallery</Link>
                  <Link href="/pilgrimage/stories" className="pil-btn pil-btn--sea">Pilgrim stories</Link>
                  <Link href="/pilgrimage/videos" className="pil-btn pil-btn--sea">Videos</Link>
                </div>
              </div>
            </li>
          </ol>
        </JourneyPath>
      </section>

      {/* Close */}
      {!isPast && (
        <section className="pil pil-close" aria-labelledby="close-title">
          <div className="pil-close-inner">
            <h2 id="close-title" className="pil-serif">Come and see.</h2>
            <div>
              <p>Seats are limited. Send your {deposit} deposit and register to hold your place on the {e.dates.label} pilgrimage.</p>
              <Link href={reg} className="pil-btn pil-btn--gold">Register ({deposit} deposit)</Link>
            </div>
          </div>
        </section>
      )}

      <FooterExperience />
      {!isPast && <MobileStickyCta href={reg} label={`Register — ${deposit} deposit`} external={false} />}
    </main>
  );
}

/** A past year with no trip facts recorded in lib/pilgrimages.ts. */
function PastEditionPage({ year }: { year: number }) {
  return (
    <main id="main-content">
      <Nav heroDark />
      <PilgrimageHeroBand
        title={`Holy Land Pilgrimage ${year}`}
        image="/images/pilgrimage/past/group-among-ancient-ruins.jpg"
        imageAlt="A large group of CACNA pilgrims in caps posing among ancient stone ruins"
        intro={<>One of the CACNA Latunde Region&apos;s yearly journeys to the Holy Land, held every year since 2019.</>}
      />
      <section className="pil mm-sec" style={{ background: "var(--cream)", padding: "clamp(48px,6vw,80px) clamp(20px,5vw,64px)" }}>
        <div className="pil-more" style={{ maxWidth: 960, margin: "0 auto" }}>
          <Link href="/pilgrimage/gallery" className="pil-btn pil-btn--olive">Photo gallery</Link>
          <Link href="/pilgrimage/stories" className="pil-btn pil-btn--sea">Pilgrim stories</Link>
          <Link href="/pilgrimage/videos" className="pil-btn pil-btn--sea">Videos</Link>
          <Link href="/pilgrimage/past" className="pil-btn pil-btn--sea">Past pilgrimages</Link>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
