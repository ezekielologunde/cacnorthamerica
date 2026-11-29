import Link from "next/link";

// Sub-navigation shared by the Holy Land Pilgrimage pages. Sits directly under
// the dark hero; scrolls sideways on narrow phones instead of wrapping.

export type PilgrimageSection = "overview" | "itinerary" | "travel-tips" | "gallery" | "register";

const LINKS: { id: PilgrimageSection; label: string; href: string }[] = [
  { id: "overview", label: "Overview", href: "/events/pilgrimage-2026" },
  { id: "itinerary", label: "Itinerary", href: "/events/pilgrimage-2026/itinerary" },
  { id: "travel-tips", label: "Travel Tips", href: "/events/pilgrimage-2026/travel-tips" },
  { id: "gallery", label: "Gallery", href: "/events/pilgrimage-2026/gallery" },
  { id: "register", label: "Register", href: "/events/pilgrimage-2026/register" },
];

export function PilgrimageNav({ current }: { current: PilgrimageSection }) {
  return (
    <nav aria-label="Holy Land Pilgrimage" style={{ background: "var(--ink)", borderTop: "1px solid rgba(245,246,250,.1)", borderBottom: "1px solid rgba(245,246,250,.1)", position: "relative", zIndex: 3 }}>
      <style>{`
        .pil-nav-list { display: flex; gap: 6px; margin: 0 auto; padding: 8px clamp(14px,5vw,64px); list-style: none; max-width: 1140px; overflow-x: auto; scrollbar-width: none; }
        .pil-nav-list::-webkit-scrollbar { display: none; }
        .pil-nav-link { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px; font-size: 14px; font-weight: 700; white-space: nowrap; text-decoration: none; color: rgba(245,246,250,.72); border: 1px solid transparent; transition: background .15s, color .15s; }
        .pil-nav-link:hover { color: #fff; background: rgba(245,246,250,.08); }
        .pil-nav-link:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
        .pil-nav-link[aria-current="page"] { color: var(--ink); background: var(--gold); }
        .pil-nav-link.pil-nav-cta:not([aria-current="page"]) { color: var(--gold); border-color: rgba(253,200,65,.5); }
      `}</style>
      <ul className="pil-nav-list">
        {LINKS.map((l) => (
          <li key={l.id}>
            <Link href={l.href} aria-current={l.id === current ? "page" : undefined} className={`pil-nav-link${l.id === "register" ? " pil-nav-cta" : ""}`}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
