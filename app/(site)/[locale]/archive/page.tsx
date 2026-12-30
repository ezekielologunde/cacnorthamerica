import Link from "next/link";
import Image from "next/image";
import "@/app/(site)/[locale]/mobile-events-media.css";
import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { conventionYears, isConventionPast, dateRangeLabel, type RegistrantCategory } from "@/lib/conventions";
import { setRequestLocale } from "next-intl/server";
import { SITE_URL } from "@/lib/site";
import { archivedEvents } from "@/lib/archive-notes";

const archiveLinks = [
  { slug: "golden-jubilee-message-from-the-president", label: "Golden Jubilee message from the President of CAC" },
  { slug: "golden-jubilee-welcome-address-regional-superintendent", label: "Golden Jubilee welcome address, Regional Superintendent" },
  { slug: "golden-jubilee-convention-chairmans-address", label: "Golden Jubilee Chairman’s Address" },
  { slug: "golden-jubilee-messages-from-latunde-region-departments", label: "Golden Jubilee messages from Latunde Region departments" },
  { slug: "cac-sao-paulo-district-inaugurated", label: "A new CAC district in São Paulo, Brazil (2026)" },
  { slug: "cac-in-brazil-joins-latunde-region", label: "CAC in Brazil joins Latunde Region" },
  { slug: "latunde-region-good-women-prayer-and-pilgrimage", label: "Good Women: daily prayer, Marathon Prayers and the 2022 pilgrimage" },
  { slug: "spiritual-power-and-gifts-2024-teaching-outline", label: "Purpose of spiritual gifts: the 2024 teaching outline" },
];

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Past Conventions — CACNA Annual Convention Archive",
    description: "Every past CACNA Annual Convention — themes, dates, and registration fees where recorded.",
    alternates: { canonical: `${SITE_URL}/archive` },
  };
}

const CATEGORY_LABEL: Record<RegistrantCategory, string> = {
  adult: "Adults", young_adult: "Young Adults", child: "Children",
};

function formatFee(range: { min: number; max: number }): string {
  if (range.min === 0) return "Free";
  const fmt = (c: number) => `$${(c / 100).toFixed(0)}`;
  return range.min === range.max ? fmt(range.min) : `${fmt(range.min)}–${fmt(range.max)}`;
}

export default async function ArchivePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const pastYears = conventionYears.filter(isConventionPast).sort((a, b) => b.year - a.year);

  return (
    <main id="main-content">
      <Nav heroDark />

      <section className="mm-hero" style={{ background: "var(--ink)", padding: "150px clamp(20px,5vw,64px) 80px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", textAlign: "center" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(38px,6vw,68px)", letterSpacing: "-0.03em", color: "#fff", margin: 0, lineHeight: 1 }}>
            <RevealText immediate>Past Conventions</RevealText>
          </h1>
          <Reveal delay={140}>
            <p style={{ marginTop: 16, fontSize: 15.5, color: "rgba(245,246,250,.68)", maxWidth: 560, margin: "16px auto 0" }}>
              Prophet H. Oladeji, General Evangelist of CAC Nigeria &amp; Overseas, has led Revival Night or Impartation Night at every CACNA convention since at least 2019.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mm-sec" style={{ background: "var(--cream)", padding: "clamp(48px,6vw,72px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
          {pastYears.map((cy, i) => {
            const tiers = cy.pricingTiers ?? [];
            const feesByCategory = new Map<RegistrantCategory, { min: number; max: number }>();
            for (const t of tiers) {
              const existing = feesByCategory.get(t.category);
              feesByCategory.set(t.category, existing
                ? { min: Math.min(existing.min, t.priceCents), max: Math.max(existing.max, t.priceCents) }
                : { min: t.priceCents, max: t.priceCents });
            }
            return (
              <Reveal key={cy.year} delay={i * 50}>
                <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 20, padding: "24px 26px" }}>
                  <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22, color: "var(--ink)", margin: 0 }}>
                    {cy.year}{cy.theme ? ` — “${cy.theme}”` : ""}
                  </h2>
                  <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: "6px 0 0" }}>
                    {dateRangeLabel(cy)}
                    {cy.venue ? ` · ${cy.venue}` : ""}
                    {cy.scripture ? ` · ${cy.scripture.reference}` : ""}
                  </p>
                  {feesByCategory.size > 0 && (
                    <div style={{ marginTop: 16, borderTop: "1px solid var(--line)", paddingTop: 14, display: "flex", flexWrap: "wrap", gap: "6px 24px" }}>
                      {(Object.keys(CATEGORY_LABEL) as RegistrantCategory[]).map((cat) => {
                        const range = feesByCategory.get(cat);
                        if (!range) return null;
                        return (
                          <div key={cat} style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>
                            {CATEGORY_LABEL[cat]}: <strong style={{ color: "var(--ink)" }}>{formatFee(range)}</strong>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {cy.feeNote && (
                    <p style={{ marginTop: 16, marginBottom: 0, borderTop: "1px solid var(--line)", paddingTop: 14, fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.6 }}>{cy.feeNote}</p>
                  )}
                  {cy.archiveFlier && (
                    <Image src={cy.archiveFlier.src} alt={cy.archiveFlier.alt} width={cy.archiveFlier.width} height={cy.archiveFlier.height} sizes="(max-width: 760px) 100vw, 420px" style={{ width: "100%", maxWidth: 420, height: "auto", borderRadius: 12, marginTop: 16, display: "block" }} />
                  )}
                  {cy.photos && (
                    <figure style={{ margin: "18px 0 0" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(120px, calc(50% - 4px)), 1fr))", gap: 8 }}>
                        {cy.photos.items.map((p) => (
                          <a key={p.src} href={p.src} style={{ display: "block" }}>
                            <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 760px) 45vw, 230px" style={{ width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 10, display: "block" }} />
                          </a>
                        ))}
                      </div>
                      <figcaption style={{ marginTop: 8, fontSize: 12.5, color: "var(--ink-soft)" }}>{cy.photos.note}</figcaption>
                    </figure>
                  )}
                  {cy.programmeDocument && (
                    <a href={cy.programmeDocument.href} style={{ display: "inline-block", marginTop: 16, fontSize: 13.5, fontWeight: 700, color: "var(--red)", textDecoration: "none" }}>
                      {cy.programmeDocument.label} →
                    </a>
                  )}
                  {cy.year === 2026 && (
                    <Link href="/events/cacna-2026/schedule" style={{ display: "inline-block", marginTop: 16, fontSize: 13.5, fontWeight: 700, color: "var(--red)", textDecoration: "none" }}>
                      View full schedule →
                    </Link>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mm-sec" style={{ background: "var(--cream)", padding: "0 clamp(20px,5vw,64px) clamp(48px,6vw,72px)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 26, color: "var(--ink)", margin: "16px 0 0" }}>Other past events</h2>
          {archivedEvents.map((ev) => (
            <div key={ev.title} style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 20, padding: "24px 26px" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 20, color: "var(--ink)", margin: 0 }}>{ev.title}</h3>
              <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: "6px 0 0" }}>{ev.dateLabel}</p>
              <p style={{ fontSize: 14.5, color: "var(--ink-soft)", margin: "10px 0 0", lineHeight: 1.6 }}>{ev.detail}</p>
              {ev.href && (
                <Link href={ev.href} style={{ display: "inline-block", marginTop: 12, fontSize: 13.5, fontWeight: 700, color: "var(--red)", textDecoration: "none" }}>
                  Read more →
                </Link>
              )}
              {ev.imageSrc && (
                <Image src={ev.imageSrc} alt={ev.imageAlt ?? ""} width={1280} height={1600} sizes="(max-width: 760px) 100vw, 500px" style={{ width: "100%", maxWidth: 420, height: "auto", borderRadius: 12, marginTop: 16 }} />
              )}
            </div>
          ))}

          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 26, color: "var(--ink)", margin: "32px 0 0" }}>More from the archive</h2>
          <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 20, padding: "24px 26px" }}>
            <p style={{ fontSize: 14.5, color: "var(--ink-soft)", margin: 0, lineHeight: 1.6 }}>Looking-back stories, messages and teaching outlines now live on the blog.</p>
            <ul style={{ margin: "12px 0 0", paddingLeft: 20, fontSize: 14.5, lineHeight: 1.9 }}>
              {archiveLinks.map((l) => (
                <li key={l.slug}><Link href={`/blog/${l.slug}`} style={{ color: "var(--red)", fontWeight: 600, textDecoration: "none" }}>{l.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
