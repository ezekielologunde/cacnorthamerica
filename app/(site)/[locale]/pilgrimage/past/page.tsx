import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageHeroBand } from "@/components/pilgrimage/PilgrimageHeroBand";
import Link from "next/link";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { editionPath, pastEditions } from "@/lib/pilgrimages";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

// Previous editions, newest first, from lib/pilgrimages.ts. Years only for
// now: no facts are recorded for them yet.

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage/past";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Past Pilgrimages | CACNA Latunde Region Holy Land Pilgrimage",
    description: "The CACNA Latunde Region has made a pilgrimage to the Holy Land every year since 2019. Browse the past years.",
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

export default async function PilgrimagePastPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const past = pastEditions();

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
              { name: "Past pilgrimages", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />
      <PilgrimageHeroBand
        title="Past pilgrimages"
        image="/images/pilgrimage/past/group-among-ancient-ruins.jpg"
        imageAlt="A large group of CACNA pilgrims in caps posing among ancient stone ruins"
        intro={<>A journey to the Holy Land every year since 2019.</>}
      />
      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,3.5vw,42px)", color: "var(--ink)", margin: "0 0 20px" }}>By year</h2>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", gap: 12 }}>
            {past.map((e) => (
              <li key={e.year}>
                <Link href={editionPath(e.year)} className="mm-tap" style={{ display: "inline-block", padding: "12px 20px", borderRadius: 14, background: "var(--paper)", border: "1px solid var(--line)", color: "var(--ink)", fontWeight: 800, textDecoration: "none" }}>
                  {e.year}
                </Link>
              </li>
            ))}
          </ul>
          <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.65, margin: "24px 0 0" }}>
            See the <Link href="/pilgrimage/gallery" style={{ color: "var(--red)", fontWeight: 700 }}>photo gallery</Link>,{" "}
            <Link href="/pilgrimage/stories" style={{ color: "var(--red)", fontWeight: 700 }}>pilgrim stories</Link> and{" "}
            <Link href="/pilgrimage/videos" style={{ color: "var(--red)", fontWeight: 700 }}>videos</Link> from earlier groups.
          </p>
        </div>
      </section>
      <FooterExperience />
    </main>
  );
}
