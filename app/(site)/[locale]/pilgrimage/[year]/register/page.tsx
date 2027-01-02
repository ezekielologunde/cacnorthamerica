import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "./register.css";
import { ZelleCard } from "@/components/pilgrimage/journey/ZelleCard";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageRegisterForm } from "@/components/pilgrimage/PilgrimageRegisterForm";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Phone, ShieldCheck, X } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { PILGRIMAGE_INBOX, PILGRIMAGE_MAX_TRAVELERS } from "@/lib/pilgrimageRegistration";
import { currentEdition, editionPath, editionWithFacts, formatUsd, getEdition, openEdition } from "@/lib/pilgrimages";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }): Promise<Metadata> {
  const edition = getEdition((await params).year);
  if (!edition) return {};
  const e = openEdition(edition.year) ? editionWithFacts(edition.year) : undefined;
  return {
    title: `Register: Holy Land Pilgrimage ${edition.year} | CACNA Latunde Region`,
    description: e
      ? `Register for the CACNA Latunde Region Holy Land Pilgrimage, ${e.dates.label}, departing ${e.departure}. ${formatUsd(e.price)} per person; hold your place with a ${formatUsd(e.deposit)} deposit by Zelle.`
      : `Registration for the ${edition.year} CACNA Latunde Region Holy Land Pilgrimage is closed.`,
    alternates: { canonical: `${SITE_URL}${editionPath(edition.year, "register")}` },
  };
}

// Same wording as the edition page (app/(site)/[locale]/pilgrimage/[year]/page.tsx).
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

// Bank transfer details, as on the edition page's payment block. Shown only there and here.
const WIRE = { bank: "Truist Bank", routing: "055003308", account: "1210006673307" };

const HERO = {
  src: "/images/pilgrimage/past/group-by-tour-coach.jpg",
  alt: "CACNA pilgrims in maroon shirts in front of their tour coach on a past pilgrimage",
};

function MoreOnThePilgrimage({ year }: { year: number }) {
  const links = [
    { href: editionPath(year), label: "The journey" },
    { href: editionPath(year, "itinerary"), label: "Itinerary" },
    { href: editionPath(year, "travel-tips"), label: "Travel tips & FAQ" },
    { href: "/pilgrimage/gallery", label: "Photo gallery" },
    { href: "/pilgrimage/stories", label: "Pilgrim stories" },
    { href: "/pilgrimage/videos", label: "Videos" },
    { href: "/pilgrimage/past", label: "Past pilgrimages" },
  ];
  return (
    <section className="pj-sec pj-cream" aria-labelledby="pr-more-title">
      <div className="pj-wrap">
        <h2 id="pr-more-title" className="pj-h3">More on the pilgrimage</h2>
        <ul className="pr-more">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>
                {l.label}
                <ArrowRight size={18} strokeWidth={2.4} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default async function PilgrimageRegisterPage({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const { locale, year } = await params;
  setRequestLocale(locale);

  const edition = getEdition(year);
  if (!edition) notFound();
  const e = openEdition(edition.year) ? editionWithFacts(edition.year) : undefined;
  if (!e) return <RegistrationClosed year={edition.year} />;
  const PAGE_PATH = editionPath(e.year, "register");
  const deposit = formatUsd(e.deposit);
  const price = formatUsd(e.price);
  const contactNames = e.contacts.map((c) => c.name).join(" or ");

  return (
    <main id="main-content" className="pr-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/pilgrimage" },
              { name: String(e.year), path: editionPath(e.year) },
              { name: "Register", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />

      <section className="pj-hero pr-hero" aria-labelledby="pr-title">
        <Image src={HERO.src} alt={HERO.alt} fill preload sizes="100vw" quality={80} className="pj-hero__img" />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href={editionPath(e.year)} className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The {e.year} pilgrimage
            </Link>
            <h1 id="pr-title">
              <RevealText immediate>Register for the</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>{`${e.year} pilgrimage`}</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead">
                {e.destination}, {e.dates.label}, departing {e.departure}. <span className="pj-nums">{price}</span> per person, and a{" "}
                <span className="pj-nums">{deposit}</span> deposit by Zelle holds your place.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="pj-hero__actions">
                <a href="#register-form" className="pj-btn pj-btn--gold pr-btn-gold btn-sheen press">Go to the form</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* How registering works, then the form on its card */}
      <section className="pj-sec pj-cream" aria-labelledby="pr-how-title">
        <div className="pj-wrap">
          <Reveal>
            <h2 id="pr-how-title" className="pj-h2">How registering works</h2>
            <p className="pj-lead">Three steps, in this order. The reference code from step one goes in your Zelle memo in step two.</p>
          </Reveal>
          <ol className="pr-steps">
            <li className="pr-step">
              <span className="pr-step__n" aria-hidden>1</span>
              <div>
                <h3>Fill in the form</h3>
                <p>One form covers up to {PILGRIMAGE_MAX_TRAVELERS} travelers. Tell us who is travelling, your room preference and an emergency contact. You get a reference code as soon as you send it.</p>
              </div>
            </li>
            <li className="pr-step">
              <span className="pr-step__n" aria-hidden>2</span>
              <div>
                <h3>Send the {deposit} deposit by Zelle</h3>
                <p>Zelle <strong>{deposit} per person</strong> to the Zelle email in the box below, and put your reference code (it starts with PIL-) in the memo.</p>
              </div>
            </li>
            <li className="pr-step">
              <span className="pr-step__n" aria-hidden>3</span>
              <div>
                <h3>The team confirms</h3>
                <p>Once your Zelle is matched to your registration, the pilgrimage team gets in touch to confirm your place.</p>
              </div>
            </li>
          </ol>

          <ZelleCard address={e.zelle} deposit={deposit} />

          <div id="register-form" className="pr-sheet" style={{ scrollMarginTop: 88 }}>
            <PilgrimageRegisterForm edition={e.year} />
          </div>
          <p className="pr-privacy">
            <ShieldCheck size={20} strokeWidth={2.2} aria-hidden />
            <span>
              <strong>Your privacy.</strong> We never ask for passport numbers or dates of birth on this site. The pilgrimage team collects those privately from each traveler later. What you send here goes only to the pilgrimage team and is used only to organise this trip. See the{" "}
              <Link href="/privacy" className="pr-inline-link">privacy policy</Link>.
            </span>
          </p>
        </div>
      </section>

      {/* Paying by wire, what the price covers */}
      <section className="pj-sec pj-paper" aria-labelledby="pr-pay-title">
        <div className="pj-wrap">
          <div className="pj-pay" style={{ marginTop: 0, alignItems: "start" }}>
            <Reveal>
              <h2 id="pr-pay-title" className="pj-h2" style={{ fontSize: "clamp(28px,3.6vw,44px)" }}>Paying by bank transfer instead</h2>
              <p className="pj-lead">If Zelle does not work for you, the deposit can also go by wire or transfer to the pilgrimage account.</p>
            </Reveal>
            <Reveal delay={80}>
              <div className="pj-box pr-paybox" style={{ borderWidth: 2 }}>
                <dl className="pr-wire" style={{ marginTop: 0 }}>
                  <dt>Bank</dt>
                  <dd>{WIRE.bank}, wire / transfer</dd>
                  <dt>Routing</dt>
                  <dd className="pj-nums">{WIRE.routing}</dd>
                  <dt>Account</dt>
                  <dd className="pj-nums">{WIRE.account}</dd>
                </dl>
                <p>After your transfer, send your payment confirmation to {contactNames}, and include your reference code (it starts with PIL-).</p>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <h2 id="pr-cost-title" className="pj-h2" style={{ fontSize: "clamp(28px,3.6vw,44px)", marginTop: "clamp(48px,6vw,72px)" }}>What {price} covers</h2>
          </Reveal>
          <div className="pj-two" aria-labelledby="pr-cost-title" role="group">
            <Reveal>
              <div className="pj-box" style={{ height: "100%", background: "var(--cream)" }}>
                <h3 className="pj-h3">What&apos;s included</h3>
                <ul className="pj-list pj-list--yes">
                  {included.map((item) => <li key={item}><Check size={18} strokeWidth={2.6} aria-hidden /><span><span className="sr-only">Included: </span>{item}</span></li>)}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="pj-box" style={{ height: "100%", background: "var(--cream)" }}>
                <h3 className="pj-h3">Not included</h3>
                <ul className="pj-list pj-list--no">
                  {notIncluded.map((item) => <li key={item}><X size={18} strokeWidth={2.6} aria-hidden /><span><span className="sr-only">Not included: </span>{item}</span></li>)}
                </ul>
                <p style={{ margin: "14px 0 0", fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.65 }}>
                  See the <Link href={editionPath(e.year, "itinerary")} className="pr-inline-link">sample itinerary</Link> and the{" "}
                  <Link href={editionPath(e.year, "travel-tips")} className="pr-inline-link">travel tips &amp; FAQ</Link>.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Questions */}
      <section className="pj-sec pj-dark" aria-labelledby="pr-ask-title">
        <div className="pj-wrap" style={{ maxWidth: 860 }}>
          <Reveal>
            <h2 id="pr-ask-title" className="pj-h2">Questions before you register?</h2>
            <p className="pj-lead" style={{ color: "rgba(245,246,250,.86)" }}>
              Email the pilgrimage team at{" "}
              <a href={`mailto:${PILGRIMAGE_INBOX}?subject=Holy Land Pilgrimage ${e.year} — Registration question`} className="pj-link" style={{ display: "inline", overflowWrap: "anywhere" }}>{PILGRIMAGE_INBOX}</a>{" "}
              or call one of the group leaders.
            </p>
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

      <MoreOnThePilgrimage year={e.year} />
      <FooterExperience />
    </main>
  );
}

/** A known year that is not taking registrations. */
function RegistrationClosed({ year }: { year: number }) {
  const current = currentEdition();
  return (
    <main id="main-content" className="pr-page">
      <Nav heroDark />
      <section className="pj-hero pr-hero" aria-labelledby="pr-closed-title">
        <Image src={HERO.src} alt={HERO.alt} fill preload sizes="100vw" quality={80} className="pj-hero__img" />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href="/pilgrimage" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The pilgrimage
            </Link>
            <h1 id="pr-closed-title">
              Registration for {year}
              <br />
              <span style={{ color: "var(--red)" }}>is closed</span>
            </h1>
            <p className="pj-hero__lead">
              This pilgrimage is not taking registrations. See the pilgrimage page for the next journey, or email {PILGRIMAGE_INBOX}.
            </p>
            <div className="pj-hero__actions">
              <Link href={current ? editionPath(current.year) : "/pilgrimage"} className="pj-btn pj-btn--gold pr-btn-gold press">
                {current ? `The ${current.year} pilgrimage` : "The pilgrimage"}
              </Link>
              <a href={`mailto:${PILGRIMAGE_INBOX}`} className="pj-btn pj-btn--ghost pr-btn-ghost press">Email the team</a>
            </div>
          </div>
        </div>
      </section>
      <MoreOnThePilgrimage year={current?.year ?? year} />
      <FooterExperience />
    </main>
  );
}
