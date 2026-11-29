import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageVideoEmbed } from "@/components/pilgrimage/PilgrimageVideoEmbed";
import { Reveal } from "@/components/ui/Reveal";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE, SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { publishedVideos } from "@/lib/pilgrimageVideos";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage/videos";

/** The church YouTube channel, from SITE.sameAs (never a made-up URL). */
const YOUTUBE_CHANNEL = SITE.sameAs.find((u) => u.includes("youtube.com"));

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Pilgrimage Videos: Holy Land Pilgrimage | CACNA Latunde Region",
    description:
      "Videos from past CACNA Holy Land pilgrimages, a yearly tradition since 2019, and a link to the CACNA YouTube channel.",
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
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
    <main id="main-content">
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

      {/* Header */}
      <section className="mm-hero" style={{ background: "var(--ink)", padding: "150px clamp(20px,5vw,64px) clamp(48px,7vw,80px)", position: "relative", overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", top: -100, right: -80, width: 640, height: 520, maxWidth: "100%", background: "radial-gradient(circle,rgba(253,200,65,.22),transparent 65%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 860, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <Reveal>
            <nav aria-label="Breadcrumb" style={{ marginBottom: 28 }}>
              <Link href="/pilgrimage" className="mm-tap" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, color: "rgba(245,246,250,.6)", textDecoration: "none" }}>
                <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> Holy Land Pilgrimage
              </Link>
            </nav>
          </Reveal>
          <Reveal>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--gold)", marginBottom: 14 }}>
              A CACNA tradition since 2019
            </div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(38px,6vw,76px)", letterSpacing: "-0.035em", color: "#fff", margin: "0 0 20px", lineHeight: 0.96, textWrap: "balance" }}>
              Pilgrimage videos
            </h1>
            <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.72)", lineHeight: 1.7, maxWidth: 640, margin: 0, textWrap: "pretty" }}>
              Watch moments from past CACNA pilgrimages to the Holy Land.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto" }}>
          {videos.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: 24 }}>
              {videos.map((v, i) => (
                <Reveal key={v.youtubeId} delay={Math.min(i, 4) * 40}>
                  <article style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 22, padding: 14, height: "100%", boxSizing: "border-box" }}>
                    <PilgrimageVideoEmbed youtubeId={v.youtubeId} title={v.title} />
                    <div style={{ padding: "16px 8px 6px" }}>
                      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--red)", marginBottom: 6 }}>Pilgrimage {v.year}</div>
                      <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 21, letterSpacing: "-.3px", color: "var(--ink)", margin: "0 0 8px", lineHeight: 1.25 }}>{v.title}</h2>
                      {v.description && <p style={{ margin: 0, fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.65 }}>{v.description}</p>}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <div style={{ maxWidth: 720, margin: "0 auto", background: "var(--paper)", border: "1px dashed var(--line)", borderRadius: 22, padding: "clamp(28px,5vw,48px)", textAlign: "center" }}>
                <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(22px,3vw,32px)", color: "var(--ink)", margin: "0 0 10px", lineHeight: 1.2, textWrap: "balance" }}>
                  Videos from past pilgrimages are coming soon
                </p>
                <p style={{ fontSize: 16, color: "var(--ink-soft)", margin: "0 0 22px", lineHeight: 1.7 }}>
                  In the meantime, services and events from across CACNA are on our YouTube channel.
                </p>
                {YOUTUBE_CHANNEL && (
                  <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 15, padding: "0 26px", borderRadius: 999, textDecoration: "none" }}>
                    Visit our YouTube channel<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
