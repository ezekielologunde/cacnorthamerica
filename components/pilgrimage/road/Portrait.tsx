// Usage: a rectangular 3:4 portrait with the name and a one-line role beneath.
//   <Portrait src="/images/pilgrimage/ministers/ilufoye.jpg" width={229}
//     name="Pastor Dr. H.O. Ilufoye" role="Pilgrimage leader" size="lead" />
// width is the SOURCE pixel width: the displayed width never exceeds the source
// width, so the small square minister photos (168-360px) stay small rather than blur.

import Image from "next/image";
import type { CSSProperties } from "react";
import "./portrait.css";

export function Portrait({
  src,
  alt,
  width,
  name,
  role,
  size = "standard",
  sizes,
  priority = false,
  className,
}: {
  src: string;
  alt?: string;
  width: number;
  name: string;
  role: string;
  size?: "lead" | "standard";
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const classes = ["road-portrait", `road-portrait--${size}`, className].filter(Boolean).join(" ");
  return (
    <figure className={classes} style={{ "--portrait-cap": `${width}px` } as CSSProperties}>
      <div className="road-portrait__photo">
        <Image
          src={src}
          alt={alt ?? name}
          fill
          sizes={sizes ?? `${Math.min(width, size === "lead" ? 294 : 210)}px`}
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
        />
      </div>
      <figcaption className="road-portrait__caption">
        <span className="road-portrait__name">{name}</span>
        <span className="road-portrait__role">{role}</span>
      </figcaption>
    </figure>
  );
}
