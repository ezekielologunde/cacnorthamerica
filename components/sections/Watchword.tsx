import { Reveal } from "@/components/ui/Reveal";
import { CURRENT_WATCHWORD, NEXT_WATCHWORD, yorubaRef } from "@/lib/watchwords";
import { WatchwordArchive } from "@/components/sections/WatchwordArchive";

export function Watchword() {
  return (
    <section style={{ position: "relative", background: "var(--cream-2)", padding: "clamp(48px,6vw,80px) clamp(20px,5vw,64px)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", overflow: "hidden" }}>
      <Reveal style={{ position: "relative", maxWidth: 820, margin: "0 auto", textAlign: "center" }}>
        <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(26px,3.6vw,46px)", letterSpacing: "-0.02em", color: "var(--ink)", margin: "0 auto", lineHeight: 1.18, maxWidth: 760, textWrap: "balance" }}>
          &ldquo;{CURRENT_WATCHWORD.verseText}&rdquo;
        </p>
        <p lang="yo" style={{ fontStyle: "italic", fontWeight: 600, fontSize: "clamp(18px,2.2vw,28px)", color: "var(--ink)", margin: "16px auto 0", lineHeight: 1.4, maxWidth: 720 }}>
          &ldquo;{CURRENT_WATCHWORD.verseTextYoruba}&rdquo;
        </p>
        <div style={{ marginTop: 20, display: "inline-flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 12, fontSize: 12.5, fontWeight: 800, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--red)" }}>
          <span style={{ width: 26, height: 1, background: "var(--line)" }} aria-hidden />
          {CURRENT_WATCHWORD.year} Watchword · {CURRENT_WATCHWORD.verseRef} · <span lang="yo">{yorubaRef(CURRENT_WATCHWORD.verseRef)}</span>
          <span style={{ width: 26, height: 1, background: "var(--line)" }} aria-hidden />
        </div>
        {NEXT_WATCHWORD && (
          <p style={{ margin: "26px auto 0", maxWidth: 640, fontSize: 15, lineHeight: 1.6, color: "var(--ink-soft)" }}>
            <strong style={{ color: "var(--red)", letterSpacing: "1.2px", textTransform: "uppercase", fontSize: 12.5 }}>Announced for {NEXT_WATCHWORD.year}</strong>
            <br />
            &ldquo;{NEXT_WATCHWORD.verseText}&rdquo; — {NEXT_WATCHWORD.verseRef}
            <br />
            <span lang="yo" style={{ fontStyle: "italic" }}>&ldquo;{NEXT_WATCHWORD.verseTextYoruba}&rdquo;</span>
          </p>
        )}
        <WatchwordArchive />
      </Reveal>
    </section>
  );
}
