import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Nav } from "@/components/navigation/Nav";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { YouthRegisterForm } from "@/components/register/YouthRegisterForm";
import { ContactHelp } from "@/components/register/ContactHelp";
import { RegisterHeader } from "@/components/register/RegisterHeader";
import { QuickHelp } from "@/components/register/QuickHelp";
import { ServeCallout } from "@/components/ServeCallout";
import { CONVENTION_VENUE, conventionYears, dateRangeLabel, activePricing, type ConventionYear } from "@/lib/conventions";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

// Same year rules as the main register page (../page.tsx): only conventions
// still ahead of us take registrations.
function findYear(slug: string): ConventionYear | undefined {
  const match = /^cacna-(\d{4})$/.exec(slug);
  if (!match) return undefined;
  return conventionYears.find((cy) => cy.year > 2026 && cy.year === Number(match[1]));
}

export function generateStaticParams() {
  return conventionYears
    .filter((cy) => cy.registrationUrl && !cy.registrationUrl.startsWith("http"))
    .map((cy) => ({ slug: `cacna-${cy.year}` }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug } = await params;
  const cy = findYear(slug);
  if (!cy) return {};
  return {
    title: `Youth & Child Registration — CACNA ${cy.year} Annual Convention`,
    description: `Register children, youth and young adults (under 30) for the CACNA ${cy.year} Annual Convention, ${dateRangeLabel(cy)} at ${CONVENTION_VENUE}, with Convention meals.`,
    alternates: { canonical: `${SITE_URL}/events/cacna-${cy.year}/register/youth` },
  };
}

export default async function YouthRegisterPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("YouthRegister");

  const cy = findYear(slug);
  if (!cy) notFound();

  const tiers = activePricing(cy);
  const isOpen = tiers.length > 0;
  const youngAdultPriceCents = tiers.find((tr) => tr.category === "young_adult")?.priceCents;

  return (
    <main id="main-content">
      <Nav heroDark />

      <RegisterHeader cy={cy} heading={t("heroHeading", { year: cy.year })}>
        {isOpen &&
          (youngAdultPriceCents !== undefined
            ? t("feeNoteWithPrice", { price: `$${(youngAdultPriceCents / 100).toFixed(0)}` })
            : t("feeNote"))}
      </RegisterHeader>

      <section id="register-form" style={{ background: "var(--paper)", padding: "clamp(12px,4vw,44px) clamp(20px,5vw,64px) clamp(56px,7vw,90px)", scrollMarginTop: 72 }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          {isOpen ? (
            <YouthRegisterForm year={cy.year} startIso={cy.startIso} youngAdultPriceCents={youngAdultPriceCents} contactHelp={<ContactHelp />} />
          ) : (
            <div style={{ textAlign: "center", background: "var(--cream)", border: "1px solid var(--line)", borderRadius: 20, padding: "clamp(32px,5vw,48px)" }}>
              <Sparkles size={28} strokeWidth={2} color="var(--gold)" aria-hidden style={{ marginBottom: 16 }} />
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(22px,3vw,30px)", color: "var(--ink)", margin: "0 0 12px" }}>{t("notOpenHeading")}</h2>
              <p style={{ fontSize: 15.5, color: "var(--ink-soft)", lineHeight: 1.7, margin: 0 }}>{t("notOpenBody", { year: cy.year })}</p>
            </div>
          )}
          <QuickHelp />
          <p style={{ margin: "24px 0 0", fontSize: 14.5, lineHeight: 1.6, color: "var(--ink-soft)" }}>Venue: {CONVENTION_VENUE}</p>
          <ServeCallout style={{ marginTop: 32 }} />
          <Link href={`/events/cacna-${cy.year}/register`} style={{ display: "inline-flex", alignItems: "center", gap: 7, minHeight: 44, marginTop: 16, fontSize: 14, fontWeight: 700, color: "var(--ink-soft)", textDecoration: "none" }}>
            <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> Adult registration
          </Link>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
