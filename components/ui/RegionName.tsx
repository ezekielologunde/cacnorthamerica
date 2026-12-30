"use client";

import { useEffect, useRef, useState } from "react";

// The header and footer name: shows the region, turns to its second name once
// it is on screen, then settles. It stays under five seconds, so it needs no
// pause button, and it holds still for visitors who ask for reduced motion.
export default function RegionName({ name, alternate }: { name: string; alternate: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPlay(true);
      seen.disconnect();
    });
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <span ref={ref} className="region-name" data-play={play || undefined}>
      <span>{name}</span>
      <span aria-hidden="true">{alternate}</span>
    </span>
  );
}
