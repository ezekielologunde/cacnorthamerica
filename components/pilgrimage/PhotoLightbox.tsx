"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";

// The pilgrimage gallery: one light band per group, photos laid out in
// justified rows (every photo keeps its own shape, each row shares one
// height), captions under the photos, and an accessible lightbox that steps
// through every photo on the page in order. Keyboard: Esc closes, Left/Right
// arrows move, Tab stays inside the dialog, and focus returns to the photo
// that opened it. Styles live in app/(site)/[locale]/pilgrimage/gallery/gallery.css.

export type GalleryPhoto = { src: string; alt: string; caption: string; width: number; height: number; position?: string };
export type GalleryGroup = {
  id: string;
  title: string;
  blurb: string;
  /** "place" shows a map pin beside the heading, "people" a group glyph. */
  kind: "place" | "people";
  /** Band background, in page order. */
  tone: "cream" | "paper" | "sand";
  /** Index of a photo shown as a wide banner above the rows. */
  feature?: number;
  photos: GalleryPhoto[];
};

/** One stroke weight, drawn inline (no icon font). */
function Glyph({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

const PIN = "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
const PEOPLE = "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7";
const EXPAND = "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7";

export function PhotoLightbox({ groups }: { groups: GalleryGroup[] }) {
  const all = groups.flatMap((g) => g.photos.map((p) => ({ ...p, group: g.title })));
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastOpened = useRef<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + all.length) % all.length)), [all.length]);

  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) {
      if (lastOpened.current !== null) triggers.current[lastOpened.current]?.focus();
      return;
    }
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === "Tab" && dialogRef.current) {
        const f = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("button"));
        if (f.length === 0) return;
        const first = f[0], last = f[f.length - 1];
        if (!dialogRef.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, close, step]);

  const offsets = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.photos.length, 0));
  const current = open === null ? null : all[open];

  function tile(p: GalleryPhoto, i: number, feature: boolean) {
    const ar = p.width / p.height;
    return (
      <li key={p.src} className={feature ? "gal-item gal-item--feature" : "gal-item"} style={{ "--ar": ar.toFixed(4) } as CSSProperties}>
        <figure className="gal-fig">
          <button
            type="button"
            ref={(el) => { triggers.current[i] = el; }}
            onClick={() => { lastOpened.current = i; setOpen(i); }}
            className="gal-open"
            aria-haspopup="dialog"
          >
            <span className="gal-photo">
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes={feature ? "(min-width: 1220px) 1140px, 92vw" : "(min-width: 761px) 420px, 60vw"}
                style={p.position ? { objectPosition: p.position } : undefined}
              />
            </span>
            <span className="gal-zoom" aria-hidden><Glyph d={EXPAND} size={16} /></span>
            <span className="sr-only">, open larger</span>
          </button>
          <figcaption className="gal-cap">{p.caption}</figcaption>
        </figure>
      </li>
    );
  }

  return (
    <>
      {groups.map((g, gi) => (
        <section key={g.id} id={g.id} aria-labelledby={`gal-${g.id}`} className={`pj-sec gal-band gal-band--${g.tone}`}>
          <div className="pj-wrap">
            <Reveal>
              <div className="gal-head">
                <h2 id={`gal-${g.id}`} className="pj-h2 gal-head__title">
                  <span className="gal-head__pin" aria-hidden><Glyph d={g.kind === "people" ? PEOPLE : PIN} /></span>
                  {g.title}
                </h2>
                <p className="gal-head__blurb">
                  {g.blurb} <span className="gal-head__count">{g.photos.length} photos</span>
                </p>
              </div>
            </Reveal>
            <ul className="gal-rows">
              {g.photos.map((p, pi) => tile(p, offsets[gi] + pi, pi === g.feature))}
            </ul>
          </div>
        </section>
      ))}

      {current && open !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="gal-box-caption"
          onClick={close}
          className="gal-box"
        >
          <button ref={closeRef} type="button" onClick={close} aria-label="Close photo" className="gal-box__btn gal-box__close">
            <Glyph d="M6 6l12 12M18 6L6 18" />
          </button>
          <div className="gal-box__photo" onClick={(e) => e.stopPropagation()}>
            <Image key={current.src} src={current.src} alt={current.alt} width={current.width} height={current.height} sizes="92vw" loading="eager" />
          </div>
          <div className="gal-box__bar" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="gal-box__btn">
              <Glyph d="M15 5l-7 7 7 7" />
            </button>
            <p id="gal-box-caption" aria-live="polite" className="gal-box__cap">
              {current.caption}
              <span className="gal-box__count">
                {current.group} · {open + 1} of {all.length}
              </span>
            </p>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="gal-box__btn">
              <Glyph d="M9 5l7 7-7 7" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
