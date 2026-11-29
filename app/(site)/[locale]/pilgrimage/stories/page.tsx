import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { StoryForm } from "@/components/pilgrimage/StoryForm";
import { Reveal } from "@/components/ui/Reveal";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { approvedStories } from "@/lib/pilgrimageStories";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage/stories";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Pilgrim Stories: Holy Land Pilgrimage | CACNA Latunde Region",
    description:
      "Stories from pilgrims on the yearly CACNA Holy Land Pilgrimage, shared in their own words. Been on a CACNA pilgrimage? Share yours.",
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

export default async function PilgrimageStoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const stories = approvedStories();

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
              { name: "Stories", path: PAGE_PATH },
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
              Pilgrim stories
            </h1>
            <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.72)", lineHeight: 1.7, maxWidth: 640, margin: 0, textWrap: "pretty" }}>
              What the Holy Land meant to the people who went, in their own words.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Stories, or the honest empty state */}
      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          {stories.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {stories.map((s, i) => (
                <Reveal key={`${s.name}-${s.year}-${i}`} delay={Math.min(i, 4) * 40}>
                  <figure style={{ margin: 0, background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(24px,4vw,40px)", display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
                    {s.photo && (
                      <Image src={s.photo} alt={s.name} width={96} height={96} style={{ borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                    )}
                    <div style={{ flex: "1 1 260px", minWidth: 0 }}>
                      <blockquote style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "clamp(20px,2.6vw,28px)", lineHeight: 1.4, color: "var(--ink)", letterSpacing: "-.3px", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
                        <span aria-hidden style={{ color: "var(--gold)" }}>&ldquo;</span>{s.quote}<span aria-hidden style={{ color: "var(--gold)" }}>&rdquo;</span>
                      </blockquote>
                      <figcaption style={{ marginTop: 18, fontSize: 14, fontWeight: 700, color: "var(--ink-soft)" }}>
                        {s.name}
                        {s.place ? `, ${s.place}` : ""}
                        <span style={{ color: "var(--red)" }}> · Pilgrimage {s.year}</span>
                      </figcaption>
                    </div>
                  </figure>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <div style={{ background: "var(--paper)", border: "1px dashed var(--line)", borderRadius: 22, padding: "clamp(28px,5vw,48px)", textAlign: "center" }}>
                <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(22px,3vw,32px)", color: "var(--ink)", margin: "0 0 10px", lineHeight: 1.2, textWrap: "balance" }}>
                  Stories from our pilgrims are coming.
                </p>
                <p style={{ fontSize: 16, color: "var(--ink-soft)", margin: "0 0 22px", lineHeight: 1.7 }}>
                  Been on a CACNA pilgrimage? Share yours.
                </p>
                <a href="#share" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 15, padding: "0 26px", borderRadius: 999, textDecoration: "none" }}>
                  Share your story
                </a>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Share your story */}
      <section id="share" className="mm-sec" style={{ background: "var(--cream-2)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)", scrollMarginTop: 80 }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.7, margin: "0 0 20px" }}>
            The pilgrimage team reads every story before anything goes on the site, and only publishes the ones you say yes to.
          </p>
          <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(22px,4vw,36px)" }}>
            <StoryForm />
          </div>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
