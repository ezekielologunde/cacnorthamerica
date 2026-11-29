import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { PastEventBanner } from "@/components/events/PastEventBanner";
import { MobileStickyCta } from "@/components/events/MobileStickyCta";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Waves, Landmark, Eye, ArrowLeft, Phone, CreditCard } from "lucide-react";
import { specialEvents, isEventPast } from "@/lib/events";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Holy Land Pilgrimage — May 24 to June 1, 2027 | CACNA Latunde Region",
    description:
      "CACNA Latunde Region Pilgrimage to the Holy Land, May 24 to June 1, 2027. From JFK, $3,859 per person; $500 deposit due now. Led by Pastor Dr. H.O. Ilufoye & L/Evang. Bola Mustapha.",
    alternates: { canonical: `${SITE_URL}/events/pilgrimage-2026` },
  };
}

const ev = specialEvents.find((e) => e.id === "holy-land-pilgrimage-2026")!;

const highlights = [
  {
    icon: MapPin,
    label: "Bethlehem, Nazareth & Jerusalem",
    desc: "Follow Jesus's steps through the towns where He was born, raised, taught, and gave His life and resurrection for the world.",
  },
  {
    icon: Waves,
    label: "The Dead Sea",
    desc: "Float in the mineral-rich waters of the lowest point on earth.",
  },
  {
    icon: Landmark,
    label: "The Garden Tomb",
    desc: "Celebrate holy communion at the place of the resurrection.",
  },
  {
    icon: Eye,
    label: "Jericho & Mount of Temptation",
    desc: "Stand in ancient Jericho — the world's oldest city — and see the wilderness mountain where Jesus overcame every temptation.",
  },
];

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

export default async function PilgrimagePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const isPast = isEventPast(ev);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: ev.title,
    description: ev.desc,
    startDate: "2027-05-24",
    endDate: "2027-06-01",
    previousStartDate: "2026-11-02",
    eventStatus: "https://schema.org/EventRescheduled",
    offers: { "@type": "Offer", price: "3859", priceCurrency: "USD", availability: "https://schema.org/InStock", url: `${SITE_URL}/events/pilgrimage-2026` },
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: `${SITE_URL}/images/pilgrimage-2027-flyer-portrait.jpg`,
    url: `${SITE_URL}/events/pilgrimage-2026`,
    location: { "@type": "Place", name: "Israel (departing JFK)", address: { "@type": "PostalAddress", addressCountry: "IL" } },
    organizer: { "@type": "Church", name: SITE.name, url: SITE_URL },
    performer: { "@type": "Church", name: SITE.name, url: SITE_URL },
  };
  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Events", path: "/calendar" }, { name: ev.navLabel ?? ev.title, path: "/events/pilgrimage-2026" }])).replace(/</g, "\\u003c") }} />
      <Nav heroDark />
      {isPast && <PastEventBanner />}

      {/* Hero */}
      <section className="mm-hero" style={{ background: "var(--ink)", padding: "150px clamp(20px,5vw,64px) clamp(80px,10vw,120px)", position: "relative", overflow: "hidden" }}>
        <style>{`
          .pilgrimage-hero-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: clamp(32px,5vw,60px); align-items: center; }
          @media (max-width: 900px) { .pilgrimage-hero-grid { grid-template-columns: 1fr; } }
        `}</style>
        <div aria-hidden style={{ position: "absolute", top: -100, right: -80, width: 640, height: 520, background: "radial-gradient(circle,rgba(253,200,65,.3),transparent 65%)", pointerEvents: "none", animation: "gradient-drift 20s ease-in-out infinite" }} />
        <div aria-hidden style={{ position: "absolute", bottom: -60, left: -60, width: 480, height: 380, background: "radial-gradient(circle,rgba(200,30,58,.12),transparent 65%)", pointerEvents: "none" }} />

        <div className="pilgrimage-hero-grid" style={{ maxWidth: 1140, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <div>
            <Reveal>
              <Link href="/calendar" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, color: "rgba(245,246,250,.6)", textDecoration: "none", marginBottom: 32 }}>
                <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> All events
              </Link>
            </Reveal>

            <Reveal>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--gold)", marginBottom: 14 }}>
                Christ Apostolic Church North America · Latunde Region Pilgrimage
              </div>
            </Reveal>

            <Reveal>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 80, height: 80, borderRadius: 20, background: "linear-gradient(150deg,var(--gold),#B8860B)", boxShadow: "0 20px 44px rgba(253,200,65,.4)" }}>
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 12, color: "#fff", letterSpacing: 1 }}>MAY</span>
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 24, color: "#fff", lineHeight: 1 }}>24</span>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1 }}>2027</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "var(--gold)", letterSpacing: 1 }}>MAY 24 – JUNE 1 · RESCHEDULED</div>
                </div>
              </div>
            </Reveal>

            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(40px,6.5vw,90px)", letterSpacing: "-0.035em", color: "#fff", margin: "0 0 24px", lineHeight: 0.92, textWrap: "balance" }}>
              <RevealText immediate>Holy Land</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>
                Pilgrimage
              </RevealText>
            </h1>

            <Reveal delay={200}>
              <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.72)", lineHeight: 1.72, maxWidth: 600, margin: "0 0 44px", textWrap: "pretty" }}>
                Walk where Jesus walked. Stand where Moses stood. The pilgrimage has been rescheduled to May 24 – June 1, 2027. The price is $3,859 per person from JFK, and the $500 deposit to reserve your seat is due now.
              </p>
            </Reveal>

            {!isPast && (
            <Reveal delay={280}>
              <div className="mm-actions" style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                <a href="mailto:cacnapilgrimage@gmail.com?subject=Holy Land Pilgrimage 2027 — Registration" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 16, padding: "16px 30px", borderRadius: 999, textDecoration: "none", boxShadow: "0 16px 40px rgba(253,200,65,.4)" }}>
                  Register — $500 Deposit →
                </a>
              </div>
            </Reveal>
            )}
          </div>

          <Reveal delay={160}>
            <div style={{ maxWidth: 540, marginLeft: "auto", marginRight: "auto" }}>
              <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,.45)", border: "1px solid rgba(245,246,250,.12)" }}>
                <Image
                  src="/images/pilgrimage-2027-flyer-portrait.jpg"
                  alt="Flyer for the CACNA Latunde Region Holy Land Pilgrimage 2027: May 24 to June 1, 2027, departing New York (JFK), $3,859 per person with a $500 deposit due now. Led by Pastor Dr. H.O. Ilufoye and L/Evang. Bola Mustapha, directed by Pastor S.O. Oladele and Pastor Dr. T.A.O. Agbeja, with their portraits and photos of past CACNA pilgrims."
                  width={1080}
                  height={1350}
                  sizes="(max-width: 900px) 100vw, 540px"
                  style={{ width: "100%", height: "auto", display: "block" }}
                  preload
                />
              </div>
              <p style={{ margin: "10px 4px 0", fontSize: 12, lineHeight: 1.5, color: "rgba(245,246,250,.62)" }}>
                Photos from past CACNA pilgrimages.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8, marginTop: 14 }}>
                {[
                  { src: "/images/pilgrimage/gallery-dead-sea.jpg", alt: "CACNA pilgrims in orange shirts and caps on the shore of the Dead Sea" },
                  { src: "/images/pilgrimage/gallery-jordan.jpg", alt: "CACNA pilgrims in white baptismal robes beside the Jordan River" },
                  { src: "/images/pilgrimage/gallery-jerusalem.jpg", alt: "CACNA pilgrims in yellow shirts resting on a bench in Jerusalem" },
                ].map((g, gi) => (
                  <div key={g.src} style={{ position: "relative", gridColumn: gi === 0 ? "1 / -1" : undefined, aspectRatio: "3 / 2", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(245,246,250,.12)" }}>
                    <Image src={g.src} alt={g.alt} fill sizes="(max-width: 900px) 100vw, 540px" style={{ objectFit: "cover" }} />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Leadership */}
      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,52px)", letterSpacing: "-.8px", color: "var(--ink)", margin: "0 0 16px", lineHeight: 1 }}>
              From JFK to the Holy Land.
            </h2>
            <p style={{ fontSize: "clamp(15px,1.7vw,18px)", color: "var(--ink-soft)", lineHeight: 1.72, maxWidth: 640, margin: "0 0 36px" }}>
              The route follows the life, death, and resurrection of Jesus Christ across Israel.
            </p>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
            {[
              { label: "Led by", names: ["Pastor Dr. H.O. Ilufoye", "L/Evang. Bola Mustapha"] },
              { label: "Directed by", names: ["Pastor S.O. Oladele", "Pastor Dr. T.A.O. Agbeja"] },
            ].map((g, i) => (
              <Reveal key={i} delay={i * 80}>
                <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 20, padding: "24px 26px", boxShadow: "0 8px 20px rgba(18,20,30,.06)" }}>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--red)", marginBottom: 12 }}>{g.label}</div>
                  {g.names.map((n, j) => (
                    <div key={j} style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19, color: "var(--ink)", lineHeight: 1.3, marginBottom: 4 }}>{n}</div>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mm-sec" style={{ background: "var(--ink)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <Reveal style={{ marginBottom: 44 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,50px)", letterSpacing: "-.8px", color: "var(--cream)", margin: 0 }}>
              Pilgrimage highlights
            </h2>
          </Reveal>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {highlights.map((h, i) => (
              <Reveal key={i} delay={i * 60}>
                <div style={{ display: "flex", gap: "clamp(16px,3vw,28px)", alignItems: "flex-start", background: "rgba(245,246,250,.05)", border: "1px solid rgba(245,246,250,.1)", borderRadius: 20, padding: "clamp(18px,3vw,26px)" }}>
                  <div style={{ flexShrink: 0, display: "grid", placeItems: "center", width: 50, height: 50, borderRadius: 14, background: "linear-gradient(135deg,var(--gold),#B8860B)", boxShadow: "0 8px 20px rgba(253,200,65,.3)" }}>
                    <h.icon size={22} color="#fff" strokeWidth={1.9} aria-hidden />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 18, color: "var(--cream)", marginBottom: 6 }}>{h.label}</div>
                    <div style={{ fontSize: 15, color: "rgba(245,246,250,.65)", lineHeight: 1.68 }}>{h.desc}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Package + Pricing */}
      <section className="mm-sec" style={{ background: "var(--cream-2)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "clamp(36px,5vw,60px)" }}>

          {/* Included */}
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,3.5vw,42px)", letterSpacing: "-.6px", color: "var(--ink)", margin: "0 0 24px" }}>
              What&apos;s included
            </h2>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
              {included.map((item, i) => (
                <li key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                  <span style={{ flexShrink: 0, marginTop: 7, width: 7, height: 7, borderRadius: "50%", background: "var(--gold)", display: "inline-block" }} />
                  {item}
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 20, padding: "16px 20px", background: "var(--cream)", border: "1px solid var(--line)", borderRadius: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--ink-soft)", marginBottom: 8 }}>Not included</div>
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                {notIncluded.map((item, i) => (
                  <li key={i} style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.6 }}>{item}</li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Pricing + Payment */}
          <Reveal delay={120}>
            <div>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,3.5vw,42px)", letterSpacing: "-.6px", color: "var(--ink)", margin: "0 0 24px" }}>
                Pricing &amp; payment
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
                <div style={{ background: "var(--ink)", borderRadius: 18, padding: "22px 24px" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "rgba(245,246,250,.5)", marginBottom: 6 }}>Total trip price, per person</div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 48, color: "#fff", letterSpacing: "-1px", lineHeight: 1 }}>$3,859</div>
                </div>
                <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16, padding: "18px 20px" }}>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--red)", marginBottom: 6 }}>Deposit to register</div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 28, color: "var(--ink)" }}>$500</div>
                  <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 3 }}>Due now</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16, padding: "18px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <CreditCard size={18} color="var(--red)" strokeWidth={2} aria-hidden />
                    <div style={{ fontWeight: 800, fontSize: 15, color: "var(--ink)" }}>Zelle Transfer</div>
                  </div>
                  <div style={{ fontSize: 14, color: "var(--ink-soft)", fontFamily: "monospace" }}>cacnapilgrimage@gmail.com</div>
                </div>
                <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16, padding: "18px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <Landmark size={18} color="var(--red)" strokeWidth={2} aria-hidden />
                    <div style={{ fontWeight: 800, fontSize: 15, color: "var(--ink)" }}>Truist Bank — Wire / Transfer</div>
                  </div>
                  <div style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.7 }}>
                    Routing: <strong style={{ color: "var(--ink)", fontFamily: "monospace" }}>055003308</strong><br />
                    Account: <strong style={{ color: "var(--ink)", fontFamily: "monospace" }}>1210006673307</strong>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: 0, lineHeight: 1.6 }}>
                  Send all payment confirmations to L/Evang. Bola Mustapha or Pastor Dr. H.O. Ilufoye (contacts below).
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Contact CTA */}
      {!isPast && (
      <section className="mm-sec" style={{ background: "var(--ink)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
          <Reveal>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "2.5px", textTransform: "uppercase", color: "var(--gold)", marginBottom: 20 }}>Reserve your space</div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(32px,5vw,68px)", letterSpacing: "-1.2px", color: "#fff", margin: "0 0 20px", lineHeight: 0.96 }}>
              Seats are limited.
            </h2>
            <p style={{ fontSize: "clamp(15px,1.8vw,18px)", color: "rgba(245,246,250,.65)", lineHeight: 1.72, marginBottom: 40 }}>
              Send your $500 deposit and reach out to one of the contacts below to confirm your registration.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", marginBottom: 44 }}>
              <a href="mailto:cacnapilgrimage@gmail.com?subject=Holy Land Pilgrimage 2027 — Registration" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 16, padding: "17px 32px", borderRadius: 999, textDecoration: "none", boxShadow: "0 16px 40px rgba(253,200,65,.4)" }}>
                Email to Register →
              </a>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
              {[
                { name: "L/Evang. Bola Mustapha", phone: "2142135464", display: "(214) 213-5464" },
                { name: "Pastor Dr. H.O. Ilufoye", phone: "4432268748", display: "(443) 226-8748" },
              ].map((c, i) => (
                <Reveal key={i} delay={i * 80}>
                  <a href={`tel:${c.phone}`} style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(245,246,250,.07)", border: "1px solid rgba(245,246,250,.14)", borderRadius: 18, padding: "18px 22px", textDecoration: "none" }}>
                    <div style={{ flexShrink: 0, display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg,var(--gold),#B8860B)" }}>
                      <Phone size={19} color="#fff" strokeWidth={2} aria-hidden />
                    </div>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "var(--cream)", marginBottom: 2 }}>{c.name}</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "var(--gold)", fontFamily: "monospace" }}>{c.display}</div>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
      )}

      <FooterExperience />
      {!isPast && <MobileStickyCta href="mailto:cacnapilgrimage@gmail.com?subject=Holy Land Pilgrimage 2027 — Registration" label="Register — $500 deposit" external={false} />}
    </main>
  );
}
