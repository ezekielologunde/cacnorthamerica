import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "./videos.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageVideoEmbed } from "@/components/pilgrimage/PilgrimageVideoEmbed";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { regionTitle } from "@/lib/region";
import { publishedVideos } from "@/lib/pilgrimageVideos";
import { currentEdition, editionPath, openEdition } from "@/lib/pilgrimages";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage/videos";

/** The church YouTube channel, from SITE.sameAs (never a made-up URL). */
const YOUTUBE_CHANNEL = SITE.sameAs.find((u) => u.includes("youtube.com"));

const HERO = {
  src: "/images/pilgrimage/past/group-on-a-wooden-boat.jpg",
  alt: "Pilgrims in white caps sitting side by side on a wooden bench aboard a boat",
};
const EMPTY_PHOTO = {
  src: "/images/pilgrimage/past/jordan-river-baptism-1.jpg",
  alt: "A man in a white robe raises his hand in prayer over a woman standing waist-deep in the river",
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: regionTitle("Pilgrimage Videos: Holy Land Pilgrimage"),
    description:
      "Videos from past CACNA Holy Land pilgrimages, a yearly tradition since 2019, and a link to the CACNA YouTube channel.",
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

function MoreOnThePilgrimage() {
  const current = currentEdition();
  const links = [
    ...(current
      ? [
          { href: editionPath(current.year), label: "The journey" },
          { href: editionPath(current.year, "itinerary"), label: "Itinerary" },
          { href: editionPath(current.year, "travel-tips"), label: "Travel tips & FAQ" },
          ...(openEdition(current.year) ? [{ href: editionPath(current.year, "register"), label: "Register" }] : []),
        ]
      : []),
    { href: "/pilgrimage/gallery", label: "Photo gallery" },
    { href: "/pilgrimage/stories", label: "Pilgrim stories" },
    { href: "/pilgrimage/past", label: "Past pilgrimages" },
  ];
  return (
    <section className="pj-sec pj-cream" aria-labelledby="pv-more-title">
      <div className="pj-wrap">
        <h2 id="pv-more-title" className="pj-h3">More on the pilgrimage</h2>
        <ul className="pv-more">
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

export default async function PilgrimageVideosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const videos = publishedVideos();

  return (
    <main id="main-content" className="pv-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/pilgrimage" },
              { name: "Videos", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />

      {/* Hero: pilgrims out on the water, under the site's ink overlay */}
      <section className="pj-hero pv-hero" aria-labelledby="pv-title">
        <Image src={HERO.src} alt={HERO.alt} fill preload sizes="100vw" quality={80} className="pj-hero__img" />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href="/pilgrimage" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The pilgrimage
            </Link>
            <h1 id="pv-title">
              <RevealText immediate>Pilgrimage</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>videos</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead">
                Moments from past CACNA pilgrimages to the Holy Land: the river, the boat, the old city streets, as the pilgrims saw them.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pj-sec pj-cream" aria-labelledby="pv-videos-title">
        <div className="pj-wrap">
          {videos.length > 0 ? (
            <>
              <Reveal>
                <h2 id="pv-videos-title" className="pj-h2">Watch <em>the road.</em></h2>
                <p className="pj-lead" style={{ marginBottom: "clamp(28px,4vw,44px)" }}>
                  Each video loads from YouTube only when you press play.
                </p>
              </Reveal>
              <ul className="pv-grid">
                {videos.map((v, i) => (
                  <li key={v.youtubeId}>
                    <Reveal delay={Math.min(i, 4) * 40} style={{ height: "100%" }}>
                      <article className="pv-card" aria-labelledby={`pv-v-${v.youtubeId}`}>
                        <PilgrimageVideoEmbed youtubeId={v.youtubeId} title={v.title} />
                        <div className="pv-card__body">
                          <p className="pv-card__year">{v.year ? `Pilgrimage ${v.year}` : "Past pilgrimage"}</p>
                          <h3 id={`pv-v-${v.youtubeId}`} className="pj-h3">{v.title}</h3>
                          {v.description && <p>{v.description}</p>}
                        </div>
                      </article>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <Reveal>
              <div className="pv-empty">
                <div className="pv-empty__img">
                  <Image src={EMPTY_PHOTO.src} alt={EMPTY_PHOTO.alt} fill sizes="(max-width: 720px) 100vw, 520px" />
                </div>
                <div className="pv-empty__body">
                  <h2 id="pv-videos-title" className="pv-empty__title">Videos from past pilgrimages are coming soon.</h2>
                  <p>In the meantime, services and events from across CACNA are on our YouTube channel.</p>
                  {YOUTUBE_CHANNEL && (
                    <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="pj-btn pj-btn--gold pv-btn-gold press">
                      Visit our YouTube channel
                      <ExternalLink size={17} strokeWidth={2.4} aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <MoreOnThePilgrimage />

      <FooterExperience />
    </main>
  );
}
