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

const PATH = "/events/prayer-breakfast-2026";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Prayer Breakfast 2026 — The God Who Is More Than Enough",
    description:
      "CACNA Youth and Young Adults Ministry Prayer Breakfast on Zoom, Saturday, December 12, 2026, 11:00 AM to 1:30 PM ET. Luke 5:1-7.",
    alternates: { canonical: `${SITE_URL}${PATH}` },
  };
}

const ev = specialEvents.find((e) => e.id === "prayer-breakfast-2026")!;

const JOIN_URL = "https://zoom.us/j/8900731751";
const MEETING_ID = "890 073 1751";
const PASSCODE = "CAC";

export default async function PrayerBreakfast2026Page({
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
    startDate: "2026-12-12T11:00:00-05:00",
    endDate: "2026-12-12T13:30:00-05:00",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url: JOIN_URL },
    image: `${SITE_URL}/images/prayer-breakfast-2026-flyer.jpg`,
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
            The God Who Is <span style={{ color: "var(--gold)" }}>More Than Enough</span>
          </h1>
          <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.75)", lineHeight: 1.7, maxWidth: 600, margin: 0, textWrap: "pretty" }}>
            Prayer Breakfast 2026 with the Youth and Young Adults Ministry. Luke 5:1-7. Saturday, December 12, 2026, 11:00 AM to 1:30 PM ET, on Zoom.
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
              <a href={icsDataUri(ev)} download="prayer-breakfast-2026.ics" className="press" style={ghost}>
                <Download size={16} strokeWidth={2} aria-hidden /> Apple / Outlook
              </a>
            )}
          </div>
          {!isPast && (
            <p style={{ fontSize: 16, color: "var(--cream)", margin: "22px 0 0" }}>
              Meeting ID <strong>{MEETING_ID}</strong> · Passcode <strong>{PASSCODE}</strong>
            </p>
          )}
        </div>
      </section>

      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(40px,6vw,72px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <Image
            src="/images/prayer-breakfast-2026-flyer.jpg"
            alt="Flyer for the Prayer Breakfast 2026, The God Who Is More Than Enough, Luke 5:1-7, with Evangelist Cathy Roberts, Minister in Charge, CAC Living Waters, York, PA; Pastor Adekunmi Browne, Regional Youth Coordinator; and Pastor Bolaji Oladunni, Prayer Ministry Team Lead. Saturday, December 12, 2026, 11 AM to 1:30 PM Eastern, on Zoom."
            width={1254}
            height={1254}
            sizes="(max-width: 680px) 100vw, 640px"
            style={{ width: "100%", height: "auto", borderRadius: 16, display: "block" }}
          />
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
