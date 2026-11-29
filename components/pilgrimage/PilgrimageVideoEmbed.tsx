"use client";
import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

/** Click-to-load YouTube player for /pilgrimage/videos. Until the poster
 *  button is pressed nothing loads from YouTube except the thumbnail; then a
 *  youtube-nocookie.com iframe loads lazily and waits for the viewer to press
 *  play (no autoplay). Unlike components/ui/VideoFacade.tsx, which autoplays
 *  once clicked. The caller checks the ID with isYoutubeId first. */
export function PilgrimageVideoEmbed({ youtubeId, title }: { youtubeId: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  const frame: React.CSSProperties = { position: "relative", width: "100%", aspectRatio: "16/9", borderRadius: 18, overflow: "hidden", background: "#000" };

  if (loaded) {
    return (
      <div style={frame}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
          title={title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }}
        />
      </div>
    );
  }

  return (
    <button type="button" onClick={() => setLoaded(true)} aria-label={`Load video: ${title}`} className="press" style={{ ...frame, display: "block", border: "none", padding: 0, cursor: "pointer" }}>
      {/* unoptimized: served straight from i.ytimg.com, no loader or remotePatterns entry. */}
      <Image src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} alt="" fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: "cover", opacity: 0.82 }} />
      <span aria-hidden style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 68, height: 68, borderRadius: "50%", background: "rgba(255,255,255,.94)", display: "grid", placeItems: "center", boxShadow: "0 12px 32px rgba(0,0,0,.35)" }}>
        <Play size={26} strokeWidth={0} fill="var(--red)" style={{ marginLeft: 3 }} aria-hidden />
      </span>
    </button>
  );
}
