'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { specialEvents, splitByDate, type ChurchEvent } from '@/lib/events';

type BannerAnn = { id: string; title: string; cta_text: string | null; cta_url: string | null; bg_color: string; text_color: string };

export function SiteOverlays({ bannerAnn }: { bannerAnn?: BannerAnn | null }) {
  const pathname = usePathname();
  const [bar, setBar] = useState(false);
  const [barEvents, setBarEvents] = useState<ChurchEvent[]>([]);
  const [barIndex, setBarIndex] = useState(0);
  const [barPaused, setBarPaused] = useState(false);
  const [dbBar, setDbBar] = useState(false);
  // Nothing sits above the form on the registration pages.
  const quiet = /\/events\/[^/]+\/register(\/youth)?\/?$/.test(pathname);

  useEffect(() => {
    // Overlays never appear in the admin area
    if (pathname.startsWith('/admin')) return;

    const timers: ReturnType<typeof setTimeout>[] = [];

    // 1a. DB banner announcement — takes priority over CACNA bar
    if (bannerAnn && !localStorage.getItem(`ann-db-${bannerAnn.id}`)) {
      // Reading localStorage must wait until mount (SSR-safe), so this one-time sync is an effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDbBar(true);
    } else {
      // 1b. Up to 3 upcoming events with a detail page, rotated in the bar.
      // splitByDate drops past events, so the set advances on its own with no
      // manual expiry date to maintain.
      const events = splitByDate(specialEvents).upcoming
        .filter((e) => e.href && !localStorage.getItem(`ann-${e.id}`))
        .slice(0, 3);
      if (events.length) {
        setBarEvents(events);
        setBar(true);
      }
    }

    return () => timers.forEach(clearTimeout);
    // Run once on mount; pathname/bannerAnn are captured intentionally.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The nav and page tops read --bar-h, so it follows what is actually shown.
  useEffect(() => {
    document.documentElement.style.setProperty('--bar-h', !quiet && (bar || dbBar) ? '64px' : '0px');
  }, [quiet, bar, dbBar]);

  // Rotate through the events every 6s — paused on hover/focus, and never
  // auto-advances for visitors who prefer reduced motion.
  useEffect(() => {
    if (barEvents.length < 2 || barPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setBarIndex((i) => (i + 1) % barEvents.length);
    }, 6000);
    return () => clearInterval(id);
  }, [barEvents.length, barPaused]);

  function dismissBar() {
    setBar(false);
    barEvents.forEach((e) => localStorage.setItem(`ann-${e.id}`, '1'));
  }

  function dismissDbBar() {
    setDbBar(false);
    if (bannerAnn) localStorage.setItem(`ann-db-${bannerAnn.id}`, '1');
  }

  const currentBarEvent = barEvents.length ? barEvents[barIndex % barEvents.length] : null;

  // All hooks run above this line — safe to bail out of rendering here.
  if (pathname.startsWith('/admin') || quiet) return null;

  return (
    <>
      {/* ── 1a. DB banner announcement ──────────────────────────── */}
      {dbBar && bannerAnn && (
        <div
          role="banner"
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
            background: bannerAnn.bg_color, height: 64,
            display: 'flex', alignItems: 'center',
            padding: '0 clamp(16px,4vw,48px)', gap: 16,
          }}
        >
          <span style={{ color: bannerAnn.text_color, fontSize: 'clamp(13px,3.6vw,17px)', fontWeight: 800, flex: 1, minWidth: 0, lineHeight: 1.2, whiteSpace: 'normal', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {bannerAnn.title}
          </span>
          {bannerAnn.cta_text && bannerAnn.cta_url && (
            <a
              href={bannerAnn.cta_url}
              style={{ color: bannerAnn.text_color, fontSize: 'clamp(12.5px,3.2vw,16px)', fontWeight: 800, textDecoration: 'underline', whiteSpace: 'nowrap', flexShrink: 0, opacity: 0.9, display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 6px', margin: '-12px -6px' }}
            >
              {bannerAnn.cta_text} →
            </a>
          )}
          <button
            onClick={dismissDbBar}
            aria-label="Dismiss announcement"
            style={{ background: 'none', border: 'none', color: bannerAnn.text_color, cursor: 'pointer', fontSize: 'clamp(22px,5vw,26px)', lineHeight: 1, padding: 0, minWidth: 44, minHeight: 44, margin: '-12px -8px -12px 0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: 0.85 }}
          >
            ×
          </button>
        </div>
      )}

      {/* ── 1b. Upcoming-events announcement bar (auto-rotating) ─────── */}
      {bar && currentBarEvent && (
        <div
          role="banner"
          onMouseEnter={() => setBarPaused(true)}
          onMouseLeave={() => setBarPaused(false)}
          onFocus={() => setBarPaused(true)}
          onBlur={() => setBarPaused(false)}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
            background: 'var(--ink)', height: 64,
            display: 'flex', alignItems: 'center',
            padding: '0 clamp(16px,4vw,48px)', gap: 14,
          }}
        >
          <div aria-hidden style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
          <div key={currentBarEvent.id} style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0, animation: 'barFade .5s ease' }}>
            {currentBarEvent.flyer && (
              <Image src={currentBarEvent.flyer} alt="" width={36} height={45} sizes="36px" style={{ flexShrink: 0, borderRadius: 4, display: 'block' }} />
            )}
            {/* Title may truncate; the date never does (WCAG 1.4.10 reflow). */}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', color: 'rgba(245,246,250,.9)' }}>
              <span style={{ display: 'block', fontSize: 'clamp(13px,3.6vw,17px)', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentBarEvent.navLabel ?? currentBarEvent.title}
              </span>
              <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'normal' }}>
                {currentBarEvent.dateLabel}
              </span>
            </div>
            <Link
              href={currentBarEvent.href!}
              style={{ color: 'var(--gold)', fontSize: 'clamp(12.5px,3.2vw,16px)', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0, display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 6px', margin: '-12px -6px' }}
            >
              Learn more →
            </Link>
          </div>
          <button
            onClick={dismissBar}
            aria-label="Dismiss announcement"
            style={{ background: 'none', border: 'none', color: 'rgba(245,246,250,.8)', cursor: 'pointer', fontSize: 'clamp(22px,5vw,26px)', lineHeight: 1, padding: 0, minWidth: 44, minHeight: 44, margin: '-12px -8px -12px 0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
