"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

// Photo grid plus an accessible lightbox for the pilgrimage gallery. Each
// group renders as its own section; the lightbox steps through every photo on
// the page in order. Keyboard: Esc closes, Left/Right arrows move, Tab stays
// inside the dialog, and focus returns to the photo that opened it.

export type GalleryPhoto = { src: string; alt: string; caption: string; width: number; height: number };
export type GalleryGroup = { id: string; title: string; blurb: string; photos: GalleryPhoto[] };

export function PhotoLightbox({ groups }: { groups: GalleryGroup[] }) {
  const all = groups.flatMap((g) => g.photos);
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
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!dialogRef.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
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
  const navBtn = { width: 48, height: 48, borderRadius: 999, background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.22)", display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 } as const;

  return (
    <>
      <style>{`
        .pil-gal-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 14px; margin: 0; padding: 0; list-style: none; }
        .pil-gal-tile { display: block; width: 100%; padding: 0; border: 0; background: var(--paper); border-radius: 16px; overflow: hidden; cursor: zoom-in; text-align: left; box-shadow: 0 1px 0 var(--line); }
        .pil-gal-tile:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }
        .pil-gal-img { position: relative; aspect-ratio: 4 / 3; background: var(--cream-2); }
        .pil-gal-img img { transition: transform .35s ease; }
        .pil-gal-tile:hover .pil-gal-img img { transform: scale(1.03); }
        @media (prefers-reduced-motion: reduce) { .pil-gal-img img { transition: none; } .pil-gal-tile:hover .pil-gal-img img { transform: none; } }
      `}</style>

      {groups.map((g, gi) => (
        <section key={g.id} aria-labelledby={`gal-${g.id}`} className="mm-sec" style={{ background: gi % 2 === 0 ? "var(--cream)" : "var(--cream-2)", padding: "clamp(48px,6vw,80px) clamp(20px,5vw,64px)" }}>
          <div style={{ maxWidth: 1140, margin: "0 auto" }}>
            <h2 id={`gal-${g.id}`} style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(28px,4vw,44px)", letterSpacing: "-.8px", color: "var(--ink)", margin: "0 0 10px", lineHeight: 1 }}>
              {g.title}
            </h2>
            <p style={{ fontSize: 15.5, color: "var(--ink-soft)", lineHeight: 1.7, margin: "0 0 26px", maxWidth: 640 }}>{g.blurb}</p>
            <ul className="pil-gal-grid">
              {g.photos.map((p, pi) => {
                const i = offsets[gi] + pi;
                return (
                  <li key={p.src}>
                    <button
                      type="button"
                      ref={(el) => { triggers.current[i] = el; }}
                      onClick={() => { lastOpened.current = i; setOpen(i); }}
                      className="pil-gal-tile"
                      aria-haspopup="dialog"
                    >
                      <span className="pil-gal-img" style={{ display: "block" }}>
                        <Image src={p.src} alt={p.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 370px" style={{ objectFit: "cover" }} />
                      </span>
                      <span style={{ display: "block", padding: "12px 16px 14px", fontSize: 14, fontWeight: 700, color: "var(--ink)", lineHeight: 1.45 }}>{p.caption}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ))}

      {current && open !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pil-lightbox-caption"
          onClick={close}
          style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(12,14,19,.94)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: "64px clamp(12px,4vw,48px) 20px" }}
        >
          <button ref={closeRef} type="button" onClick={close} aria-label="Close photo" className="press" style={{ ...navBtn, position: "absolute", top: 12, right: 12 }}>
            <X size={22} strokeWidth={2} color="#fff" aria-hidden />
          </button>
          <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", justifyContent: "center", maxWidth: "100%", minHeight: 0, flex: "0 1 auto" }}>
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="92vw"
              loading="eager"
              style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "calc(100dvh - 190px)", objectFit: "contain", borderRadius: 12, display: "block" }}
            />
          </div>
          <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", gap: 14, maxWidth: 760, width: "100%", justifyContent: "space-between" }}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="press" style={navBtn}>
              <ChevronLeft size={24} strokeWidth={2} color="#fff" aria-hidden />
            </button>
            <p id="pil-lightbox-caption" aria-live="polite" style={{ margin: 0, textAlign: "center", color: "rgba(245,246,250,.85)", fontSize: 14.5, lineHeight: 1.5 }}>
              {current.caption}
              <span style={{ display: "block", fontSize: 12.5, color: "rgba(245,246,250,.55)", marginTop: 2 }}>
                {open + 1} of {all.length}
              </span>
            </p>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="press" style={navBtn}>
              <ChevronRight size={24} strokeWidth={2} color="#fff" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
