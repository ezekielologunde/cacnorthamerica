// The trip dates as two colour-blocked calendar leaves (first day in red,
// last day in blue) joined by a dashed flight path, for the gold band under
// the pilgrimage hero. Weekdays and the day count are worked out from the
// ISO dates in lib/pilgrimages.ts, so nothing here is typed by hand.

import { Plane } from "lucide-react";

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => at(iso).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });

export function DatesBlock({
  start,
  end,
  year,
  destination,
  departure,
}: {
  start: string;
  end: string;
  year: number;
  destination: string;
  /** e.g. "New York (JFK)". */
  departure: string;
}) {
  const days = Math.round((at(end).getTime() - at(start).getTime()) / 86_400_000) + 1;
  const leaf = (iso: string, kicker: string, note: string, tone: "start" | "end") => (
    <div className={`pjc-dates__leaf pjc-dates__leaf--${tone}`}>
      <span className="pjc-dates__kicker">{kicker}</span>
      <time dateTime={iso} className="pjc-dates__date">
        <span className="pjc-dates__month">{fmt(iso, { month: "short" })}</span>
        <span className="pjc-dates__day">{fmt(iso, { day: "numeric" })}</span>
      </time>
      <span className="pjc-dates__wd">{fmt(iso, { weekday: "long" })}</span>
      <span className="pjc-dates__note">{note}</span>
    </div>
  );

  return (
    <div className="pjc-dates">
      {leaf(start, "First day", `Depart ${departure}`, "start")}
      <div className="pjc-dates__mid">
        <span className="pjc-dates__days">
          <strong className="pj-nums">{days}</strong> days
        </span>
        <span className="pjc-dates__path" aria-hidden>
          <Plane size={22} strokeWidth={2.4} />
        </span>
        <span className="pjc-dates__dest">
          {destination} {year}
        </span>
      </div>
      {leaf(end, "Last day", `${destination} only`, "end")}
    </div>
  );
}
