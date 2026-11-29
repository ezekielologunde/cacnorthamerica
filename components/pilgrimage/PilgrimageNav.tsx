import Link from "next/link";
import "./pilgrimage.css";
import { currentEdition, editionPath } from "@/lib/pilgrimages";

// Edition links go to the edition the site features (lib/pilgrimages.ts).
const ed = (sub?: "itinerary" | "register" | "travel-tips") => {
  const y = currentEdition()?.year;
  return y ? editionPath(y, sub) : "/pilgrimage";
};

// Sub-navigation shared by the Holy Land Pilgrimage pages. Sits directly under
// the hero. On phones the tabs scroll sideways (with a fade at the right edge
// hinting there is more); Register is always styled as the primary action.

export type PilgrimageSection = "overview" | "itinerary" | "travel-tips" | "gallery" | "stories" | "videos" | "register";

const LINKS: { id: PilgrimageSection; label: string; href: string }[] = [
  { id: "overview", label: "Journey", href: ed() },
  { id: "itinerary", label: "Itinerary", href: ed("itinerary") },
  { id: "travel-tips", label: "Travel Tips", href: ed("travel-tips") },
  { id: "gallery", label: "Gallery", href: "/pilgrimage/gallery" },
  { id: "stories", label: "Stories", href: "/pilgrimage/stories" },
  { id: "videos", label: "Videos", href: "/pilgrimage/videos" },
  { id: "register", label: "Register", href: ed("register") },
];

export function PilgrimageNav({ current }: { current: PilgrimageSection }) {
  return (
    <nav aria-label="Holy Land Pilgrimage" className="pil pil-nav">
      <div className="pil-nav-wrap">
        <ul className="pil-nav-list">
          {LINKS.map((l) => {
            const cta = l.id === "register";
            return (
              <li key={l.id} className={cta ? "pil-nav-cta-item" : undefined}>
                <Link
                  href={l.href}
                  aria-current={l.id === current ? "page" : undefined}
                  className={`pil-nav-link${cta ? " pil-nav-link--cta" : ""}`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <span className="pil-nav-fade" aria-hidden="true" />
      </div>
    </nav>
  );
}
