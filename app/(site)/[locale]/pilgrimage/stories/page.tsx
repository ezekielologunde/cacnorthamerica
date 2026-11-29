import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "./stories.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { StoryForm } from "@/components/pilgrimage/StoryForm";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { regionTitle } from "@/lib/region";
import { approvedStories } from "@/lib/pilgrimageStories";
import { currentEdition, editionPath, openEdition } from "@/lib/pilgrimages";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage/stories";

const HERO = {
  src: "/images/pilgrimage/past/guide-teaching-the-group.jpg",
  alt: "A tour guide points to a sign as pilgrims in white shirts, caps and face masks listen",
};
const EMPTY_PHOTO = {
  src: "/images/pilgrimage/past/group-resting-on-stone-steps.jpg",
  alt: "Pilgrims in yellow shirts and white caps resting on pale stone steps",
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: regionTitle("Pilgrim Stories: Holy Land Pilgrimage"),
    description:
      "Stories from pilgrims on the yearly CACNA Holy Land Pilgrimage, shared in their own words. Been on a CACNA pilgrimage? Share yours.",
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
    { href: "/pilgrimage/videos", label: "Videos" },
    { href: "/pilgrimage/past", label: "Past pilgrimages" },
  ];
  return (
    <section className="pj-sec pj-cream" aria-labelledby="ps-more-title">
      <div className="pj-wrap">
        <h2 id="ps-more-title" className="pj-h3">More on the pilgrimage</h2>
        <ul className="ps-more">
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

export default async function PilgrimageStoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const stories = approvedStories();

  return (
    <main id="main-content" className="ps-page">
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

      {/* Hero: pilgrims listening to the guide, under the site's ink overlay */}
      <section className="pj-hero ps-hero" aria-labelledby="ps-title">
        <Image src={HERO.src} alt={HERO.alt} fill preload sizes="100vw" quality={80} className="pj-hero__img" />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__grid">
          <div>
            <Link href="/pilgrimage" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The pilgrimage
            </Link>
            <h1 id="ps-title">
              <RevealText immediate>Pilgrim</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>stories</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead">
                What the Holy Land meant to the people who went, in their own words. Every year since 2019 we have gone together; these are the moments pilgrims carried home.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="pj-hero__actions">
                <a href="#share" className="pj-btn pj-btn--gold ps-btn-gold press">Share your story</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Stories, or the honest empty state */}
      <section className="pj-sec pj-cream" aria-labelledby="ps-stories-title">
        <div className="pj-wrap">
          {stories.length > 0 ? (
            <>
              <Reveal>
                <h2 id="ps-stories-title" className="pj-h2">In their <em>own words.</em></h2>
                <p className="pj-lead" style={{ marginBottom: "clamp(28px,4vw,44px)" }}>
                  Shared by pilgrims who said yes to publishing them, and read by the pilgrimage team first.
                </p>
              </Reveal>
              <ul className="ps-stories">
                {stories.map((s, i) => (
                  <li key={`${s.name}-${s.year}-${i}`}>
                    <Reveal delay={Math.min(i, 4) * 40}>
                      <figure className={s.photo ? "ps-story ps-story--photo" : "ps-story"}>
                        {s.photo && (
                          <div className="ps-story__photo">
                            <Image src={s.photo} alt={s.name} fill sizes="112px" />
                          </div>
                        )}
                        <div>
                          <blockquote>{s.quote}</blockquote>
                          <figcaption>
                            <strong>{s.name}</strong>
                            {s.place && <span>{s.place}</span>}
                            <span className="ps-story__year">Pilgrimage {s.year}</span>
                          </figcaption>
                        </div>
                      </figure>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <Reveal>
              <div className="ps-empty">
                <div className="ps-empty__img">
                  <Image src={EMPTY_PHOTO.src} alt={EMPTY_PHOTO.alt} fill sizes="(max-width: 720px) 100vw, 460px" />
                </div>
                <div className="ps-empty__body">
                  <h2 id="ps-stories-title" className="ps-empty__title">Stories from our pilgrims are coming.</h2>
                  <p>Been on a CACNA pilgrimage? Share yours.</p>
                  <a href="#share" className="pj-btn pj-btn--gold ps-btn-gold press">Share your story</a>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Share your story */}
      <section id="share" className="pj-sec pj-sand" aria-labelledby="ps-share-title" style={{ scrollMarginTop: 72 }}>
        <div className="pj-wrap ps-share">
          <Reveal className="ps-share__intro">
            <h2 id="ps-share-title" className="pj-h2">Share your <em>story.</em></h2>
            <p className="pj-lead">A place, a moment, a prayer: tell us what the pilgrimage meant to you.</p>
            <ul className="ps-share__points">
              <li><Check size={20} strokeWidth={2.6} aria-hidden /><span>The pilgrimage team reads every story before anything goes on the site.</span></li>
              <li><Check size={20} strokeWidth={2.6} aria-hidden /><span>We only publish the ones you say yes to.</span></li>
              <li><Check size={20} strokeWidth={2.6} aria-hidden /><span>Only your first name, city or church and year appear with it; never your email.</span></li>
            </ul>
          </Reveal>
          <div className="ps-sheet">
            <StoryForm />
          </div>
        </div>
      </section>

      <MoreOnThePilgrimage />

      <FooterExperience />
    </main>
  );
}
