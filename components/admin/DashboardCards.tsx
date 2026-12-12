import Link from "next/link";
import type { AdminStats } from "@/lib/adminStats";

const ICON = {
  pen: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  cal: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  img: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
  bell: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
  check: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  send: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8",
};

const QUICK_ACTIONS = [
  { href: "/admin/blog/new", label: "Write a blog post", icon: ICON.pen },
  { href: "/admin/events/new", label: "Add an event", icon: ICON.cal },
  { href: "/admin/announcements/new", label: "New announcement", icon: ICON.bell },
  { href: "/admin/gallery", label: "Upload to gallery", icon: ICON.img },
  { href: "/admin/newsletter", label: "Send newsletter", icon: ICON.send },
  { href: "/admin/check-in", label: "Open check-in", icon: ICON.check },
];

function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flexShrink: 0 }}>
      <path d={d} />
    </svg>
  );
}

// null means the count could not be read (or its table is not set up yet).
function fmt(n: number | null) {
  return n === null ? "n/a" : n.toLocaleString("en-US");
}

type Tile = { label: string; value: number | null; note?: string; href?: string };

function Stat({ label, value, note, href }: Tile) {
  const body = (
    <>
      <p className="dash-num">{fmt(value)}</p>
      <p className="dash-label">{label}</p>
      {note && <p className="dash-note">{note}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="dash-stat dash-stat-link">{body}</Link>
  ) : (
    <div className="dash-stat">{body}</div>
  );
}

export default function DashboardCards({ stats }: { stats: AdminStats }) {
  const waiting = stats.contactsWaiting ?? 0;
  const checkedIn = stats.conventionCheckedIn;
  const people = stats.conventionPeople;

  const conventionNote =
    people === null || checkedIn === null
      ? "Not available right now"
      : people === 0
        ? "No one registered yet"
        : `${checkedIn} checked in`;

  const pilgrimNote =
    stats.pilgrimTotal === null
      ? "Not available right now"
      : stats.pilgrimNew7d === null
        ? undefined
        : `${stats.pilgrimNew7d} in the last 7 days`;

  return (
    <>
      <style>{`
        .dash-section { margin: 0 0 40px; }
        .dash-h2 { font-size: 12px; font-weight: 700; color: var(--ink-soft); margin: 0 0 12px; letter-spacing: .08em; text-transform: uppercase; }
        .dash-attn {
          display: flex; align-items: center; gap: 14px; padding: 16px 18px;
          background: var(--paper); border: 1px solid var(--line); border-left: 4px solid var(--red);
          border-radius: 12px; text-decoration: none; color: var(--ink);
          transition: box-shadow .16s, transform .16s;
        }
        .dash-attn:hover { box-shadow: 0 6px 22px rgba(18,20,30,.09); transform: translateY(-1px); }
        .dash-attn:focus-visible, .dash-stat-link:focus-visible, .quick-btn:focus-visible { outline: 2px solid var(--red); outline-offset: 2px; }
        .dash-attn-n { font-size: 30px; font-weight: 800; line-height: 1; color: var(--red); font-variant-numeric: tabular-nums; min-width: 38px; }
        .dash-attn-t { font-size: 15px; font-weight: 700; margin: 0 0 2px; }
        .dash-attn-s { font-size: 13px; color: var(--ink-soft); margin: 0; }
        .dash-clear { padding: 16px 18px; background: var(--paper); border: 1px solid var(--line); border-radius: 12px; font-size: 14.5px; color: var(--ink-soft); margin: 0; }
        .dash-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
        .dash-stat { background: var(--paper); border: 1px solid var(--line); border-radius: 12px; padding: 18px; text-decoration: none; color: var(--ink); display: block; }
        .dash-stat-link { transition: box-shadow .16s, transform .16s, border-color .16s; }
        .dash-stat-link:hover { box-shadow: 0 6px 22px rgba(18,20,30,.09); transform: translateY(-1px); border-color: rgba(200,30,58,.35); }
        .dash-num { font-size: 32px; font-weight: 800; line-height: 1; margin: 0 0 6px; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
        .dash-label { font-size: 13px; font-weight: 600; margin: 0; }
        .dash-note { font-size: 12.5px; color: var(--ink-soft); margin: 4px 0 0; }
        .quick-btn {
          display: inline-flex; align-items: center; gap: 8px; min-height: 44px;
          padding: 0 16px; border-radius: 10px; border: 1.5px solid var(--line);
          background: var(--paper); color: var(--ink); text-decoration: none;
          font-size: 14px; font-weight: 600; font-family: inherit;
          transition: border-color .15s, color .15s, box-shadow .15s;
        }
        .quick-btn:hover { border-color: var(--red); color: var(--red); box-shadow: 0 2px 8px rgba(200,30,58,.1); }
        @media (prefers-reduced-motion: reduce) {
          .dash-attn, .dash-stat-link { transition: none; }
          .dash-attn:hover, .dash-stat-link:hover { transform: none; }
        }
      `}</style>

      <section className="dash-section" aria-labelledby="dash-attn-h">
        <h2 id="dash-attn-h" className="dash-h2">Needs attention</h2>
        {waiting > 0 ? (
          <Link href="/admin/contact" className="dash-attn">
            <span className="dash-attn-n">{waiting}</span>
            <span>
              <span className="dash-attn-t" style={{ display: "block" }}>
                Unarchived message{waiting !== 1 ? "s" : ""} in the contact inbox
              </span>
              <span className="dash-attn-s" style={{ display: "block" }}>Open the inbox</span>
            </span>
          </Link>
        ) : (
          <p className="dash-clear">
            {stats.contactsWaiting === null
              ? "Could not read the contact inbox just now."
              : "The contact inbox is clear."}
          </p>
        )}
      </section>

      <section className="dash-section" aria-labelledby="dash-glance-h">
        <h2 id="dash-glance-h" className="dash-h2">At a glance</h2>
        <div className="dash-grid">
          <Stat label={`${stats.year} convention registered`} value={people} note={conventionNote} href="/admin/check-in" />
          <Stat label="Pilgrimage sign-ups" value={stats.pilgrimTotal} note={pilgrimNote} href="/admin/pilgrimage" />
          <Stat label="Newsletter subscribers" value={stats.subscribers} href="/admin/newsletter" />
          <Stat label="Blog posts" value={stats.posts} href="/admin/blog" />
          <Stat label="Events" value={stats.events} href="/admin/events" />
          <Stat label="Gallery images" value={stats.gallery} href="/admin/gallery" />
          <Stat label="Active announcements" value={stats.announcements} href="/admin/announcements" />
        </div>
      </section>

      <section className="dash-section" aria-labelledby="dash-quick-h">
        <h2 id="dash-quick-h" className="dash-h2">Quick actions</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {QUICK_ACTIONS.map(({ href, label, icon }) => (
            <Link key={href} href={href} className="quick-btn">
              <Icon d={icon} size={15} />
              {label}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
