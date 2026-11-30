"use client";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import "./home-mobile.css";

// Real, individually-verified CACNA photos not used elsewhere on the
// homepage (convention 2025, Bible Institute, CACMA fellowship). No stock
// imagery — every photo here has been visually confirmed as genuinely ours.
const PHOTOS: { src: string; alt: string }[] = [
  { src: "/images/convention-2025-01.jpg", alt: "Ministers seated together at the 2025 CACNA Latunde Region General Convention" },
  { src: "/photos/gallery-archive/dsc-8509-1567.jpg", alt: "A full sanctuary of worshipers seated for a CACNA service" },
  { src: "/images/convention-2025-05.jpg", alt: "Women of CACNA worshiping together at the 2025 Convention" },
  { src: "/images/bible-institute-graduation.jpg", alt: "CACNA Bible Institute graduation ceremony" },
  { src: "/images/convention-children-01.jpg", alt: "The Children's Department in an outdoor group session at the 2025 CACNA Convention" },
  { src: "/images/cacma-fellowship.jpg", alt: "CACMA fellowship gathering" },
  { src: "/images/convention-2025-03.jpg", alt: "Two ministers in academic regalia at the 2025 CACNA Convention" },
  { src: "/photos/gallery-archive/dsc-8827-1541.jpg", alt: "Graduates in caps and gowns standing together on the lawn" },
  { src: "/images/convention-children-03.jpg", alt: "The Children's Department in an indoor session at the 2025 CACNA Convention" },
  { src: "/images/convention-2025-04.jpg", alt: "Pastors gathered at the pulpit during the 2025 CACNA Convention" },
];

function Track({ ariaHidden }: { ariaHidden?: boolean }) {
  return (
    <div aria-hidden={ariaHidden} style={{ display: "flex", gap: 16, flexShrink: 0 }}>
      {PHOTOS.map((p, i) => (
        <div key={p.src + i} style={{ position: "relative", width: 220, height: 150, borderRadius: 16, overflow: "hidden", flexShrink: 0, boxShadow: "0 8px 22px rgba(18,20,30,.12)" }}>
          {ariaHidden ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <ImageLightbox src={p.src} alt={p.alt} />
          )}
        </div>
      ))}
    </div>
  );
}

export function PhotoMarquee() {
  // Visitor-controlled pause (WCAG 2.2.2) -- touch users have no hover/focus.
  const [playing, setPlaying] = useState(true);
  return (
    <section style={{ background: "var(--paper)", padding: "clamp(48px,6vw,80px) 0", overflow: "hidden" }}>
      <Reveal>
        <div style={{ textAlign: "center", padding: "0 clamp(20px,5vw,64px)", marginBottom: 30, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,3.6vw,42px)", letterSpacing: "-1px", margin: "0", color: "var(--ink)" }}>
            Moments from the family.
          </h2>
          <button
            type="button" onClick={() => setPlaying((p) => !p)}
            aria-pressed={!playing} aria-label={playing ? "Pause photo scroll" : "Play photo scroll"}
            className="press"
            style={{ width: 44, height: 44, borderRadius: 999, border: "1px solid var(--line)", background: "var(--cream-2)", color: "var(--ink)", display: "grid", placeItems: "center", cursor: "pointer", padding: 0, flexShrink: 0 }}
          >
            {playing ? <Pause size={18} strokeWidth={2.2} aria-hidden /> : <Play size={18} strokeWidth={2.2} aria-hidden />}
          </button>
        </div>
      </Reveal>

      <style>{`
        .photo-marquee-outer { position: relative; }
        .photo-marquee-track { display: flex; width: max-content; animation: marquee-run 42s linear infinite; }
        .photo-marquee-outer:hover .photo-marquee-track,
        .photo-marquee-outer:focus-within .photo-marquee-track { animation-play-state: paused; }
        .photo-marquee-outer.is-paused .photo-marquee-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .photo-marquee-track { animation: none; overflow-x: auto; }
        }
      `}</style>
      <div className={`photo-marquee-outer${playing ? "" : " is-paused"}`}>
        <div className="photo-marquee-track">
          <Track />
          <Track ariaHidden />
        </div>
      </div>
    </section>
  );
}
