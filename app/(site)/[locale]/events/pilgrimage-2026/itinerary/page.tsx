import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageNav } from "@/components/pilgrimage/PilgrimageNav";
import { Reveal } from "@/components/ui/Reveal";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/events/pilgrimage-2026/itinerary";
const SECTION_PAD = "clamp(56px,7vw,90px) clamp(20px,5vw,64px)";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Sample Itinerary: Holy Land Pilgrimage 2027 | CACNA Latunde Region",
    description:
      "A sample day-by-day plan for the CACNA Latunde Region Holy Land Pilgrimage in Israel, May 24 to June 1, 2027: Caesarea, the Sea of Galilee, Nazareth, Jericho, Jerusalem, Bethlehem, Masada and the Dead Sea.",
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

// A sample only: the travel agent confirms the final day-by-day plan. No dates
// per day on purpose, and no flight times.
const days: { title: string; stops: string[]; note?: string }[] = [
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
  },
  {
    title: "Nazareth, Cana & Jericho",
    stops: [
      "Nazareth: Church of the Annunciation, Joseph's workshop and Mary's well",
      "Cana",
      "Through the Jordan Valley to Jericho and the Mount of Temptation",
      "Ascend to Jerusalem",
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
    note: "Timing depends on the final flight schedule.",
  },
  {
    title: "Fly home",
    stops: ["Transfers to the airport and the flight home"],
    note: "Timing depends on the final flight schedule.",
  },
];

export default async function PilgrimageItineraryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/events/pilgrimage-2026" },
              { name: "Sample itinerary", path: PAGE_PATH },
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
              Sample itinerary
            </h1>
            <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.72)", lineHeight: 1.7, maxWidth: 640, margin: 0, textWrap: "pretty" }}>
              Nine days in Israel, from the coast and the Sea of Galilee to Jerusalem, Bethlehem and the Dead Sea.
            </p>
          </Reveal>
        </div>
      </section>

      <PilgrimageNav current="itinerary" />

      {/* Days */}
      <section aria-labelledby="days-heading" className="mm-sec" style={{ background: "var(--cream)", padding: SECTION_PAD }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div role="note" style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "16px 20px", marginBottom: 32, background: "rgba(253,200,65,.16)", border: "1px solid rgba(253,200,65,.6)", borderRadius: 14 }}>
            <Info size={20} color="var(--ink)" strokeWidth={2.2} aria-hidden style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "var(--ink)", lineHeight: 1.6 }}>
              Sample itinerary — the final day-by-day plan will be confirmed by our travel agent.
            </p>
          </div>
          <Reveal>
            <h2 id="days-heading" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,48px)", letterSpacing: "-.8px", color: "var(--ink)", margin: "0 0 28px", lineHeight: 1 }}>
              Day by day
            </h2>
          </Reveal>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 14 }}>
            {days.map((d, i) => (
              <li key={d.title}>
                <Reveal delay={Math.min(i, 4) * 40}>
                  <article style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 18, padding: "20px 24px" }}>
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--red)", marginBottom: 6 }}>
                      Day {i + 1}
                    </div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, letterSpacing: "-.3px", color: "var(--ink)", margin: "0 0 12px" }}>{d.title}</h3>
                    <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                      {d.stops.map((s) => (
                        <li key={s} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                          <span aria-hidden style={{ flexShrink: 0, marginTop: 8, width: 6, height: 6, borderRadius: "50%", background: "var(--gold)" }} />
                          {s}
                        </li>
                      ))}
                    </ul>
                    {d.note && (
                      <p style={{ margin: "12px 0 0", fontSize: 13.5, fontStyle: "italic", color: "var(--ink-soft)", lineHeight: 1.55 }}>{d.note}</p>
                    )}
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mm-sec" style={{ background: "var(--ink)", padding: SECTION_PAD }}>
        <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(30px,4.5vw,56px)", letterSpacing: "-1px", color: "#fff", margin: "0 0 16px", lineHeight: 1 }}>
              Ready to walk where Jesus walked?
            </h2>
            <p style={{ fontSize: "clamp(15px,1.8vw,18px)", color: "rgba(245,246,250,.65)", lineHeight: 1.7, margin: "0 0 32px" }}>
              Register online, then hold your place with the $500 deposit by Zelle.
            </p>
            <div className="mm-actions" style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
              <Link href="/events/pilgrimage-2026/register" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 16, padding: "16px 30px", borderRadius: 999, textDecoration: "none" }}>
                Register now →
              </Link>
              <Link href="/events/pilgrimage-2026/travel-tips" className="press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "rgba(245,246,250,.08)", color: "var(--cream)", fontWeight: 700, fontSize: 15, padding: "16px 28px", borderRadius: 999, textDecoration: "none", border: "1px solid rgba(245,246,250,.18)" }}>
                Travel tips &amp; FAQ
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
