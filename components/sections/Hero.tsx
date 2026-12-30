"use client";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState, useEffect, useMemo, useSyncExternalStore } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Magnetic } from "@/components/ui/Magnetic";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { haptic } from "@/lib/haptics";
import { conventionToFeature, currentOrNextConvention, dateRangeLabel, hasExternalRegistrationUrl, CONVENTION_VENUE_SHORT } from "@/lib/conventions";
import { specialEvents, isEventPast, hasEventStarted, PILGRIMAGE_EVENT_ID, type ChurchEvent } from "@/lib/events";
import { POSTS, CONVENTION_RECAP_SLUG, type BlogPost } from "@/lib/blog";
import { GIVING_CAMPAIGNS } from "@/lib/giving";
import { homePrograms } from "@/lib/homePage";
import "./home-mobile.css";

// The hero's one persistent background -- every slide's text crossfades on
// top of the same clip instead of each slide bringing its own photo/video/
// gradient.
//
// This was previously the channel's "current livestream" video id, which
// silently broke: outside of an active broadcast that id just shows a
// static "Live stream offline" placeholder, with no error or console
// signal. This id is a fixed upload from the real CACNA North America
// channel instead (Revival Night, 2026 Convention Day 5), so it never goes
// "offline" regardless of whether anything is currently streaming. Starts
// at 3:32, where the congregation is standing in worship rather than the
// stream's dead air before the program begins.
const HERO_BG_VIDEO = { videoId: "SFXZsCZPD0I", start: 212, poster: "/images/cac-congregation-worship.jpg", alt: "CACNA congregation in worship" };

interface Slide {
  key: string;
  /** Omitted where it would only repeat the title. */
  eyebrow?: string;
  title: string;
  /** A full sentence or long name, set smaller. */
  long?: boolean;
  desc: string;
  cta: { label: string; href: string; external?: boolean };
  /** A portrait (e.g. a person's headshot) shown inline in the content next
   *  to the text, since the hero background is now the one persistent video
   *  rather than a per-slide image a portrait could substitute for. */
  inlineImage?: { src: string; alt: string };
  /** A small portrait flyer card that links to the event page. */
  flyer?: { src: string; alt: string; href: string };
  /** Extra navigation for the Welcome slide only — points visitors to the
   *  site's other important sections instead of a single CTA. */
  quickLinks?: { label: string; href: string }[];
}

/** Builds the rotating slide deck — a real news-and-events carousel (the
 *  "college homepage" pattern) instead of one fixed hero message. Every
 *  slide is real CACNA content: the adaptive convention state, real
 *  upcoming events, a real giving campaign, and the latest real post.
 *  Slides for events that have already passed simply don't get built. */
/** The newest post, picked on the server so posts published from
 *  /admin/blog reach the hero too; only the fields the slide shows. */
export type HeroPost = Pick<BlogPost, "slug" | "title" | "excerpt" | "href" | "image">;

function useSlides(latestFromServer?: HeroPost): Slide[] {
  return useMemo(() => {
    const slides: Slide[] = [];

    slides.push({
      key: "welcome",
      title: "Welcome to CACNA",
      desc: "The corporate home of Christ Apostolic Church across North & South America (Latunde Region) — part of a global family headquartered in Nigeria.",
      cta: { label: "About CACNA", href: "/about" },
      quickLinks: [
        { label: "Our Ministries", href: "/ministries" },
        { label: "Watch Online", href: "/online" },
        { label: "Find a Zone", href: "/zones" },
      ],
    });

    const { cy: featuredCy, state } = conventionToFeature();
    const nextCy = currentOrNextConvention();
    const showRecap = state === "live" || state === "concluded-recent";
    const recapPost = POSTS.find((p) => p.slug === CONVENTION_RECAP_SLUG);
    slides.push({
      key: "convention",
      eyebrow: showRecap ? (state === "live" ? "Live Now" : "Just Concluded") : nextCy.registrationUrl ? "Registration Open" : "Save the Date",
      title: showRecap ? `CACNA ${featuredCy.year} Convention` : `CACNA ${nextCy.year} Annual Convention`,
      long: true,
      desc: showRecap
        ? "The Convention Chairman's closing message of thanks to every speaker, volunteer, and family."
        : `${nextCy.theme ? `“${nextCy.theme}” · ` : ""}${dateRangeLabel(nextCy)} · ${CONVENTION_VENUE_SHORT}`,
      flyer: !showRecap && nextCy.flyers ? { src: nextCy.flyers.leaders, alt: nextCy.flyers.alt.leaders, href: nextCy.href } : undefined,
      cta: showRecap
        ? { label: "Read the Closing Message", href: recapPost ? (recapPost.href ?? `/blog/${recapPost.slug}`) : featuredCy.href }
        : nextCy.registrationUrl && !hasExternalRegistrationUrl(nextCy)
          ? { label: "Register Now", href: nextCy.registrationUrl }
          : { label: "Event Details", href: nextCy.href },
    });

    slides.push({
      key: "mission",
      eyebrow: "Our Mission",
      title: "Raising generations of believers liberated through the light of God’s Word and prayer.",
      long: true,
      desc: "Preach the whole Gospel, in a clear and undiluted manner.",
      cta: { label: "Find a church", href: "/zones" },
    });

    // Upcoming programs, soonest first; each drops off once it is over.
    const upcoming = specialEvents
      .filter((e: ChurchEvent) => !e.id.startsWith("cacna-convention-") && !e.recurDay && !e.recurMonthly && !isEventPast(e) && !(e.id === PILGRIMAGE_EVENT_ID && hasEventStarted(e)))
      .sort((x, y) => x.startLocal.localeCompare(y.startLocal));
    for (const ev of homePrograms(upcoming, PILGRIMAGE_EVENT_ID, 3)) {
      slides.push(ev.id === PILGRIMAGE_EVENT_ID
        ? {
            key: "pilgrimage",
            eyebrow: "Holy Land Pilgrimage",
            title: "Israel, May 24 – 31, 2027 · $3,859",
            desc: "Reserve your seat with a $500 deposit, due now. Flights from JFK are included.",
            cta: { label: "See Details & Register", href: ev.href ?? "/calendar" },
          }
        : {
            key: ev.id,
            eyebrow: ev.daily ? "Prayer & Fasting" : "Upcoming Program",
            title: ev.title,
            long: ev.title.length > 24,
            desc: `${ev.dateLabel} · ${ev.timeLabel}`,
            flyer: ev.flyer ? { src: ev.flyer, alt: ev.title, href: ev.href ?? "/calendar" } : undefined,
            cta: { label: "Program Details", href: ev.href ?? "/calendar" },
          });
    }

    const latestPost: HeroPost | undefined = latestFromServer ?? [...POSTS]
      .filter((p) => p.slug !== CONVENTION_RECAP_SLUG)
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso))[0];
    if (latestPost) {
      // A portrait photo (e.g. a person's headshot) still works as the small
      // inline circle below; a landscape photo has nowhere to go now that
      // the hero background is the one persistent video rather than a
      // per-slide image — it stays visible on the post's own page.
      const isPortrait = latestPost.image?.orientation === "portrait";
      slides.push({
        key: "news",
        eyebrow: "Latest News",
        title: latestPost.title,
        long: latestPost.title.length > 24,
        desc: latestPost.excerpt,
        cta: { label: "Read the Post", href: latestPost.href ?? `/blog/${latestPost.slug}` },
        inlineImage: latestPost.image && isPortrait
          ? { src: latestPost.image.url, alt: latestPost.image.alt }
          : undefined,
      });
    }

    const givingCampaign = GIVING_CAMPAIGNS[0];
    if (givingCampaign) {
      slides.push({
        key: "giving",
        eyebrow: givingCampaign.eyebrow,
        title: givingCampaign.title,
        desc: givingCampaign.adBlurb,
        cta: { label: "Give Now", href: "/giving" },
      });
    }

    return slides;
  }, [latestFromServer]);
}

/** Mobile browsers apply much stricter iframe-autoplay policies than
 *  desktop -- confirmed live: this same embed that plays fine at desktop
 *  widths renders as a plain black frame on a mobile viewport/user-agent,
 *  with no thumbnail, no error, nothing to recover from. Skipping the
 *  video below 640px and showing the poster photo instead (same idea as
 *  the reduced-motion fallback) is more reliable than gambling on
 *  autoplay support. */
function useIsNarrowViewport(breakpoint: number): boolean {
  const query = `(max-width: ${breakpoint}px)`;
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    // Server render (and hydration) assume a wide viewport, as before.
    () => false,
  );
}

export function Hero({ latestPost }: { latestPost?: HeroPost } = {}) {
  const ref = useRef<HTMLElement>(null);
  // The server cannot know the motion setting, so the first client render
  // must match its HTML; the real setting applies once hydrated.
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);
  const prefersReduced = useReducedMotion();
  const reduce = hydrated && prefersReduced;
  const narrow = useIsNarrowViewport(640);
  const slides = useSlides(latestPost);

  const [index, setIndex] = useState(0);
  // paused: transient (hover / focus / touch). userPaused: the visitor's own
  // choice via the Pause button or by using a slide control (WCAG 2.2.2).
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const playing = !reduce && !paused && !userPaused && slides.length > 1;

  useEffect(() => {
    if (reduce || paused || userPaused || slides.length <= 1) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, [reduce, paused, userPaused, slides.length]);

  function goTo(i: number) {
    haptic("selection");
    setUserPaused(true);
    setIndex(((i % slides.length) + slides.length) % slides.length);
  }

  const slide = slides[index];

  return (
    <header
      ref={ref}
      className="hm-hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      style={{
        position: "relative", minHeight: "100vh",
        display: "flex", alignItems: "center",
        padding: "140px clamp(20px,5vw,64px) 110px",
        overflow: "hidden",
        background: "#0d0a08",
      }}
    >
      {/* Persistent video background — the same clip sits behind every
          slide; only the text content (below) crossfades between slides.
          The poster paints immediately (and is all reduced-motion visitors
          ever see); the iframe, oversized + centered, is the standard
          object-fit:cover trick since an <iframe> has no native equivalent.
          It is also 300px taller than the header at both ends: YouTube draws
          captions and "More videos" at the player's edges and has no setting to
          turn captions off, so those edges sit out of sight. The clip keeps its
          size (it fits the width), so nothing is zoomed. */}
      <div aria-hidden style={{
        position: "absolute", inset: 0, overflow: "hidden",
        backgroundImage: `url(${HERO_BG_VIDEO.poster})`, backgroundSize: "cover", backgroundPosition: "center",
      }}>
        {hydrated && !reduce && !narrow && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${HERO_BG_VIDEO.videoId}?autoplay=1&mute=1&loop=1&playlist=${HERO_BG_VIDEO.videoId}&start=${HERO_BG_VIDEO.start}&controls=0&showinfo=0&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1`}
            title={HERO_BG_VIDEO.alt}
            allow="autoplay; encrypted-media"
            style={{
              position: "absolute", top: "50%", left: "50%",
              width: "max(177.78vh, 100%)",
              height: "calc(max(56.25vw, 100%) + 600px)",
              transform: "translate(-50%,-50%)",
              border: "none", pointerEvents: "none",
            }}
          />
        )}
      </div>

      {/* Dark shadow overlay + grain vignette */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, background: "linear-gradient(135deg,rgba(0,0,0,.8) 0%,rgba(0,0,0,.56) 55%,rgba(0,0,0,.4) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, zIndex: 1, background: "radial-gradient(120% 80% at 50% 0%,transparent 50%,rgba(0,0,0,.45) 100%)" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 200, zIndex: 1, background: "linear-gradient(to bottom,transparent,rgba(0,0,0,.7))" }} />

      {/* Slide content */}
      <div role="region" aria-roledescription="carousel" aria-label="Featured news and events" style={{ position: "relative", zIndex: 2, maxWidth: 960, margin: "0 auto", width: "100%", textAlign: "center" }}>
        {/* mode="wait" previously blocked each new slide's enter animation
            on the outgoing slide's exit animation fully resolving -- with a
            7s auto-advance interval running indefinitely, that coordination
            occasionally got stuck, leaving the slide permanently at its
            initial opacity: 0 (confirmed live: the h1's parent motion.div
            stuck invisible while the background kept playing). "popLayout"
            animates the incoming slide in immediately instead of waiting on
            a promise that isn't guaranteed to resolve (unlike "wait"), and
            -- unlike the default "sync" -- pulls the outgoing slide out of
            document flow for its exit animation instead of leaving both
            slides stacked in flow at once, which on mobile (where the
            larger headline wraps to more lines) inflated this header to
            ~2900px tall for the ~0.5s crossfade and broke the video
            background's vh/vw-based cover sizing (it assumes the header is
            ~100vh, not 3.5x that). */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={slide.key}
            aria-live={playing ? "off" : "polite"}
            initial={{ opacity: 0, y: reduce ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -18 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {slide.flyer && (
              <Link href={slide.flyer.href} aria-hidden="true" tabIndex={-1} style={{ display: "block", width: 96, margin: "0 auto 18px", borderRadius: 10, overflow: "hidden", border: "2px solid rgba(255,255,255,.35)", boxShadow: "0 10px 26px rgba(0,0,0,.45)" }}>
                <Image src={slide.flyer.src} alt="" width={96} height={120} sizes="96px" style={{ width: "100%", height: "auto", display: "block" }} />
              </Link>
            )}
            {slide.inlineImage && (
              <div style={{ width: 92, height: 92, borderRadius: "50%", overflow: "hidden", margin: "0 auto 18px", position: "relative", border: "3px solid rgba(255,255,255,.25)", boxShadow: "0 10px 26px rgba(0,0,0,.35)" }}>
                <ImageLightbox src={slide.inlineImage.src} alt={slide.inlineImage.alt} objectPosition="center 15%" />
              </div>
            )}

            {/* 800 is Bricolage Grotesque's max available weight (its
                variable axis tops out there too) -- font-weight can't push
                any bolder, so the extra heft comes from a text-stroke
                thickening the glyph edges plus a tighter double shadow for
                sharper contrast against the video. */}
            <h1 style={{
              fontFamily: "var(--font-display)", fontWeight: 800,
              fontSize: slide.long ? "clamp(30px,5.4vw,76px)" : "clamp(44px,9vw,116px)", lineHeight: slide.long ? 1.06 : 0.96, letterSpacing: "-0.035em",
              margin: "0", color: "#fff", textWrap: "balance",
              WebkitTextStroke: "1px rgba(255,255,255,.6)",
              textShadow: "0 2px 10px rgba(0,0,0,.65), 0 14px 40px rgba(0,0,0,.5)",
            }}>
              {slide.title}
            </h1>

            {slide.eyebrow && (
            <div style={{ marginTop: 18 }}>
            <span className="hm-hero-pill" style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.2)",
              padding: "6px 14px", borderRadius: 999,
              fontSize: 12, fontWeight: 800, letterSpacing: "1.5px", textTransform: "uppercase",
              color: "var(--gold)",
              backdropFilter: "blur(8px)",
            }}>
              {slide.eyebrow}
            </span>
            </div>
            )}

            <p style={{
              fontSize: "clamp(16px,1.6vw,20px)", lineHeight: 1.65,
              color: "rgba(255,255,255,.78)", maxWidth: 520, margin: "18px auto 0",
              textWrap: "pretty",
            }}>
              {slide.desc}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 30, justifyContent: "center" }}>
              <Magnetic strength={0.4} className="hm-hero-cta-wrap">
                <Link href={slide.cta.href} target={slide.cta.external ? "_blank" : undefined} rel={slide.cta.external ? "noopener noreferrer" : undefined} className="btn-sheen hm-hero-cta" style={{
                  display: "inline-flex", alignItems: "center", gap: 10,
                  background: "var(--gold)", color: "var(--ink)",
                  fontWeight: 800, fontSize: 16,
                  padding: "16px 28px", borderRadius: 999,
                  textDecoration: "none",
                  boxShadow: "0 14px 34px rgba(253,200,65,.5)",
                }}>
                  {slide.cta.label} →
                </Link>
              </Magnetic>
            </div>

            {slide.quickLinks && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18, justifyContent: "center" }}>
                {slide.quickLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="press hm-hero-link" style={{
                    fontSize: 13.5, fontWeight: 700, color: "rgba(255,255,255,.82)",
                    textDecoration: "none", padding: "8px 16px", borderRadius: 999,
                    border: "1px solid rgba(255,255,255,.22)", background: "rgba(255,255,255,.06)",
                  }}>
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Carousel arrows */}
      {slides.length > 1 && (
        <>
          {/* Hidden below 640px (.hide-sm) -- the larger headline runs edge-
              to-edge on narrow screens and was colliding with these fixed-
              position arrows. The dots below plus the 7s auto-advance still
              cover navigation on mobile. */}
          <button
            type="button" onClick={() => goTo(index - 1)} aria-label="Previous slide" className="press hide-sm"
            style={{
              position: "absolute", left: "clamp(10px,3vw,28px)", top: "50%", transform: "translateY(-50%)", zIndex: 3,
              width: 44, height: 44, borderRadius: 999, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.2)",
              display: "grid", placeItems: "center", cursor: "pointer", backdropFilter: "blur(8px)",
            }}
          >
            <ChevronLeft size={22} strokeWidth={2} color="#fff" aria-hidden />
          </button>
          <button
            type="button" onClick={() => goTo(index + 1)} aria-label="Next slide" className="press hide-sm"
            style={{
              position: "absolute", right: "clamp(10px,3vw,28px)", top: "50%", transform: "translateY(-50%)", zIndex: 3,
              width: 44, height: 44, borderRadius: 999, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.2)",
              display: "grid", placeItems: "center", cursor: "pointer", backdropFilter: "blur(8px)",
            }}
          >
            <ChevronRight size={22} strokeWidth={2} color="#fff" aria-hidden />
          </button>

          {/* Dots */}
          <div style={{ position: "absolute", bottom: 34, left: "50%", transform: "translateX(-50%)", zIndex: 3, display: "flex", gap: 9, alignItems: "center" }}>
            {!reduce && (
              <button
                type="button" onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play slide rotation" : "Pause slide rotation"}
                className="press hm-pause"
              >
                {userPaused ? <Play size={16} strokeWidth={2.2} color="#fff" aria-hidden /> : <Pause size={16} strokeWidth={2.2} color="#fff" aria-hidden />}
              </button>
            )}
            <div role="group" aria-label="Choose slide" style={{ display: "flex", gap: 9, alignItems: "center" }}>
            {slides.map((s, i) => (
              <button
                key={s.key} type="button" onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}: ${s.title}`} aria-current={i === index}
                className="press hm-dot"
                style={{
                  ["--w" as string]: i === index ? "28px" : "8px", ["--bg" as string]: i === index ? "var(--gold)" : "rgba(255,255,255,.45)",
                  width: i === index ? 28 : 8, height: 8, borderRadius: 999,
                  background: i === index ? "var(--gold)" : "rgba(255,255,255,.4)",
                  border: "none", cursor: "pointer", padding: 0,
                  transition: "width .3s ease, background .3s ease",
                }}
              />
            ))}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
