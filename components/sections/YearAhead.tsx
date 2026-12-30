import Link from "next/link";
import { specialEvents, splitByDate, hasEventStarted, PILGRIMAGE_EVENT_ID } from "@/lib/events";

/** The year's main dates, in the words short enough to scan. The dates
 *  themselves come from lib/events.ts; an entry drops off once it has ended. */
const KEY_DATES: Record<string, { title: string; where: string }> = {
  "prayer-fasting-2027": { title: "21 Days of Prayer & Fasting", where: "9 PM ET · Zoom" },
  "ministers-retreat-2027": { title: "Ministers Retreat", where: "Zoom" },
  [PILGRIMAGE_EVENT_ID]: { title: "Holy Land Pilgrimage", where: "From JFK" },
  // The first entry of specialEvents is always the current or next convention.
  [specialEvents[0].id]: { title: "Annual Convention", where: "CAC Village" },
};

export function YearAhead() {
  const dates = splitByDate(specialEvents).upcoming.filter((e) => e.id in KEY_DATES);
  if (dates.length === 0) return null;
  const year = dates[dates.length - 1].startLocal.slice(0, 4);

  return (
    <section aria-labelledby="year-ahead" style={{ background: "var(--paper)", padding: "clamp(36px,5vw,56px) clamp(20px,5vw,64px)", borderBottom: "1px solid var(--line)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h2 id="year-ahead" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,3.4vw,36px)", letterSpacing: "-0.03em", color: "var(--ink)", margin: "0 0 18px" }}>
          Your {year} with us
        </h2>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 12 }}>
          {dates.map((ev, i) => {
            const next = i === 0;
            return (
              <li key={ev.id}>
                <Link href={ev.href ?? "/calendar"} className="press" style={{ display: "flex", gap: 14, alignItems: "center", height: "100%", boxSizing: "border-box", padding: 14, borderRadius: 16, textDecoration: "none", border: `1px solid ${next ? "var(--ink)" : "var(--line)"}`, background: next ? "var(--ink)" : "transparent" }}>
                  <span aria-hidden style={{ flex: "0 0 54px", textAlign: "center", fontFamily: "var(--font-display)", fontWeight: 800, color: next ? "var(--gold)" : "var(--red)" }}>
                    <span style={{ display: "block", fontSize: 12, letterSpacing: ".08em" }}>{ev.month}</span>
                    <span style={{ display: "block", fontSize: 26, lineHeight: 1.1 }}>{Number(ev.day)}</span>
                  </span>
                  <span>
                    <strong style={{ display: "block", fontSize: 15.5, color: next ? "#fff" : "var(--ink)" }}>{KEY_DATES[ev.id].title}</strong>
                    <span style={{ display: "block", fontSize: 13, marginTop: 2, color: next ? "rgba(255,255,255,.72)" : "var(--ink-soft)" }}>{ev.dateLabel} · {KEY_DATES[ev.id].where}</span>
                    {next && (
                      <span style={{ display: "block", fontSize: 12.5, fontWeight: 800, marginTop: 4, color: "var(--gold)" }}>{hasEventStarted(ev) ? "Happening now" : "Next up"}</span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
