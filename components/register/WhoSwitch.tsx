import Link from "next/link";

// Adults (30+) and everyone younger use two different forms. This puts that
// choice first, as two equal buttons, on both pages.
export function WhoSwitch({ year, current }: { year: number; current: "adult" | "youth" }) {
  const base = `/events/cacna-${year}/register`;
  const options = [
    { key: "adult", label: "Adult (30+)", href: base },
    { key: "youth", label: "Child or youth", href: `${base}/youth` },
  ] as const;
  return (
    <nav aria-label="Who are you registering?" style={{ marginBottom: 14 }}>
      <p style={{ margin: "0 0 6px", fontSize: 13.5, fontWeight: 700, color: "var(--ink)" }}>Who are you registering?</p>
      <div className="reg-seg">
        {options.map((o) => (
          <Link key={o.key} href={o.href} aria-current={current === o.key ? "page" : undefined} className={current === o.key ? "reg-seg-btn on" : "reg-seg-btn"}>
            {o.label}
          </Link>
        ))}
      </div>
      {current === "adult" && <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--ink-soft)" }}>Under 30? Choose Child or youth for your rate.</p>}
    </nav>
  );
}
