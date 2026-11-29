// Usage: a photograph shown as a small white-bordered print, never cropped.
//   <Print src="/images/pilgrimage/past/group-on-the-shore.jpg" alt="..."
//     width={1600} height={1200} caption="On the shore at Galilee" rotate={-1} />
// width/height are the source pixels and set the print's native aspect.
// rotate is clamped to -1.5..1.5 degrees; the caption stays level. priority loads
// it eagerly at high fetch priority (Next 16 deprecates the Image priority prop).

import Image from "next/image";
import type { CSSProperties } from "react";
import "./print.css";

const MAX_TILT = 1.5;

export function Print({
  src,
  alt,
  width,
  height,
  caption,
  rotate = 0,
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  rotate?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, rotate));
  const classes = ["road-print", className].filter(Boolean).join(" ");
  return (
    <figure
      className={classes}
      data-tilted={tilt !== 0 ? "" : undefined}
      style={{ "--print-tilt": `${tilt}deg` } as CSSProperties}
    >
      <div className="road-print__frame">
        <Image
          className="road-print__photo"
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
        />
      </div>
      {caption ? <figcaption className="road-print__caption">{caption}</figcaption> : null}
    </figure>
  );
}
