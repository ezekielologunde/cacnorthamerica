import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { PastEventBanner } from "@/components/events/PastEventBanner";
import { FooterExperience } from "@/components/sections/FooterExperience";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarPlus, Download, Video } from "lucide-react";
import { specialEvents, googleCalUrl, icsDataUri, isEventPast } from "@/lib/events";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PATH = "/events/prayer-fasting-2027";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "21 Days of Prayer & Fasting 2027",
    description:
      "CACNA Youth and Young Adults Ministry: 21 days of prayer and fasting, January 3–23, 2027, 9:00 PM ET nightly on Zoom. Haggai 2:9.",
    alternates: { canonical: `${SITE_URL}${PATH}` },
    openGraph: {
      title: "21 Days of Prayer & Fasting 2027",
      url: `${SITE_URL}${PATH}`,
      images: [{ url: "/images/prayer-fasting-2027-flyer.jpg", width: 1122, height: 1402 }],
    },
  };
}

const ev = specialEvents.find((e) => e.id === "prayer-fasting-2027")!;

const JOIN_URL = "https://zoom.us/j/8900731751";
const MEETING_ID = "890 073 1751";
const PASSCODE = "CAC";

/** Prayer leads from the CACNAYYAM schedule. Phone numbers are deliberately left out. */
const LEADERS = [
  ["Sun, Jan 3", "Pastor Browne", "CACFITA", "Brooklyn, NY"],
  ["Mon, Jan 4", "Evg. Ife", "EDCC", "Canada"],
  ["Tue, Jan 5", "Pastor Ibironke", "Tampa Zone", "Florida"],
  ["Wed, Jan 6", "Dcn Jenn", "CACFITA", "New York"],
  ["Thu, Jan 7", "Pastor Adegoke", "Cornerstone", "Maryland"],
  ["Fri, Jan 8", "Pastor Ajasin", "Manhattan DCC", "New York"],
  ["Sat, Jan 9", "Dcn. Essence", "CACFITA", "New York"],
  ["Sun, Jan 10", "Pastor Ademoye", "Cornerstone", "Ohio"],
  ["Mon, Jan 11", "Sis. Cynthia", "VOC Canada Zone", "Canada"],
  ["Tue, Jan 12", "Pastor Soile", "California DCC", "California"],
  ["Wed, Jan 13", "Pastor Ilufoye", "Baltimore DCC", "Maryland"],
  ["Thu, Jan 14", "Evg. Jesse", "Washington DCC", "Maryland"],
  ["Fri, Jan 15", "Evg. Shadare", "Washington DCC", "Maryland"],
  ["Sat, Jan 16", "Pastor Oyewusi", "CACFITA", "New York"],
  ["Sun, Jan 17", "Pastor Adjovi", "CACFITA", "New York"],
  ["Mon, Jan 18", "Pastor John Lord", "NW Zone", "Maryland"],
  ["Tue, Jan 19", "Evg. Adegoke", "Cornerstone", "Maryland"],
  ["Wed, Jan 20", "Pastor Bo", "CACFITA", "New York"],
  ["Thu, Jan 21", "Evg. Adekunle", "Manhattan DCC", "New York"],
  ["Fri, Jan 22", "Pastor Oladunni", "EDCC", "Bronx, NY"],
  ["Sat, Jan 23", "Pastor Browne", "CACFITA", "Brooklyn, NY"],
] as const;

export default async function PrayerFasting2027Page({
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
    startDate: "2027-01-03T21:00:00-05:00",
    endDate: "2027-01-23T23:59:00-05:00",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url: JOIN_URL },
    image: `${SITE_URL}/images/prayer-fasting-2027-flyer.jpg`,
    organizer: { "@type": "Church", name: SITE.name, url: SITE_URL },
    url: `${SITE_URL}${PATH}`,
  };

  const ghost = { display: "inline-flex", alignItems: "center", gap: 9, background: "rgba(245,246,250,.09)", color: "var(--cream)", fontWeight: 700, fontSize: 15, padding: "15px 26px", borderRadius: 999, textDecoration: "none", border: "1px solid rgba(245,246,250,.2)" } as const;

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Events", path: "/calendar" }, { name: ev.navLabel ?? ev.title, path: PATH }])).replace(/</g, "\\u003c") }} />
      <Nav heroDark />
      {isPast && <PastEventBanner />}

      <section className="mm-hero" style={{ background: "var(--ink)", padding: "150px clamp(20px,5vw,64px) clamp(56px,7vw,90px)" }}>
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          <Link href="/calendar" style={{ display: "inline-flex", alignItems: "center", gap: 7, minHeight: 44, fontSize: 13, fontWeight: 700, color: "rgba(245,246,250,.6)", textDecoration: "none", marginBottom: 24 }}>
            <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> All events
          </Link>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(36px,5.5vw,68px)", letterSpacing: "-0.03em", color: "#fff", margin: "0 0 20px", lineHeight: 1, textWrap: "balance" }}>
            Greater Glory. <span style={{ color: "var(--gold)" }}>Greater Impact.</span>
          </h1>
          <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.75)", lineHeight: 1.7, maxWidth: 600, margin: 0, textWrap: "pretty" }}>
            21 days of prayer and fasting with the Youth and Young Adults Ministry. Haggai 2:9. January 3–23, 2027, 9:00 PM ET nightly, on Zoom.
          </p>
          <div className="mm-actions" style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 32 }}>
            {!isPast && (
              <a href={JOIN_URL} target="_blank" rel="noopener noreferrer" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 16, padding: "15px 28px", borderRadius: 999, textDecoration: "none" }}>
                <Video size={17} strokeWidth={2} aria-hidden /> Join on Zoom →
              </a>
            )}
            {!isPast && (
              <a href={googleCalUrl(ev)} target="_blank" rel="noopener noreferrer" className="press" style={ghost}>
                <CalendarPlus size={17} strokeWidth={2} aria-hidden /> Add to Calendar
              </a>
            )}
            {!isPast && (
              <a href={icsDataUri(ev)} download="prayer-fasting-2027.ics" className="press" style={ghost}>
                <Download size={16} strokeWidth={2} aria-hidden /> Apple / Outlook
              </a>
            )}
          </div>
          {!isPast && (
            <p style={{ fontSize: 16, color: "var(--cream)", margin: "22px 0 0" }}>
              Meeting ID <strong>{MEETING_ID}</strong> · Passcode <strong>{PASSCODE}</strong>
            </p>
          )}
          {!isPast && (
            <p style={{ fontSize: 16, color: "var(--cream)", margin: "10px 0 0" }}>
              Grand finale: <strong>Here in His Presence</strong>, an overnight prayer gathering at CAC Village, January 22–23.
            </p>
          )}
        </div>
      </section>

      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(40px,6vw,72px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <Image
            src="/images/prayer-fasting-2027-flyer.jpg"
            alt="Flyer for 21 Days of Prayer and Fasting 2027, Greater Glory, Greater Impact, Haggai 2:9, January 3 to 23, 2027, daily prayer at 9 PM Eastern on Zoom. Grand finale, Here in His Presence overnight prayer gathering, January 22 to 23 at CAC Village."
            width={1122}
            height={1402}
            sizes="(max-width: 680px) 100vw, 640px"
            style={{ width: "100%", height: "auto", borderRadius: 16, display: "block" }}
          />
        </div>
      </section>

      <section className="mm-sec" style={{ background: "var(--paper)", padding: "clamp(40px,6vw,72px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,3.5vw,40px)", color: "var(--ink)", margin: "0 0 20px" }}>Who leads each night</h2>
          <div style={{ overflowX: "auto" }} tabIndex={0} role="region" aria-label="Prayer lead schedule">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15, color: "var(--ink)" }}>
              <thead>
                <tr>
                  {["Date", "Prayer lead", "DCC / Zone", "Location"].map((h) => (
                    <th key={h} scope="col" style={{ textAlign: "left", padding: "10px 12px", borderBottom: "2px solid var(--ink)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {LEADERS.map(([date, lead, zone, place]) => (
                  <tr key={date} style={{ borderBottom: "1px solid var(--line)" }}>
                    <th scope="row" style={{ textAlign: "left", padding: "10px 12px", fontWeight: 600, whiteSpace: "nowrap" }}>{date}</th>
                    <td style={{ padding: "10px 12px", fontWeight: 700 }}>{lead}</td>
                    <td style={{ padding: "10px 12px" }}>{zone}</td>
                    <td style={{ padding: "10px 12px" }}>{place}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
