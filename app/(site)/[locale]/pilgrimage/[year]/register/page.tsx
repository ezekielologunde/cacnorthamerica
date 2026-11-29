import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageNav } from "@/components/pilgrimage/PilgrimageNav";
import { PilgrimageHeroBand } from "@/components/pilgrimage/PilgrimageHeroBand";
import { PilgrimageRegisterForm } from "@/components/pilgrimage/PilgrimageRegisterForm";
import { Reveal } from "@/components/ui/Reveal";
import Link from "next/link";
import { Phone, ShieldCheck } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { PILGRIMAGE_INBOX } from "@/lib/pilgrimageRegistration";
import { editionPath, editionWithFacts, formatUsd, getEdition, openEdition } from "@/lib/pilgrimages";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const SECTION_PAD = "clamp(56px,7vw,90px) clamp(20px,5vw,64px)";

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

const stepsFor = (deposit: string, zelle: string) => [
  {
    title: "Fill in the form",
    body: "Tell us who is travelling, your room preference and an emergency contact. You get a reference code as soon as you send it.",
  },
  {
    title: `Send the ${deposit} deposit by Zelle`,
    body: `Zelle ${deposit} per person to ${zelle} and put your reference code (it starts with PIL-) in the memo.`,
  },
  {
    title: "The team confirms",
    body: "Once your Zelle is matched to your registration, the pilgrimage team gets in touch to confirm your place.",
  },
];

// Same wording as the main pilgrimage page (app/(site)/[locale]/pilgrimage/page.tsx).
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

const h2Style: React.CSSProperties = { fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,48px)", letterSpacing: "-.8px", color: "var(--ink)", margin: "0 0 28px", lineHeight: 1 };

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

  return (
    <main id="main-content">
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

      <PilgrimageHeroBand
        title="Register for the pilgrimage"
        image="/images/pilgrimage/past/group-by-tour-coach.jpg"
        imageAlt="CACNA pilgrims in maroon shirts in front of their tour coach on a past pilgrimage"
        imagePosition="50% 30%"
        intro={<>{e.destination}, departing {e.departure}. {formatUsd(e.price)} per person, and a {deposit} deposit by Zelle holds your place.</>}
      />

      <PilgrimageNav current="register" />

      {/* How registering works */}
      <section aria-labelledby="how-heading" className="mm-sec" style={{ background: "var(--cream)", padding: SECTION_PAD }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <Reveal>
            <h2 id="how-heading" style={h2Style}>How registering works</h2>
          </Reveal>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 16 }}>
            {stepsFor(deposit, e.zelle).map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 60}>
                  <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 18, padding: "22px 24px", height: "100%", boxSizing: "border-box" }}>
                    <div aria-hidden style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--red)", marginBottom: 8 }}>
                      Step {i + 1}
                    </div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 21, letterSpacing: "-.3px", color: "var(--ink)", margin: "0 0 10px" }}>{s.title}</h3>
                    <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.65, margin: 0, overflowWrap: "anywhere" }}>{s.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Form */}
      <section id="register-form" style={{ background: "var(--cream-2)", padding: SECTION_PAD, scrollMarginTop: 72 }}>
        <div style={{ maxWidth: 720, margin: "0 auto", background: "var(--paper)", borderRadius: 20, border: "1px solid var(--line)", padding: "clamp(20px,3.5vw,40px)", boxShadow: "0 16px 48px rgba(18,20,30,.06)", position: "relative" }}>
          <PilgrimageRegisterForm edition={e.year} />
        </div>
        <div style={{ maxWidth: 720, margin: "20px auto 0", display: "flex", gap: 12, alignItems: "flex-start", padding: "16px 20px", background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, boxSizing: "border-box" }}>
          <ShieldCheck size={20} color="var(--red)" strokeWidth={2.2} aria-hidden style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ margin: 0, fontSize: 14.5, color: "var(--ink-soft)", lineHeight: 1.65 }}>
            <strong style={{ color: "var(--ink)" }}>Your privacy.</strong> We never ask for passport numbers or dates of birth on this site. The pilgrimage team collects those privately from each traveler later. What you send here goes only to the pilgrimage team and is used only to organise this trip. See the{" "}
            <Link href="/privacy" style={{ color: "var(--red)", fontWeight: 700 }}>privacy policy</Link>.
          </p>
        </div>
      </section>

      {/* What's included */}
      <section aria-labelledby="included-heading" className="mm-sec" style={{ background: "var(--cream)", padding: SECTION_PAD }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "clamp(28px,4vw,48px)" }}>
          <Reveal>
            <h2 id="included-heading" style={{ ...h2Style, fontSize: "clamp(26px,3.5vw,42px)", margin: "0 0 24px" }}>What&apos;s included</h2>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
              {included.map((item) => (
                <li key={item} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                  <span aria-hidden style={{ flexShrink: 0, marginTop: 7, width: 7, height: 7, borderRadius: "50%", background: "var(--gold)", display: "inline-block" }} />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <div style={{ padding: "20px 22px", background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16 }}>
              <h3 style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--ink-soft)", margin: "0 0 10px" }}>Not included</h3>
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                {notIncluded.map((item) => (
                  <li key={item} style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.6 }}>{item}</li>
                ))}
              </ul>
            </div>
            <p style={{ fontSize: 14.5, color: "var(--ink-soft)", lineHeight: 1.65, margin: "16px 0 0" }}>
              See the <Link href={editionPath(e.year, "itinerary")} style={{ color: "var(--red)", fontWeight: 700 }}>sample itinerary</Link> and the{" "}
              <Link href={editionPath(e.year, "travel-tips")} style={{ color: "var(--red)", fontWeight: 700 }}>travel tips &amp; FAQ</Link>.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Contact */}
      <section className="mm-sec" style={{ background: "var(--ink)", padding: SECTION_PAD }}>
        <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(30px,4.5vw,56px)", letterSpacing: "-1px", color: "#fff", margin: "0 0 16px", lineHeight: 1 }}>
              Questions before you register?
            </h2>
            <p style={{ fontSize: "clamp(15px,1.8vw,18px)", color: "rgba(245,246,250,.65)", lineHeight: 1.7, margin: "0 0 32px" }}>
              Email the pilgrimage team at{" "}
              <a href={`mailto:${PILGRIMAGE_INBOX}?subject=Holy Land Pilgrimage ${e.year} — Registration question`} style={{ color: "var(--gold)", fontWeight: 700, overflowWrap: "anywhere" }}>{PILGRIMAGE_INBOX}</a>{" "}
              or call one of the group leaders.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
              {e.contacts.map((c) => (
                <a key={c.phone} href={`tel:${c.phone}`} className="mm-tap" style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 10, background: "rgba(245,246,250,.06)", border: "1px solid rgba(245,246,250,.14)", borderRadius: 14, padding: "12px 18px", textDecoration: "none" }}>
                  <Phone size={16} color="var(--gold)" strokeWidth={2.2} aria-hidden />
                  <span style={{ color: "var(--cream)", fontWeight: 700, fontSize: 14 }}>{c.name}</span>
                  <span style={{ color: "var(--gold)", fontWeight: 800, fontSize: 15, fontFamily: "monospace" }}>{c.display}</span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}

/** A known year that is not taking registrations. */
function RegistrationClosed({ year }: { year: number }) {
  return (
    <main id="main-content">
      <Nav heroDark />
      <PilgrimageHeroBand
        title={`Registration for ${year} is closed`}
        image="/images/pilgrimage/past/group-by-tour-coach.jpg"
        imageAlt="CACNA pilgrims in maroon shirts in front of their tour coach on a past pilgrimage"
        imagePosition="50% 30%"
        intro={<>This pilgrimage is not taking registrations. See the <Link href="/pilgrimage" style={{ color: "var(--gold)", fontWeight: 700 }}>pilgrimage page</Link> for the next journey, or email {PILGRIMAGE_INBOX}.</>}
      />
      <FooterExperience />
    </main>
  );
}
