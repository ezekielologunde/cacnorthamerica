import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { pilSerif } from "./serif";
import "./pilgrimage.css";

// The smaller hero band shared by the pilgrimage sub pages (register,
// itinerary, travel tips, gallery): a real photo from past CACNA pilgrimages
// with the same warm dusk grade as the main page, the page title in the
// pilgrimage serif, the dates and a one-line intro.

export function PilgrimageHeroBand({
  title,
  intro,
  image,
  imageAlt,
  imagePosition = "50% 50%",
}: {
  title: string;
  intro: ReactNode;
  image: string;
  imageAlt: string;
  imagePosition?: string;
}) {
  return (
    <section className={`pil pil-band mm-hero ${pilSerif.variable}`}>
      <Image src={image} alt={imageAlt} fill preload sizes="100vw" className="pil-band-img" style={{ objectPosition: imagePosition }} />
      <div className="pil-band-scrim" aria-hidden="true" />
      <div className="pil-band-inner">
        <Link href="/pilgrimage" className="pil-back">
          <span aria-hidden="true">←</span> Back to the journey
        </Link>
        <h1 className="pil-serif">{title}</h1>
        <p className="pil-band-meta">Israel · May 24 – June 1, 2027</p>
        <p className="pil-band-intro">{intro}</p>
      </div>
    </section>
  );
}
