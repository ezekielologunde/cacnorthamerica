import "@/components/leader-profile.css";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { Reveal } from "@/components/ui/Reveal";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Mail, Phone, MapPin } from "lucide-react";
import { getLeaderBySlug } from "@/lib/leaders";
import { parseLeaderStory, storyDescription } from "@/lib/leaderStory";
import { setRequestLocale } from "next-intl/server";
import { SITE_URL } from "@/lib/site";
import { initials } from "@/lib/initials";

export const revalidate = 3600;

// Old addresses: reported as not found by Search Console (2026-12-27), or left
// behind by a name corrected in migration 0031. Checked only
// after the lookup, so a profile published under one of these names wins.
const RETIRED_SLUGS = new Map([
  ["emmanuel-o-olagunju", "/leadership"],
  ["isaac-b-akinyele", "/leadership/isaac-babalola-akinyele"],
  ["paul-o-bandele", "/leadership/paul-olorunfemi-bandele"],
  ["joseph-olawale", "/leadership"],
  ["samuel-o-oladele", "/leadership"],
  ["josiah-s-b-odusona", "/leadership/j-s-b-odusona"],
  ["s-bartholomew-odusona", "/leadership/j-s-b-odusona"],
  ["david-osmond-odubanjo", "/leadership/david-o-odubanjo"],
]);

const CATEGORY_LABEL: Record<string, string> = {
  cacna_regional: "CACNA Regional Leadership",
  global_hq: "Christ Apostolic Church Worldwide",
  zonal_superintendent: "Zonal Superintendent",
  dcc_superintendent: "DCC Superintendent",
  past_president: "Past President",
  past_superintendent: "Past General Superintendent",
  past_evangelist: "Past General Evangelist",
  past_secretary: "Past General Secretary",
  past_treasurer: "Past General Treasurer",
  past_pioneer: "North America Pioneer",
  bible_institute: "CACNA Bible Institute",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug } = await params;
  const result = await getLeaderBySlug(slug);
  if (!result) return { title: "Leader — Christ Apostolic Church North America (CACNA)" };
  return {
    title: `${result.leader.full_name} — Christ Apostolic Church North America (CACNA)`,
    description: storyDescription(result.leader.bio) ?? `${result.leader.title} — Christ Apostolic Church North America.`,
    alternates: { canonical: `${SITE_URL}/leadership/${slug}` },
    // A profile with no bio only says "a fuller story is coming soon"; keep it
    // out of search results until there is a real one.
    ...(result.leader.bio ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function LeaderProfilePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const result = await getLeaderBySlug(slug);
  if (!result) {
    const moved = RETIRED_SLUGS.get(slug);
    if (moved) redirect(moved);
    notFound();
  }

  const { leader } = result;
  const story = parseLeaderStory(leader.bio);
  const isPast = leader.category.startsWith("past_");
  // Past offices read in the order they were held.
  const roles = isPast ? [...result.roles].sort((a, b) => (a.tenure_start ?? 0) - (b.tenure_start ?? 0) || (a.tenure_end ?? 9999) - (b.tenure_end ?? 9999)) : result.roles;

  return (
    <main id="main-content">
      <Nav heroDark />

      <section style={{ background: "var(--ink)", padding: "150px clamp(20px,5vw,64px) 80px", position: "relative", overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", top: -120, right: -100, width: 640, height: 500, background: "radial-gradient(circle,rgba(253,200,65,.2),transparent 65%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 820, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <Reveal>
            <Link href={isPast ? "/leadership/past" : "/leadership"} style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, color: "rgba(245,246,250,.6)", textDecoration: "none", marginBottom: 28 }}>
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> {isPast ? "Past Leaders" : "Leadership"}
            </Link>
          </Reveal>
          <Reveal delay={60}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", color: "var(--gold)" }}>
              {CATEGORY_LABEL[leader.category] ?? "Leadership"}
            </span>
          </Reveal>
          <Reveal delay={120}>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(36px,5.5vw,64px)", letterSpacing: "-2px", color: "#fff", margin: "16px 0 8px", lineHeight: .98 }}>
              {leader.full_name}
            </h1>
          </Reveal>
          <Reveal delay={180}>
            <p style={{ fontSize: "clamp(15px,1.7vw,18px)", color: "rgba(245,246,250,.72)", lineHeight: 1.5, maxWidth: 640 }}>
              {roles.length > 1 ? roles.map((r) => r.title).join(" · ") : leader.title}
            </p>
          </Reveal>
        </div>
      </section>

      <section style={{ background: "var(--cream)", padding: "clamp(50px,6vw,80px) clamp(20px,5vw,64px)" }}>
        <div className={leader.photo_url ? "ldr-profile ldr-profile-photo" : "ldr-profile"}>
          {leader.photo_url ? (
            <Reveal>
              <div style={{ position: "relative", width: 180, height: 180, borderRadius: 24, overflow: "hidden", boxShadow: "0 20px 44px rgba(18,20,30,.18)", flexShrink: 0 }}>
                <ImageLightbox src={leader.photo_url} alt={leader.full_name} objectPosition="center 8%" />
              </div>
            </Reveal>
          ) : null}

          <div>
            {!leader.photo_url && (
              <Reveal>
                <div aria-hidden style={{
                  width: 100, height: 100, borderRadius: 24, marginBottom: 24,
                  background: "linear-gradient(135deg,var(--red),var(--red-deep))",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#fff", fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 32,
                }}>
                  {initials(leader.full_name)}
                </div>
              </Reveal>
            )}

            <Reveal delay={60}>
              {story.paragraphs.length > 0 ? (
                <div style={{ margin: "0 0 24px", display: "flex", flexDirection: "column", gap: 16 }}>
                  {story.paragraphs.map((para, i) => (
                    <p key={i} style={{ fontSize: 16.5, color: "var(--ink)", lineHeight: 1.8, margin: 0 }}>{para}</p>
                  ))}
                  {story.sources ? (
                    <p style={{ fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.6, margin: 0 }}>{story.sources}</p>
                  ) : null}
                </div>
              ) : (
                <p style={{ fontSize: 15, color: "var(--ink-soft)", fontStyle: "italic", lineHeight: 1.7, margin: "0 0 24px" }}>
                  A fuller story for {leader.full_name.split(" ").slice(-1)[0]} is coming soon.
                </p>
              )}
            </Reveal>

            {((leader.tenure_start && roles.length === 1) || leader.zone_name || leader.phone || leader.email) && (
              <Reveal delay={120}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16, padding: "20px 22px" }}>
                  {leader.tenure_start && roles.length === 1 ? (
                    <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>
                      <strong style={{ color: "var(--ink)" }}>Tenure:</strong> {leader.tenure_start}–{leader.tenure_end ?? "present"}
                    </div>
                  ) : null}
                  {leader.zone_name ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--ink-soft)" }}>
                      <MapPin size={14} strokeWidth={2} aria-hidden /> {leader.zone_name}
                    </div>
                  ) : null}
                  {leader.phone ? (
                    <a href={`tel:${leader.phone}`} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--red)", fontWeight: 700, textDecoration: "none" }}>
                      <Phone size={14} strokeWidth={2} aria-hidden /> {leader.phone}
                    </a>
                  ) : null}
                  {leader.email ? (
                    <a href={`mailto:${leader.email}`} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--red)", fontWeight: 700, textDecoration: "none" }}>
                      <Mail size={14} strokeWidth={2} aria-hidden /> {leader.email}
                    </a>
                  ) : null}
                </div>
              </Reveal>
            )}

            {roles.length > 1 ? (
              <Reveal delay={160}>
                <div style={{ marginTop: 24 }}>
                  <h2 style={{ fontSize: 13, fontWeight: 800, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--red)", marginBottom: 12 }}>
                    Roles
                  </h2>
                  <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                    {roles.map((r) => (
                      <li key={r.id} style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>• {r.title}{r.tenure_start ? `, ${r.tenure_start}–${r.tenure_end ?? "present"}` : ""}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
