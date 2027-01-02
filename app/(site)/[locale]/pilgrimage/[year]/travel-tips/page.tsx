import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "./traveltips.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, FileText, Luggage, Mail, MapPin, Phone } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { editionPath, editionWithFacts, formatUsd, openEdition } from "@/lib/pilgrimages";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }): Promise<Metadata> {
  const e = editionWithFacts((await params).year);
  if (!e) return {};
  return {
    title: `Holy Land Pilgrimage ${e.year}: Travel Tips & FAQ | CACNA Latunde Region`,
    description:
      `Passports, packing, weather, tipping, travel insurance, safety and answers to common questions for the CACNA Latunde Region Holy Land Pilgrimage, ${e.dates.label}.`,
    alternates: { canonical: `${SITE_URL}${editionPath(e.year, "travel-tips")}` },
  };
}

const PAST = "/images/pilgrimage/past";

type Tip = { title: string; body: string[] };

const T = {
  passport: {
    title: "Passport and entry",
    body: [
      "Your passport must be valid for at least 6 months after the return date (so through December 1, 2027 or later). Make sure it has blank pages.",
      "Complete Israel's online entry authorization (about $7 to $20) at least 60 days before departure, which is by about March 25, 2027.",
      "If you need a visa, tell the pilgrimage team as early as you can so they can give you the documents to apply.",
    ],
  },
  before: {
    title: "Before you go",
    body: [
      "Photocopy your passport, ID and travel documents and pack the copies separately from the originals.",
      "Bring enough prescription medicine for the whole trip, with a list of medicines and doses (including generic names) in case you lose the originals.",
      "A small supply of headache and stomach medicine is wise. Keep valuables and medicine in your carry-on, not in checked luggage.",
    ],
  },
  luggage: {
    title: "Luggage",
    body: [
      "Plan for one large checked bag, one medium carry-on and one personal item. The group travels by coach, and bags need to fit under the bus.",
      "Hotel and airport luggage handling is included. If you need to bring more than this, ask the team first.",
    ],
  },
  weather: {
    title: "Weather and what to wear",
    body: [
      "Expect hot, sunny days with a lot of walking over stairs, slopes and uneven ground. Wear very comfortable shoes.",
      "Bring sunscreen and a hat or small umbrella for shade, a sweater for cooler evenings, and a swimsuit for the Dead Sea and hotel pools.",
      "Dress modestly at holy sites. Shoulders, chest and knees must be covered to enter.",
    ],
  },
  meals: {
    title: "Meals",
    body: [
      "Breakfast and dinner are included each day. Lunches and beverages are not. On past trips lunch cost roughly $15 to $20 a day, so plan for that.",
      "Tell the team about any food allergies or dietary needs when you register.",
    ],
  },
  gratuities: {
    title: "Tips and gratuities",
    body: [
      "The recommended tip is $10 per person per day for restaurant and hotel staff. Plan to carry small bills for this.",
    ],
  },
  flights: {
    title: "Flights and jet lag",
    body: [
      "Arrive at the airport at least 3 hours before an international departure, and confirm where your checked bags are being sent.",
      "To beat jet lag, switch to destination time as you board, sleep and eat on the new schedule, drink plenty of water, and skip heavy meals and caffeine on the flight.",
      "Airlines do not share delay information with the group leaders. If your flight is delayed or changed, call the team as soon as you know.",
    ],
  },
  health: {
    title: "Health",
    body: [
      "Check with your own doctor and the CDC (cdc.gov) about health advice for travel to Israel.",
      "Drink bottled water, stay hydrated, wash your hands often and carry sanitizer. Try new foods in small amounts.",
      "If you have allergies or a medical condition, carry a doctor's note describing the treatment you need.",
    ],
  },
  phones: {
    title: "Phones and power",
    body: [
      "Ask your phone provider about international plans before you leave, or buy a local SIM card, to avoid large roaming charges.",
      "Israel uses 230-volt power and its own plug types. Bring a travel adapter, and check that your chargers accept 230 volts.",
    ],
  },
  safety: {
    title: "Safety",
    body: [
      "Stay alert as you would at home. Keep valuables out of sight, use the hotel safe, and do not keep all your money and documents in one place.",
      "Wear bag straps across your body, watch for pickpockets in crowds, and use only official taxis.",
      "Stay with the group, especially at night, and report anything lost or stolen immediately.",
    ],
  },
  changes: {
    title: "Itinerary changes",
    body: [
      "Religious holidays and national events can close sites, sometimes without notice, and weather can change plans. The leaders may adjust the order of the program when this happens.",
      "If you arrive earlier than the group or leave later, you are responsible for your own lodging and transport on those extra days.",
    ],
  },
} satisfies Record<string, Tip>;

function TipBlock({ tip, className = "tt-tip" }: { tip: Tip; className?: string }) {
  return (
    <article className={className}>
      <h4>{tip.title}</h4>
      <ul>
        {tip.body.map((line) => <li key={line}>{line}</li>)}
      </ul>
    </article>
  );
}

export default async function PilgrimageTravelTipsPage({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const { locale, year } = await params;
  const e = editionWithFacts(year);
  if (!e) notFound();
  const PAGE_PATH = editionPath(e.year, "travel-tips");
  setRequestLocale(locale);
  const isOpen = Boolean(openEdition(e.year));
  const reg = editionPath(e.year, "register");
  const edition = editionPath(e.year);
  // The "Before you go" section of the edition page: included list, Zelle and bank details.
  const beforeYouGo = `${edition}#pj-before-title`;

  // `text` is the plain answer for FAQPage JSON-LD; `body` is what the page shows (with links).
  const faqs: { q: string; text: string; body?: ReactNode }[] = [
    {
      q: "When is the pilgrimage and where does it leave from?",
      text: "May 24 to 31, 2027, departing from New York (JFK). The trip is in Israel.",
    },
    {
      q: "How much does it cost?",
      text: `$3,859 per person. A $500 deposit reserves your seat and is due now. The full list of what is and is not included is on the ${e.year} pilgrimage page.`,
      body: (
        <>
          $3,859 per person. A $500 deposit reserves your seat and is due now. The full list of what is and is not included is on the{" "}
          <Link href={beforeYouGo} className="tt-inline">{e.year} pilgrimage page</Link>.
        </>
      ),
    },
    {
      q: "How do I pay the deposit?",
      text: `By Zelle or bank transfer. The registration page walks you through sending the deposit by Zelle, and the Zelle and bank transfer details are on the ${e.year} pilgrimage page. For Zelle, put your PIL- reference from the registration form in the memo; the team matches your payment by it. For a bank transfer, send your payment confirmation to L/Evang. Bola Mustapha or Pastor Dr. H.O. Ilufoye, with your PIL- reference.`,
      body: (
        <>
          By Zelle or bank transfer. The <Link href={reg} className="tt-inline">registration page</Link> walks you through sending the deposit by Zelle, and the Zelle and bank transfer details are on the{" "}
          <Link href={beforeYouGo} className="tt-inline">{e.year} pilgrimage page</Link>. For Zelle, put your PIL- reference from the registration form in the memo; the team matches your payment by it. For a bank transfer, send your payment confirmation to L/Evang. Bola Mustapha or Pastor Dr. H.O. Ilufoye, with your PIL- reference.
        </>
      ),
    },
    {
      q: "Who is leading the pilgrimage?",
      text: "Pastor Dr. H.O. Ilufoye and L/Evang. Bola Mustapha lead the group, directed by Pastor S.O. Oladele and Pastor Dr. T.A.O. Agbeja.",
    },
    {
      q: "Do I need a visa?",
      text: "US passport holders do not need a visa for Israel, but you do need to complete Israel's online entry authorization (about $7 to $20) at least 60 days before departure. Travelers with other passports should check with the Israeli consulate and tell the team early so a support letter can be prepared.",
    },
    {
      q: "Is travel insurance required?",
      text: "It is strongly recommended. The travel agent's insurance is $184 per person. If you live in New York or Washington state, the premium is based on your age and trip cost. If you live outside the USA, including Puerto Rico, Hawaii and the Virgin Islands, you need to buy your own.",
    },
    {
      q: "What is the cancellation and refund policy?",
      text: "The pilgrimage team will confirm the current terms. Ask them before you send your deposit; their phone numbers are in the contacts section of this page.",
      body: (
        <>
          The pilgrimage team will confirm the current terms. Ask them before you send your deposit; their phone numbers are in the{" "}
          <a href="#contacts" className="tt-inline">contacts below</a>.
        </>
      ),
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.text },
    })),
  };

  const more = [
    { label: `The ${e.year} journey`, href: edition },
    { label: "Sample itinerary", href: editionPath(e.year, "itinerary") },
    ...(isOpen ? [{ label: "Register", href: reg }] : []),
    { label: "Photo gallery", href: "/pilgrimage/gallery" },
    { label: "Pilgrim stories", href: "/pilgrimage/stories" },
    { label: "Videos", href: "/pilgrimage/videos" },
    { label: "Past pilgrimages", href: "/pilgrimage/past" },
  ];

  return (
    <main id="main-content" className="tt-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/pilgrimage" },
              { name: String(e.year), path: edition },
              { name: "Travel tips & FAQ", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />

      {/* Hero: a guide teaching the group, under the site's ink overlay */}
      <section className="pj-hero tt-hero" aria-labelledby="tt-title">
        <Image
          src={`${PAST}/guide-teaching-the-group.jpg`}
          alt="A guide teaching a group of CACNA pilgrims at a site in Israel"
          fill
          preload
          sizes="100vw"
          quality={80}
          className="pj-hero__img"
          style={{ objectPosition: "50% 35%" }}
        />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href={edition} className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The {e.year} pilgrimage
            </Link>
            <h1 id="tt-title">
              <RevealText immediate>Travel</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>tips</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead">
                A little planning makes the trip smoother. Please read this before you register, and ask the team anything that is not covered here.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="pj-hero__actions">
                {isOpen && <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register ({formatUsd(e.deposit)} deposit)</Link>}
                <a href="#contacts" className="pj-btn pj-btn--ghost press"><Phone size={16} strokeWidth={2.2} aria-hidden /> Call the team</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pj-sec pj-cream" aria-labelledby="tt-faq-title">
        <div className="pj-wrap tt-faq">
          <Reveal>
            <h2 id="tt-faq-title" className="pj-h2">Common questions.</h2>
            <p className="pj-lead">Short answers to what people ask first. The travel tips below cover the rest.</p>
          </Reveal>
          <div className="tt-faq__list">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={Math.min(i, 4) * 40}>
                <details className="tt-q">
                  <summary>
                    <span>{f.q}</span>
                    <span className="tt-q__chev" aria-hidden><ChevronDown size={18} strokeWidth={2.6} /></span>
                  </summary>
                  <p className="tt-q__a">{f.body ?? f.text}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Tips, in three groups */}
      <section className="pj-sec pj-paper" aria-labelledby="tt-tips-title">
        <div className="pj-wrap">
          <Reveal className="tt-head">
            <h2 id="tt-tips-title" className="pj-h2">Before you <em>travel.</em></h2>
            <p className="pj-lead">What past pilgrims wish they had known, from the passport office to the Dead Sea shore.</p>
          </Reveal>

          {/* 1. Documents and flights */}
          <div className="tt-group tt-split">
            <Reveal>
              <h3 className="pj-h3 tt-group__title">
                <span className="tt-group__icon" aria-hidden><FileText size={22} strokeWidth={2.2} /></span>
                Documents and flights
              </h3>
              <p className="tt-group__intro">Sort these out in the weeks before you leave.</p>
            </Reveal>
            <div className="tt-rules">
              <Reveal className="tt-tip--wide"><TipBlock tip={T.passport} className="tt-tip tt-tip--wide" /></Reveal>
              <Reveal><TipBlock tip={T.before} /></Reveal>
              <Reveal delay={80}><TipBlock tip={T.flights} /></Reveal>
            </div>
          </div>

          {/* 2. Packing and health */}
          <Reveal className="tt-group">
            <div className="tt-panel">
              <div className="tt-panel__photo">
                <Image
                  src={`${PAST}/group-by-tour-coaches.jpg`}
                  alt="A group in white shirts and caps lined up beside a row of white tour coaches"
                  fill
                  sizes="(min-width: 961px) 340px, 90vw"
                  style={{ objectPosition: "50% 40%" }}
                />
              </div>
              <div>
                <div className="tt-panel__head">
                  <h3 className="pj-h3 tt-group__title">
                    <span className="tt-group__icon" aria-hidden><Luggage size={22} strokeWidth={2.2} /></span>
                    Packing and health
                  </h3>
                  <p className="tt-group__intro">What to bring, and how to stay well on the road.</p>
                </div>
                <div className="tt-quad">
                  <TipBlock tip={T.luggage} />
                  <TipBlock tip={T.weather} />
                  <TipBlock tip={T.health} />
                  <TipBlock tip={T.phones} />
                </div>
              </div>
            </div>
          </Reveal>

          {/* 3. On the ground */}
          <div className="tt-group tt-ground">
            <div>
              <Reveal className="tt-ground__head">
                <h3 className="pj-h3 tt-group__title">
                  <span className="tt-group__icon" aria-hidden><MapPin size={22} strokeWidth={2.2} /></span>
                  On the ground
                </h3>
                <p className="tt-group__intro">Once we are together in Israel.</p>
              </Reveal>
              <Reveal className="tt-ground__cols">
                <TipBlock tip={T.meals} />
                <TipBlock tip={T.gratuities} className="tt-tip tt-callout" />
                <TipBlock tip={T.safety} />
                <TipBlock tip={T.changes} />
              </Reveal>
            </div>
            <Reveal delay={80}>
              <div className="tt-ground__photo">
                <Image
                  src={`${PAST}/group-resting-on-stone-steps.jpg`}
                  alt="Pilgrims in yellow shirts and white caps resting on pale stone steps"
                  fill
                  sizes="(min-width: 961px) 360px, 90vw"
                />
              </div>
              <p className="tt-credit">Photo from a past CACNA pilgrimage.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Contacts, as a booking-style band */}
      <section id="contacts" className="pj-sec pj-dark tt-contacts" aria-labelledby="tt-contacts-title">
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-wrap" style={{ maxWidth: 960 }}>
          <Reveal>
            <h2 id="tt-contacts-title" className="pj-h2">Still have <em>a question?</em></h2>
            <p className="pj-lead">Call one of the group leaders, or email the pilgrimage team.</p>
          </Reveal>
          <Reveal delay={80}>
            <div className="pj-book">
              <ul className="tt-calls">
                {e.contacts.map((c) => (
                  <li key={c.phone}>
                    <a href={`tel:${c.phone}`} className="tt-call">
                      <span className="tt-call__icon" aria-hidden><Phone size={20} strokeWidth={2.2} /></span>
                      <span>
                        <span className="tt-call__name">{c.name}</span>
                        <span className="tt-call__num pj-nums">{c.display}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="tt-book__row">
                <p>Questions by email go to {e.zelle}.</p>
                <a href={`mailto:${e.zelle}?subject=Holy Land Pilgrimage ${e.year} — Question`} className="pj-btn pj-btn--gold btn-sheen press">
                  <Mail size={17} strokeWidth={2.2} aria-hidden /> Email the team
                </a>
                <Link href={beforeYouGo} className="pj-btn pj-btn--line press">Price &amp; registration</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* More on the pilgrimage */}
      <nav className="pj-sec pj-paper tt-more" aria-labelledby="tt-more-title">
        <div className="pj-wrap">
          <h2 id="tt-more-title" className="pj-h3">More on the pilgrimage</h2>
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
