"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/** Click-to-load YouTube player for /pilgrimage/videos. Until the poster
 *  button is pressed nothing loads from YouTube except the thumbnail; then a
 *  youtube-nocookie.com iframe loads lazily and waits for the viewer to press
 *  play (no autoplay). Unlike components/ui/VideoFacade.tsx, which autoplays
 *  once clicked. The caller checks the ID with isYoutubeId first.
 *  Styles: app/(site)/[locale]/pilgrimage/videos/videos.css (pv-*). */
export function PilgrimageVideoEmbed({ youtubeId, title }: { youtubeId: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  // The poster button is replaced by the player: move focus onto it so
  // keyboard users land on the video they asked for.
  useEffect(() => {
    if (loaded) frameRef.current?.focus();
  }, [loaded]);

  if (loaded) {
    return (
      <div className="pv-frame">
        <iframe
          ref={frameRef}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button type="button" onClick={() => setLoaded(true)} aria-label={`Play video: ${title}`} className="pv-frame pv-poster press">
      {/* unoptimized: served straight from i.ytimg.com, no loader or remotePatterns entry. */}
      <Image src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} alt="" fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" />
      <span className="pv-play" aria-hidden>
        <svg viewBox="0 0 24 24" focusable="false"><path d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" fill="#12141E" /></svg>
      </span>
      <span className="pv-poster__hint" aria-hidden>Loads from YouTube</span>
    </button>
  );
}
