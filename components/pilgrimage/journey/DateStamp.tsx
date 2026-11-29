// The trip dates as a passport stamp: a gold double ring, tilted, for the
// pilgrimage hero. Real text, so it reads as "May 24 – Jun 1, 2027, Israel,
// from JFK" to a screen reader.

export function DateStamp({ dates, year, top, bottom }: { dates: string; year: number; top: string; bottom: string }) {
  return (
    <div className="pj-stamp">
      <p className="pj-stamp__in" style={{ margin: 0 }}>
        <span className="pj-stamp__top">{top}</span>
        <span className="pj-stamp__dates">{dates}</span>
        <span className="pj-stamp__year">{year}</span>
        <span className="pj-stamp__bot">{bottom}</span>
      </p>
    </div>
  );
}
