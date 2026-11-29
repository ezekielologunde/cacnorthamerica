// Usage: <RoadIndex current="itinerary" /> near the foot of a pilgrimage page,
// inside <PilgrimShell>. A plain typographic index of every pilgrimage page,
// titled "The rest of the road". The `current` item is marked
// aria-current="page" and shown as text, not a link. Edition links point at
// currentEdition(); with no current edition they are left out.

import { useId } from "react";
import Link from "next/link";
import { currentEdition, editionPath } from "@/lib/pilgrimages";
import "./roadindex.css";

export type RoadIndexItem =
  | "pilgrimage"
  | "edition"
  | "itinerary"
  | "travel-tips"
  | "register"
  | "gallery"
  | "stories"
  | "videos"
  | "past";

export function RoadIndex({ current }: { current?: RoadIndexItem }) {
  const titleId = useId();
  const edition = currentEdition();

  const items: { id: RoadIndexItem; label: string; href: string }[] = [
    { id: "pilgrimage", label: "The pilgrimage", href: "/pilgrimage" },
    ...(edition
      ? [
          { id: "edition" as const, label: "This year's trip", href: editionPath(edition.year) },
          { id: "itinerary" as const, label: "Itinerary", href: editionPath(edition.year, "itinerary") },
          { id: "travel-tips" as const, label: "Travel tips", href: editionPath(edition.year, "travel-tips") },
          { id: "register" as const, label: "Register", href: editionPath(edition.year, "register") },
        ]
      : []),
    { id: "gallery", label: "Gallery", href: "/pilgrimage/gallery" },
    { id: "stories", label: "Stories", href: "/pilgrimage/stories" },
    { id: "videos", label: "Videos", href: "/pilgrimage/videos" },
    { id: "past", label: "Past pilgrimages", href: "/pilgrimage/past" },
  ];

  return (
    <nav className="road-index" aria-labelledby={titleId}>
      <h2 id={titleId} className="road-index__title">
        The rest of the road
      </h2>
      <ul className="road-index__list">
        {items.map((item) => (
          <li key={item.id}>
            {item.id === current ? (
              <span className="road-index__link road-index__link--current" aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link href={item.href} className="road-index__link">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
