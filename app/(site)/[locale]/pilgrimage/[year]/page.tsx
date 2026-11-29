import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "@/components/pilgrimage/journey/colour.css";
import { PastEventBanner } from "@/components/events/PastEventBanner";
import { MobileStickyCta } from "@/components/events/MobileStickyCta";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { BookingBand, ZelleCopy } from "@/components/pilgrimage/journey/BookingBand";
import { DatesBlock } from "@/components/pilgrimage/journey/DatesBlock";
import { JourneyLine } from "@/components/pilgrimage/journey/JourneyLine";
import { PhotoMarquee } from "@/components/pilgrimage/journey/PhotoMarquee";
import { EDITION_HERO_COLUMNS, EDITION_MOSAIC, EDITION_STRIP, PHOTOS, type TripPhoto } from "@/components/pilgrimage/journey/photos";
import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Download, ExternalLink, Flag, Info, MapPin, Phone, X } from "lucide-react";
import { specialEvents, PILGRIMAGE_EVENT_ID } from "@/lib/events";
import { currentEdition, editionPath, editionWithFacts, formatUsd, getEdition, openEdition } from "@/lib/pilgrimages";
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

// The places the road passes through, in the order the page walks them.
// Each stop's extra photos show only that place (signs in the photos name it).
const stops: { id: string; name: string; text: string[]; photo: { src: string; alt: string; position?: string }; more: TripPhoto[] }[] = [
  {
    id: "jordan",
    name: "The Jordan River",
    text: ["At Yardenit, the baptism site on the Jordan, we go down into the river where Jesus was baptized by John."],
    photo: { src: "/images/pilgrimage/past/jordan-river-baptism-2.jpg", alt: "CACNA pilgrims in white robes being baptized in the Jordan River" },
    more: [PHOTOS.yardenit, PHOTOS.baptism1],
  },
  {
    id: "galilee",
    name: "Galilee",
    text: ["The lake and shore towns where Jesus called His disciples and taught the crowds: a boat ride on the Sea of Galilee, the ancient boat at Ginosar, the Mount of Beatitudes, Tabgha and Capernaum."],
    photo: { src: "/images/pilgrimage/past/group-on-a-wooden-boat.jpg", alt: "CACNA pilgrims seated on a wooden boat on the Sea of Galilee" },
    more: [PHOTOS.boatSign, PHOTOS.capernaum],
  },
  {
    id: "jerusalem",
    name: "Jerusalem and Bethlehem",
    text: [
      "The Old City from the Mount of Olives, the Garden of Gethsemane, the Upper Room on Mount Zion and the Western Wall. We walk the Via Dolorosa and its Stations of the Cross, and share communion at the Garden Tomb.",
      "One day takes us over to Bethlehem, to the Church of the Nativity and Shepherds' Field.",
    ],
    photo: { src: "/images/pilgrimage/past/jerusalem-old-city-panorama.jpg", alt: "The Old City of Jerusalem seen from the Mount of Olives", position: "50% 68%" },
    more: [PHOTOS.allNations, PHOTOS.jerusalemBench],
  },
  {
    id: "deadsea",
    name: "Masada and the Dead Sea",
    text: ["Past the Qumran viewpoint, up to the desert fortress of Masada by cable car, then a float in the waters at the lowest point on earth."],
    photo: { src: "/images/pilgrimage/past/group-on-the-shore.jpg", alt: "CACNA pilgrims in orange shirts on the shore of the Dead Sea", position: "50% 55%" },
    more: [PHOTOS.deadSeaGroup],
  },
];

const roleLine = { "Led by": "Leads the pilgrimage", "Directed by": "Directs the pilgrimage" } as const;

/** A strip that blends one band's colour into the next (decoration only). */
function Flow({ from, via, to }: { from: string; via?: string; to: string }) {
  const style: CSSProperties = { background: `linear-gradient(to bottom, ${[from, via, to].filter(Boolean).join(", ")})` };
  return <div className="pjc-flow" style={style} aria-hidden />;
}
const SAND = "var(--pjc-sand)";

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
  const isOpen = Boolean(openEdition(e.year));
  const reg = editionPath(e.year, "register");
  const FLYER = e.flyer.src;
  const price = formatUsd(e.price);
  const deposit = formatUsd(e.deposit);
  const contactNames = e.contacts.map((c) => c.name).join(" or ");
  const leaders = e.ministers.filter((m) => m.lead);
  const directors = e.ministers.filter((m) => !m.lead);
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
    location: { "@type": "Place", name: `${e.destination} (departing JFK)`, address: { "@type": "PostalAddress", addressCountry: "IL" } },
    organizer: { "@type": "Church", name: SITE.name, url: SITE_URL },
    performer: { "@type": "Church", name: SITE.name, url: SITE_URL },
  };

  return (
    <main id="main-content" className="pjc">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Events", path: "/calendar" }, { name: ev.navLabel ?? ev.title, path: "/pilgrimage" }, { name: String(e.year), path: editionPath(e.year) }])).replace(/</g, "\\u003c") }} />
      <Nav heroDark />
      {e.status === "past" && <PastEventBanner />}

      {/* Hero: the headline on solid blue, past pilgrims' photos drifting beside it */}
      <section className="pjc-hero pjc-blue" aria-labelledby="pj-title">
        <div className="pjc-hero__grid">
          <div className="pjc-hero__text">
            <Link href="/pilgrimage" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The pilgrimage
            </Link>
            <h1 id="pj-title">
              <RevealText immediate>Holy Land</RevealText>
              <br />
              <RevealText immediate delay={0.12} className="pjc-hero__accent">Pilgrimage</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pjc-hero__lead">
                Every year since 2019 the CACNA Latunde Region has gone on pilgrimage to the Holy Land. In {e.year} we go again: into the river where Jesus was baptized, out on the Sea of Galilee, up to Jerusalem, and down to the Dead Sea.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="pj-hero__actions">
                {isOpen && (
                  <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register ({deposit} deposit)</Link>
                )}
                <a href="#the-road" className="pj-btn pj-btn--ghost press">See the journey</a>
              </div>
            </Reveal>
          </div>
          <div className="pjc-hero__media">
            <PhotoMarquee columns={EDITION_HERO_COLUMNS} label="Photos from past pilgrimages" />
          </div>
        </div>
      </section>
      <Flow from="var(--blue)" via="var(--ember)" to="var(--gold)" />

      {/* The dates, in full colour, on gold */}
      <section className="pj-sec pjc-gold pjc-dates-sec" aria-labelledby="pj-dates-title">
        <div className="pj-wrap">
          <div className="pjc-dates-head">
            <h2 id="pj-dates-title" className="pj-h2">{e.dates.label}</h2>
            <p>From {e.departure}, to {e.destination} only.</p>
          </div>
          <Reveal>
            <DatesBlock start={e.dates.start} end={e.dates.end} year={e.year} destination={e.destination} departure={e.departure} />
          </Reveal>
        </div>
      </section>
      <Flow from="var(--gold)" to="var(--cream)" />

      {/* The booking facts in one band */}
      <section className="pj-sec pj-cream" aria-label={`Booking the ${e.year} pilgrimage`}>
        <div className="pj-wrap">
          <Reveal>
            <BookingBand
              dates={e.dates.label}
              departure={e.departure}
              price={price}
              deposit={deposit}
              zelle={e.zelle}
              contacts={e.contacts}
              registerHref={isOpen ? reg : null}
            />
          </Reveal>
        </div>
      </section>
      <Flow from="var(--cream)" to="var(--ember)" />

      {/* A long strip of past pilgrims' photos */}
      <section className="pj-sec pjc-ember pjc-strip-sec" aria-labelledby="pj-strip-title">
        <div className="pj-wrap">
          <h2 id="pj-strip-title" className="pj-h2">On the road <em>together.</em></h2>
          <p className="pj-lead">Pilgrims from the CACNA Latunde Region on past journeys to the Holy Land.</p>
          <PhotoMarquee photos={EDITION_STRIP} label="Photo strip from past pilgrimages" />
        </div>
      </section>
      <Flow from="var(--ember)" to={SAND} />

      {/* The road: four places on a gold dashed line, drawn as you scroll */}
      <section id="the-road" className="pj-sec pj-sand" aria-labelledby="pj-road-title">
        <div className="pj-wrap">
          <div className="pj-road-head">
            <Reveal>
              <h2 id="pj-road-title" className="pj-h2">From the river<br /><em>to the salt sea.</em></h2>
              <p className="pj-lead">The road the {e.year} pilgrims will walk, place by place.</p>
            </Reveal>
            <Reveal delay={100}>
              <p className="pj-note"><Info size={17} strokeWidth={2.2} aria-hidden />A sample plan: our travel agent confirms the final day-by-day itinerary.</p>
              <Link href={editionPath(e.year, "itinerary")} className="pj-link">The day-by-day plan</Link>
            </Reveal>
          </div>

          <JourneyLine>
            <ol className="pj-stops">
              {stops.map((s, i) => (
                <li key={s.id} className="pj-stop">
                  <span className="pj-pin" data-pj-pin aria-hidden>
                    <MapPin size={22} strokeWidth={2.4} />
                  </span>
                  <Reveal className="pj-stop__card" from={i % 2 ? "left" : "right"}>
                    <article className="pj-card" aria-labelledby={`pj-stop-${s.id}`}>
                      <div className="pj-card__img">
                        <Image src={s.photo.src} alt={s.photo.alt} fill sizes="(min-width: 761px) 520px, 90vw" style={s.photo.position ? { objectPosition: s.photo.position } : undefined} />
                      </div>
                      <div className="pj-card__body">
                        <h3 id={`pj-stop-${s.id}`} className="pj-h3">{s.name}</h3>
                        {s.text.map((t) => <p key={t}>{t}</p>)}
                        <ul className="pjc-thumbs">
                          {s.more.map((p) => (
                            <li key={p.src}>
                              <Image src={p.src} alt={p.alt} fill loading="lazy" sizes="(min-width: 761px) 250px, 42vw" style={p.position ? { objectPosition: p.position } : undefined} />
                            </li>
                          ))}
                        </ul>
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
                  <h3 className="pj-h3">Your seat on the road</h3>
                  <p>A {deposit} deposit by Zelle holds your seat on the {e.dates.label} pilgrimage. Register each traveller, then send the deposit.</p>
                  <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register</Link>
                </>
              ) : (
                <>
                  <h3 className="pj-h3">This road is walked</h3>
                  <p>Registration for the {e.year} pilgrimage has closed. The photos and stories pilgrims bring home are in the gallery.</p>
                  <Link href="/pilgrimage/gallery" className="pj-btn pj-btn--line press">See the gallery</Link>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>
      <Flow from={SAND} via="var(--red)" to="var(--red-deep)" />

      {/* Life on the pilgrimage: a mosaic from the gallery */}
      <section className="pj-sec pjc-reddeep" aria-labelledby="pj-life-title">
        <div className="pj-wrap">
          <div className="pjc-mosaic-head">
            <Reveal>
              <h2 id="pj-life-title" className="pj-h2">Life on <em>the pilgrimage.</em></h2>
              <p className="pj-lead">Prayer by the river, listening to the guide, matching shirts and the tour coaches: a few moments from past years.</p>
            </Reveal>
            <Link href="/pilgrimage/gallery" className="pj-btn pj-btn--gold press">See the photo gallery</Link>
          </div>
          <ul className="pjc-mosaic">
            {EDITION_MOSAIC.map((p) => (
              <li key={p.src} className={p.portrait ? "is-tall" : undefined}>
                <figure>
                  <Image src={p.src} alt={p.alt} fill loading="lazy" sizes="(min-width: 761px) 280px, 50vw" style={p.position ? { objectPosition: p.position } : undefined} />
                  <figcaption>{p.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {isOpen && (
        <>
          <Flow from="var(--red-deep)" to="var(--blue)" />
          {/* How to register, in three steps */}
          <section className="pj-sec pjc-blue" aria-labelledby="pj-how-title">
            <div className="pj-wrap">
              <Reveal>
                <h2 id="pj-how-title" className="pj-h2">How to <em>register.</em></h2>
                <p className="pj-lead">Three steps for each traveller. {price} per person; the {deposit} deposit is due now.</p>
              </Reveal>
              <ol className="pjc-reg-steps">
                <li><strong>Fill in the form</strong>Fill in the registration form for each traveller.</li>
                <li><strong>Send the deposit</strong>Send the {deposit} deposit by Zelle to {e.zelle}.</li>
                <li><strong>Send your confirmation</strong>Send your payment confirmation to {contactNames}.</li>
              </ol>
              <div className="pjc-reg-actions">
                <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register</Link>
                <Link href={editionPath(e.year, "travel-tips")} className="pj-btn pj-btn--ghost press">Travel tips &amp; FAQ</Link>
              </div>
            </div>
          </section>
        </>
      )}
      <Flow from={isOpen ? "var(--blue)" : "var(--red-deep)"} to="var(--cream)" />

      {/* Before you go: what the price covers, paying, the flyer */}
      <section className="pj-sec pj-cream" aria-labelledby="pj-before-title">
        <div className="pj-wrap">
          <Reveal>
            <h2 id="pj-before-title" className="pj-h2">Before you go.</h2>
            <p className="pj-lead" style={{ marginBottom: "clamp(28px,4vw,40px)" }}>
              <strong className="pj-nums" style={{ color: "var(--ink)" }}>{price}</strong> per person, departing {e.departure}. A <strong className="pj-nums" style={{ color: "var(--ink)" }}>{deposit}</strong> deposit holds your place and is due now.
            </p>
          </Reveal>

          <div className="pj-two">
            <Reveal>
              <div className="pj-box" style={{ height: "100%" }}>
                <h3 className="pj-h3">What&apos;s included</h3>
                <ul className="pj-list pj-list--yes">
                  {included.map((item) => <li key={item}><Check size={18} strokeWidth={2.6} aria-hidden />{item}</li>)}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="pj-box" style={{ height: "100%" }}>
                <h3 className="pj-h3">Not included</h3>
                <ul className="pj-list pj-list--no">
                  {notIncluded.map((item) => <li key={item}><X size={18} strokeWidth={2.6} aria-hidden />{item}</li>)}
                </ul>
                <Link href={editionPath(e.year, "travel-tips")} className="pj-link" style={{ marginTop: 10 }}>Read the travel tips &amp; FAQ</Link>
              </div>
            </Reveal>
          </div>

          <div className="pj-pay">
            <Reveal>
              <div className="pj-box" style={{ height: "100%" }}>
                <h3 className="pj-h3">Paying</h3>
                <ol className="pj-steps">
                  <li>Fill in the registration form for each traveller.</li>
                  <li>Send the <strong>{deposit} deposit by Zelle</strong> to {e.zelle}.</li>
                  <li>Send your payment confirmation to {contactNames}.</li>
                </ol>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="pj-box">
                <div className="pj-pay__part">
                  <h4 className="pj-pay__title">Zelle transfer</h4>
                  <ZelleCopy value={e.zelle} />
                </div>
                <div className="pj-pay__part">
                  <h4 className="pj-pay__title">Truist Bank — wire / transfer</h4>
                  <dl className="pj-wire">
                    <dt>Routing</dt>
                    <dd className="pj-nums">055003308</dd>
                    <dt>Account</dt>
                    <dd className="pj-nums">1210006673307</dd>
                  </dl>
                </div>
                <p className="pj-pay__part" style={{ margin: 0, fontSize: 14.5, color: "var(--ink-soft)" }}>Send all payment confirmations to {contactNames}.</p>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <div className="pj-box pj-flyer">
              <div className="pj-flyer__img">
                <Image src={FLYER} alt={e.flyer.alt} width={e.flyer.width} height={e.flyer.height} sizes="260px" />
              </div>
              <div>
                <h3 className="pj-h3">The {e.year} flyer</h3>
                <p className="pj-lead" style={{ fontSize: 15.5 }}>Share it with family and your assembly: the dates, the price and who leads us, on one page.</p>
                <div className="pj-flyer__links">
                  <a href={FLYER} target="_blank" rel="noopener noreferrer" className="pj-btn pj-btn--line press">
                    <ExternalLink size={16} strokeWidth={2.2} aria-hidden /> View<span className="sr-only"> the flyer full size (opens in a new tab)</span>
                  </a>
                  <a href={FLYER} download={`CACNA-Holy-Land-Pilgrimage-${e.year}-flyer.jpg`} className="pj-btn pj-btn--line press">
                    <Download size={16} strokeWidth={2.2} aria-hidden /> Download<span className="sr-only"> the flyer</span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Who leads us */}
      <section className="pj-sec pj-dark" aria-labelledby="pj-lead-title">
        <div className="pj-wrap" style={{ textAlign: "center" }}>
          <Reveal>
            <h2 id="pj-lead-title" className="pj-h2">Who leads us.</h2>
            <p className="pj-lead" style={{ margin: "0 auto" }}>Two ministers lead the pilgrimage and two direct it.</p>
          </Reveal>
          <ul className="pj-ministers">
            {[...leaders, ...directors].map((m, i) => (
              <li key={m.name} className={m.lead ? "pj-minister pj-minister--lead" : "pj-minister"}>
                <Reveal delay={i * 70}>
                  <div className="pj-minister__photo">
                    <Image src={m.photo} alt={`Portrait of ${m.name}`} fill sizes={m.lead ? "232px" : "168px"} />
                  </div>
                  <h3>{m.name}</h3>
                  <p>{roleLine[m.role]}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Questions */}
      <section className="pj-sec pj-paper" aria-labelledby="pj-q-title">
        <div className="pj-wrap" style={{ maxWidth: 860 }}>
          <Reveal>
            <h2 id="pj-q-title" className="pj-h2">Questions?</h2>
            <p className="pj-lead">Call either of us; we are glad to talk it through.</p>
          </Reveal>
          <ul className="pj-contacts" style={{ listStyle: "none", padding: 0 }}>
            {e.contacts.map((c) => (
              <li key={c.phone}>
                <a href={`tel:${c.phone}`} className="pj-contact card-lift">
                  <span className="pj-contact__icon" aria-hidden><Phone size={20} strokeWidth={2.2} /></span>
                  <span>
                    <strong>{c.name}</strong>
                    <span className="pj-nums">{c.display}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing band */}
      <section className="pj-sec pj-dark pj-close" aria-labelledby="pj-close-title">
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-wrap" style={{ maxWidth: 760 }}>
          <Reveal>
            <h2 id="pj-close-title" className="pj-h2" style={{ fontSize: "clamp(34px,5.5vw,68px)", lineHeight: 0.98 }}>
              Come down to the Jordan<br /><em>with us.</em>
            </h2>
            <p className="pj-lead">{e.dates.label}, from {e.departure}. {price} per person; a {deposit} deposit holds your place.</p>
            <div className="pj-close__actions">
              {isOpen && <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register</Link>}
              <Link href={editionPath(e.year, "travel-tips")} className="pj-btn pj-btn--ghost press">Travel tips &amp; FAQ</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <FooterExperience />
      {isOpen && <MobileStickyCta href={reg} label={`Register — ${deposit} deposit`} external={false} />}
    </main>
  );
}

/** A past year with no trip facts recorded in lib/pilgrimages.ts. */
function PastEditionPage({ year }: { year: number }) {
  const current = currentEdition();
  return (
    <main id="main-content">
      <Nav heroDark />
      <section className="pj-hero" aria-labelledby="pj-past-title" style={{ minHeight: "min(640px, 90svh)" }}>
        <Image src="/images/pilgrimage/past/group-among-ancient-ruins.jpg" alt="A large group of CACNA pilgrims in caps posing among ancient stone ruins" fill preload sizes="100vw" className="pj-hero__img" style={{ objectPosition: "50% 45%" }} />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href="/pilgrimage/past" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> Past pilgrimages
            </Link>
            <h1 id="pj-past-title">
              The {year}
              <br />
              <span style={{ color: "var(--red)" }}>pilgrimage</span>
            </h1>
            <p className="pj-hero__lead">
              The Holy Land Pilgrimage has been a yearly journey for the CACNA Latunde Region since 2019. We have not written up {year} on this page yet. The photos, stories and videos pilgrims have brought home over the years are gathered in one place.
            </p>
            <div className="pj-hero__actions">
              <Link href="/pilgrimage/gallery" className="pj-btn pj-btn--gold press">Photo gallery</Link>
              <Link href="/pilgrimage/stories" className="pj-btn pj-btn--ghost press">Pilgrim stories</Link>
              <Link href="/pilgrimage/videos" className="pj-btn pj-btn--ghost press">Videos</Link>
              {current && <Link href={editionPath(current.year)} className="pj-btn pj-btn--ghost press">The {current.year} pilgrimage</Link>}
            </div>
          </div>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
