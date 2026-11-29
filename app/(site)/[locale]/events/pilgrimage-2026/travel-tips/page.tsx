import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageNav } from "@/components/pilgrimage/PilgrimageNav";
import { Reveal } from "@/components/ui/Reveal";
import Link from "next/link";
import { ArrowLeft, Phone } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/events/pilgrimage-2026/travel-tips";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Holy Land Pilgrimage 2027: Travel Tips & FAQ | CACNA Latunde Region",
    description:
      "Passports, packing, weather, tipping, travel insurance, safety and answers to common questions for the CACNA Latunde Region Holy Land Pilgrimage, May 24 to June 1, 2027.",
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

const faqs = [
  {
    q: "When is the pilgrimage and where does it leave from?",
    a: "May 24 to June 1, 2027, departing from New York (JFK). The trip is in Israel.",
  },
  {
    q: "How much does it cost?",
    a: "$3,859 per person. A $500 deposit reserves your seat and is due now. The full list of what is and is not included is on the pilgrimage page.",
  },
  {
    q: "How do I pay the deposit?",
    a: "By Zelle or bank transfer. The payment details are on the pilgrimage page. After you pay, send your payment confirmation to L/Evang. Bola Mustapha or Pastor Dr. H.O. Ilufoye.",
  },
  {
    q: "Who is leading the pilgrimage?",
    a: "Pastor Dr. H.O. Ilufoye and L/Evang. Bola Mustapha lead the group, directed by Pastor S.O. Oladele and Pastor Dr. T.A.O. Agbeja.",
  },
  {
    q: "Do I need a visa?",
    a: "US passport holders do not need a visa for Israel, but you do need to complete Israel's online entry authorization (about $7 to $20) at least 60 days before departure. Travelers with other passports should check with the Israeli consulate and tell the team early so a support letter can be prepared.",
  },
  {
    q: "Is travel insurance required?",
    a: "It is strongly recommended. The travel agent's insurance is $184 per person. If you live in New York or Washington state, the premium is based on your age and trip cost. If you live outside the USA, including Puerto Rico, Hawaii and the Virgin Islands, you need to buy your own.",
  },
  {
    q: "What is the cancellation and refund policy?",
    a: "Ask the pilgrimage team for the current terms before you send your deposit (contacts are on the pilgrimage page).",
  },
];

const tips: { title: string; body: string[] }[] = [
  {
    title: "Passport and entry",
    body: [
      "Your passport must be valid for at least 6 months after the return date (so through December 1, 2027 or later). Make sure it has blank pages.",
      "Complete Israel's online entry authorization (about $7 to $20) at least 60 days before departure, which is by about March 25, 2027.",
      "If you need a visa, tell the pilgrimage team as early as you can so they can give you the documents to apply.",
    ],
  },
  {
    title: "Before you go",
    body: [
      "Photocopy your passport, ID and travel documents and pack the copies separately from the originals.",
      "Bring enough prescription medicine for the whole trip, with a list of medicines and doses (including generic names) in case you lose the originals.",
      "A small supply of headache and stomach medicine is wise. Keep valuables and medicine in your carry-on, not in checked luggage.",
    ],
  },
  {
    title: "Luggage",
    body: [
      "Plan for one large checked bag, one medium carry-on and one personal item. The group travels by coach, and bags need to fit under the bus.",
      "Hotel and airport luggage handling is included. If you need to bring more than this, ask the team first.",
    ],
  },
  {
    title: "Weather and what to wear",
    body: [
      "Expect hot, sunny days with a lot of walking over stairs, slopes and uneven ground. Wear very comfortable shoes.",
      "Bring sunscreen and a hat or small umbrella for shade, a sweater for cooler evenings, and a swimsuit for the Dead Sea and hotel pools.",
      "Dress modestly at holy sites. Shoulders, chest and knees must be covered to enter.",
    ],
  },
  {
    title: "Meals",
    body: [
      "Breakfast and dinner are included each day. Lunches and beverages are not. On past trips lunch cost roughly $15 to $20 a day, so plan for that.",
      "Tell the team about any food allergies or dietary needs when you register.",
    ],
  },
  {
    title: "Tips and gratuities",
    body: [
      "The recommended tip is $10 per person per day for restaurant and hotel staff. Plan to carry small bills for this.",
    ],
  },
  {
    title: "Flights and jet lag",
    body: [
      "Arrive at the airport at least 3 hours before an international departure, and confirm where your checked bags are being sent.",
      "To beat jet lag, switch to destination time as you board, sleep and eat on the new schedule, drink plenty of water, and skip heavy meals and caffeine on the flight.",
      "Airlines do not share delay information with the group leaders. If your flight is delayed or changed, call the team as soon as you know.",
    ],
  },
  {
    title: "Health",
    body: [
      "Check with your own doctor and the CDC (cdc.gov) about health advice for travel to Israel.",
      "Drink bottled water, stay hydrated, wash your hands often and carry sanitizer. Try new foods in small amounts.",
      "If you have allergies or a medical condition, carry a doctor's note describing the treatment you need.",
    ],
  },
  {
    title: "Phones and power",
    body: [
      "Ask your phone provider about international plans before you leave, or buy a local SIM card, to avoid large roaming charges.",
      "Israel uses 230-volt power and its own plug types. Bring a travel adapter, and check that your chargers accept 230 volts.",
    ],
  },
  {
    title: "Safety",
    body: [
      "Stay alert as you would at home. Keep valuables out of sight, use the hotel safe, and do not keep all your money and documents in one place.",
      "Wear bag straps across your body, watch for pickpockets in crowds, and use only official taxis.",
      "Stay with the group, especially at night, and report anything lost or stolen immediately.",
    ],
  },
  {
    title: "Itinerary changes",
    body: [
      "Religious holidays and national events can close sites, sometimes without notice, and weather can change plans. The leaders may adjust the order of the program when this happens.",
      "If you arrive earlier than the group or leave later, you are responsible for your own lodging and transport on those extra days.",
    ],
  },
];

const contacts = [
  { name: "L/Evang. Bola Mustapha", phone: "2142135464", display: "(214) 213-5464" },
  { name: "Pastor Dr. H.O. Ilufoye", phone: "4432268748", display: "(443) 226-8748" },
];

export default async function PilgrimageTravelTipsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/events/pilgrimage-2026" },
              { name: "Travel tips & FAQ", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />

      {/* Hero */}
      <section className="mm-hero" style={{ background: "var(--ink)", padding: "150px clamp(20px,5vw,64px) clamp(56px,8vw,96px)", position: "relative", overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", top: -100, right: -80, width: 640, height: 520, background: "radial-gradient(circle,rgba(253,200,65,.26),transparent 65%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 860, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <Reveal>
            <Link href="/events/pilgrimage-2026" className="mm-tap" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, color: "rgba(245,246,250,.6)", textDecoration: "none", marginBottom: 28 }}>
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> Back to the pilgrimage
            </Link>
          </Reveal>
          <Reveal>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--gold)", marginBottom: 14 }}>
              Holy Land Pilgrimage · May 24 – June 1, 2027
            </div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(38px,6vw,76px)", letterSpacing: "-0.035em", color: "#fff", margin: "0 0 20px", lineHeight: 0.96, textWrap: "balance" }}>
              Travel tips &amp; FAQ
            </h1>
            <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.72)", lineHeight: 1.7, maxWidth: 640, margin: 0, textWrap: "pretty" }}>
              A little planning makes the trip smoother. Please read this before you register, and ask the team anything that is not covered here.
            </p>
          </Reveal>
        </div>
      </section>

      <PilgrimageNav current="travel-tips" />

      {/* FAQ */}
      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,48px)", letterSpacing: "-.8px", color: "var(--ink)", margin: "0 0 28px", lineHeight: 1 }}>
              Common questions
            </h2>
          </Reveal>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={Math.min(i, 4) * 40}>
                <details style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16, padding: "4px 20px" }}>
                  <summary className="mm-tap" style={{ cursor: "pointer", fontWeight: 800, fontSize: 16, color: "var(--ink)", padding: "14px 0", lineHeight: 1.4 }}>
                    {f.q}
                  </summary>
                  <p style={{ margin: "0 0 16px", fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.7 }}>{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Tips */}
      <section className="mm-sec" style={{ background: "var(--cream-2)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,48px)", letterSpacing: "-.8px", color: "var(--ink)", margin: "0 0 28px", lineHeight: 1 }}>
              Before you travel
            </h2>
          </Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: 16 }}>
            {tips.map((t, i) => (
              <Reveal key={t.title} delay={Math.min(i, 4) * 40}>
                <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 18, padding: "22px 24px", height: "100%", boxSizing: "border-box" }}>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--red)", marginBottom: 8 }}>
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, letterSpacing: "-.3px", color: "var(--ink)", margin: "0 0 12px" }}>{t.title}</h3>
                  <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                    {t.body.map((line) => (
                      <li key={line} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14.5, color: "var(--ink-soft)", lineHeight: 1.65 }}>
                        <span aria-hidden style={{ flexShrink: 0, marginTop: 8, width: 6, height: 6, borderRadius: "50%", background: "var(--gold)" }} />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="mm-sec" style={{ background: "var(--ink)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(30px,4.5vw,56px)", letterSpacing: "-1px", color: "#fff", margin: "0 0 16px", lineHeight: 1 }}>
              Still have a question?
            </h2>
            <p style={{ fontSize: "clamp(15px,1.8vw,18px)", color: "rgba(245,246,250,.65)", lineHeight: 1.7, margin: "0 0 32px" }}>
              Email the pilgrimage team or call one of the group leaders.
            </p>
            <div className="mm-actions" style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", marginBottom: 32 }}>
              <a href="mailto:cacnapilgrimage@gmail.com?subject=Holy Land Pilgrimage 2027 — Question" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 16, padding: "16px 30px", borderRadius: 999, textDecoration: "none" }}>
                Email the team →
              </a>
              <Link href="/events/pilgrimage-2026" className="press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "rgba(245,246,250,.08)", color: "var(--cream)", fontWeight: 700, fontSize: 15, padding: "16px 28px", borderRadius: 999, textDecoration: "none", border: "1px solid rgba(245,246,250,.18)" }}>
                Price &amp; registration
              </Link>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
              {contacts.map((c) => (
                <a key={c.phone} href={`tel:${c.phone}`} className="mm-tap" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(245,246,250,.06)", border: "1px solid rgba(245,246,250,.14)", borderRadius: 14, padding: "12px 18px", textDecoration: "none" }}>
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
