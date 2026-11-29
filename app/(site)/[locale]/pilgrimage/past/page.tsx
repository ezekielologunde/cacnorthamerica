import { Nav } from "@/components/navigation/Nav";
import "@/components/pilgrimage/journey/journey.css";
import "../hub.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { MoreOnPilgrimage } from "../MoreOnPilgrimage";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { REGION_NAME } from "@/lib/region";
import { editionPath, pastEditions } from "@/lib/pilgrimages";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

// Previous editions, newest first, from lib/pilgrimages.ts. Years only for
// now: no facts are recorded for them yet, and none of the photos we hold is
// tagged with a year, so no photo is placed under one.

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage/past";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Past Pilgrimages | CACNA ${REGION_NAME} Holy Land Pilgrimage`,
    description: `The CACNA ${REGION_NAME} has made a pilgrimage to the Holy Land every year since 2019. Browse the past years.`,
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

export default async function PilgrimagePastPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const past = pastEditions();
  const first = past.length > 0 ? past[past.length - 1].year : undefined;

  return (
    <main id="main-content" className="pjh">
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

      <section className="pj-hero pjh-hero--sub" aria-labelledby="pjh-past-title">
        <Image
          src="/images/pilgrimage/past/group-among-ancient-ruins.jpg"
          alt="A large group of CACNA pilgrims in caps posing among ancient stone ruins"
          fill
          preload
          sizes="100vw"
          quality={80}
          className="pj-hero__img"
          style={{ objectPosition: "50% 45%" }}
        />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href="/pilgrimage" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The pilgrimage
            </Link>
            <h1 id="pjh-past-title">
              <RevealText immediate>Past</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>pilgrimages</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead" style={{ marginBottom: 0 }}>
                We have gone to the Holy Land every year since 2019. These are the years already behind us, newest first.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pj-sec pj-cream" aria-labelledby="pjh-years-title">
        <div className="pj-wrap">
          <div className="pjh-years-head">
            <Reveal>
              <h2 id="pjh-years-title" className="pj-h2">
                By year{first ? "," : ""}
                {first && (
                  <>
                    <br />
                    <em>back to {first}.</em>
                  </>
                )}
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <p className="pj-lead">
                Each year has its own page. We are still writing them up, so for now each one points you to the photos and stories
                we hold.
              </p>
            </Reveal>
          </div>
          <Reveal>
            <ol className="pjh-years">
              {past.map((e) => (
                <li key={e.year}>
                  <Link href={editionPath(e.year)} className="pjh-year">
                    <span className="pjh-year__num">{e.year}</span>
                    <span className="pjh-year__label">The {e.year} pilgrimage</span>
                    <span className="pjh-year__go" aria-hidden>
                      <ArrowRight size={18} strokeWidth={2.5} />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="pj-sec pj-sand" aria-labelledby="pjh-notes-title">
        <div className="pj-wrap">
          <Reveal>
            <h2 id="pjh-notes-title" className="pj-h2">Photos and stories</h2>
          </Reveal>
          <div className="pjh-notes">
            <Reveal>
              <div className="pj-box pjh-prose" style={{ height: "100%" }}>
                <h3 className="pj-h3">Not yet sorted by year</h3>
                <p>
                  The photographs we have from these years are not yet sorted by year, so for now they hang together in{" "}
                  <Link href="/pilgrimage/gallery">the gallery</Link>. What pilgrims wrote about their journey is in{" "}
                  <Link href="/pilgrimage/stories">their stories</Link>.
                </p>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="pj-box pjh-prose" style={{ height: "100%" }}>
                <h3 className="pj-h3">More to come</h3>
                <p>More years&apos; photos and stories will be added here as pilgrims send them in.</p>
                <p>
                  Going this time? <Link href="/pilgrimage">The pilgrimage page</Link> has the trip that is open now.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <MoreOnPilgrimage omit="past" />
      <FooterExperience />
    </main>
  );
}
