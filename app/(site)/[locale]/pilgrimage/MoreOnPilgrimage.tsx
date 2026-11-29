import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { currentEdition, editionPath } from "@/lib/pilgrimages";

// The closing "More on the pilgrimage" link list for the hub and the past
// pilgrimages page (styles in ./hub.css). The edition links follow whichever
// edition lib/pilgrimages.ts features; Register only while it is open.

type Key = "journey" | "itinerary" | "travel-tips" | "register" | "gallery" | "stories" | "videos" | "past";

export function MoreOnPilgrimage({ omit }: { omit?: Key }) {
  const cur = currentEdition();
  const links: { key: Key; label: string; href: string }[] = [
    ...(cur
      ? [
          { key: "journey" as const, label: `The ${cur.year} journey`, href: editionPath(cur.year) },
          { key: "itinerary" as const, label: "Itinerary", href: editionPath(cur.year, "itinerary") },
          { key: "travel-tips" as const, label: "Travel tips & FAQ", href: editionPath(cur.year, "travel-tips") },
          ...(cur.registrationOpen ? [{ key: "register" as const, label: "Register", href: editionPath(cur.year, "register") }] : []),
        ]
      : []),
    { key: "gallery", label: "Photo gallery", href: "/pilgrimage/gallery" },
    { key: "stories", label: "Pilgrim stories", href: "/pilgrimage/stories" },
    { key: "videos", label: "Videos", href: "/pilgrimage/videos" },
    { key: "past", label: "Past pilgrimages", href: "/pilgrimage/past" },
  ];

  return (
    <section className="pj-sec pj-paper" aria-labelledby="pjh-more-title">
      <div className="pj-wrap">
        <h2 id="pjh-more-title" className="pj-h2" style={{ fontSize: "clamp(26px,3.4vw,38px)" }}>More on the pilgrimage</h2>
        <ul className="pjh-more__list">
          {links
            .filter((l) => l.key !== omit)
            .map((l) => (
              <li key={l.key}>
                <Link href={l.href}>
                  {l.label}
                  <ArrowRight size={18} strokeWidth={2.5} aria-hidden />
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
