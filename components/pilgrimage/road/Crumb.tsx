// Usage: <Crumb items={[{ label: "The pilgrimage", href: "/pilgrimage" },
//   { label: "2027", href: "/pilgrimage/2027" }, { label: "Itinerary" }]} />
// A quiet text breadcrumb inside <PilgrimShell>, '/' between items. The last
// item is the current page: plain text with aria-current="page". Items
// without an href also render as plain text.

import Link from "next/link";
import "./crumb.css";

export interface CrumbItem {
  label: string;
  href?: string;
}

export function Crumb({ items }: { items: CrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="road-crumb">
      <ol className="road-crumb__list">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${i}-${item.label}`} className="road-crumb__item">
              {i > 0 && (
                <span className="road-crumb__sep" aria-hidden="true">
                  /
                </span>
              )}
              {item.href && !last ? (
                <Link href={item.href} className="road-crumb__link">
                  {item.label}
                </Link>
              ) : (
                <span className="road-crumb__here" aria-current={last ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
