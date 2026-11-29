"use client";

// Photos that drift past on their own: three vertical columns in the hero
// (two rows on a phone) or one long horizontal strip between sections.
//
// WCAG 2.2.2: the motion pauses on hover and on keyboard focus, and the
// Pause button stops it for good. Under prefers-reduced-motion nothing moves:
// the copy is hidden and the strip becomes an ordinary scrollable row
// (colour.css). Each track holds the photo set twice so the loop is seamless;
// the second set is aria-hidden with empty alts and nothing focusable in it.

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import type { TripPhoto } from "./photos";

function Set({ photos, copy, sizes, eager }: { photos: TripPhoto[]; copy: boolean; sizes: string; eager: number }) {
  return (
    <ul className="pjc-mq__set" aria-hidden={copy || undefined}>
      {photos.map((p, i) => (
        <li key={p.src} className={p.portrait ? "pjc-mq__tile pjc-mq__tile--tall" : "pjc-mq__tile"}>
          <Image
            src={p.src}
            alt={copy ? "" : p.alt}
            fill
            sizes={sizes}
            loading={!copy && i < eager ? "eager" : "lazy"}
            style={p.position ? { objectPosition: p.position } : undefined}
          />
        </li>
      ))}
    </ul>
  );
}

function Track({ photos, sizes, eager, dur }: { photos: TripPhoto[]; sizes: string; eager: number; dur: number }) {
  return (
    <div className="pjc-mq__track" style={{ "--dur": `${dur}s` } as CSSProperties}>
      <Set photos={photos} copy={false} sizes={sizes} eager={eager} />
      <Set photos={photos} copy sizes={sizes} eager={0} />
    </div>
  );
}

export function PhotoMarquee({
  columns,
  photos,
  label,
}: {
  /** Hero layout: one array per column. */
  columns?: TripPhoto[][];
  /** Strip layout: one long row. */
  photos?: TripPhoto[];
  /** Names the photo group for screen readers. */
  label: string;
}) {
  const [paused, setPaused] = useState(false);

  const toggle = (
    <button type="button" className="pjc-mq__pause press" onClick={() => setPaused((p) => !p)}>
      {paused ? <Play size={16} strokeWidth={2.6} aria-hidden /> : <Pause size={16} strokeWidth={2.6} aria-hidden />}
      {paused ? "Play photos" : "Pause photos"}
    </button>
  );

  if (columns) {
    return (
      <div className="pjc-mq pjc-mq--cols" data-paused={paused} role="group" aria-label={label}>
        <div className="pjc-mq__cols">
          {columns.map((col, i) => (
            <div key={i} className="pjc-mq__viewport">
              <Track photos={col} sizes="(min-width: 761px) 220px, 45vw" eager={i < 2 ? 2 : 1} dur={[46, 54, 40][i % 3]} />
            </div>
          ))}
        </div>
        {toggle}
      </div>
    );
  }

  return (
    <div className="pjc-mq pjc-mq--row" data-paused={paused}>
      {/* A scrollable region when motion is reduced, so it takes focus. */}
      <div className="pjc-mq__viewport" role="region" aria-label={label} tabIndex={0}>
        <Track photos={photos ?? []} sizes="(min-width: 761px) 360px, 70vw" eager={0} dur={Math.max(40, (photos?.length ?? 0) * 6)} />
      </div>
      <div className="pjc-mq__bar">{toggle}</div>
    </div>
  );
}
