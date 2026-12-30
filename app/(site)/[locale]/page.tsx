// Cache the homepage for 60 s — eliminates cold-start DB round-trips that
// push server response past 1000 ms. Admin saves (blog, events, announcements,
// CAC World) revalidate it straight away via lib/contentRevalidation.ts, and
// /api/cron/refresh-content re-reads the CAC World feed on a schedule.
export const revalidate = 60;

import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Nav } from "@/components/navigation/Nav";
import { Hero } from "@/components/sections/Hero";
import { HomepageAnnouncements } from "@/components/ui/HomepageAnnouncements";
import { createServiceClient } from "@/lib/supabase/server";
import { CacWorldNewsStrip } from "@/components/sections/CacWorldNewsStrip";
import { ConventionRegister } from "@/components/sections/ConventionRegister";
import { HistoryTeaser } from "@/components/sections/HistoryTeaser";
import { FaqTeaser } from "@/components/sections/FaqTeaser";
import { SocialsRow } from "@/components/sections/SocialsRow";
import { getPublishedBlogPosts } from "@/lib/blogPosts";
import { latestBlogPost } from "@/lib/blogMerge";
import { CONVENTION_RECAP_SLUG } from "@/lib/blog";
import { getPublishedDbEvents } from "@/lib/dbEvents";
import { specialEvents } from "@/lib/events";
import { YearAhead } from "@/components/sections/YearAhead";
import { currentOrNextConvention } from "@/lib/conventions";

// Below-fold sections split into separate JS chunks — browser parses them
// incrementally instead of one blocking task, cutting TBT significantly.
const AnniversaryCelebration = dynamic(() => import("@/components/sections/AnniversaryCelebration").then(m => ({ default: m.AnniversaryCelebration })));
const PastorWelcome = dynamic(() => import("@/components/sections/PastorWelcome").then(m => ({ default: m.PastorWelcome })));
const Watchword     = dynamic(() => import("@/components/sections/Watchword").then(m => ({ default: m.Watchword })));
const WatchOnline   = dynamic(() => import("@/components/sections/WatchOnline").then(m => ({ default: m.WatchOnline })));
const UpcomingPrograms = dynamic(() => import("@/components/sections/UpcomingPrograms").then(m => ({ default: m.UpcomingPrograms })));
const LatestNews    = dynamic(() => import("@/components/sections/LatestNews").then(m => ({ default: m.LatestNews })));
const OurMinistries  = dynamic(() => import("@/components/sections/OurMinistries").then(m => ({ default: m.OurMinistries })));
const PhotoMarquee   = dynamic(() => import("@/components/sections/PhotoMarquee").then(m => ({ default: m.PhotoMarquee })));
const Impact        = dynamic(() => import("@/components/sections/Impact").then(m => ({ default: m.Impact })));
const GlobalChurches = dynamic(() => import("@/components/sections/GlobalChurches").then(m => ({ default: m.GlobalChurches })));
const PlanVisit     = dynamic(() => import("@/components/sections/PlanVisit").then(m => ({ default: m.PlanVisit })));
const FooterExperience = dynamic(() => import("@/components/sections/FooterExperience").then(m => ({ default: m.FooterExperience })));

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is Christ Apostolic Church North America (CACNA)?",
      acceptedAnswer: { "@type": "Answer", text: "CACNA is the regional body uniting Christ Apostolic Church member churches across the United States, Canada, and South America, organized under 26 Zones & DCCs (District Church Councils), each led by a Zonal Superintendent." },
    },
    {
      "@type": "Question",
      name: "Where is the CACNA Annual Convention held?",
      acceptedAnswer: { "@type": "Answer", text: "At CAC Village (City of Prayer), 14051 Stahley Road, Blue Ridge Summit, PA 17214." },
    },
    {
      "@type": "Question",
      name: "Can I watch CACNA services and the convention online?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Services and the Annual Convention are streamed on YouTube, and a Zoom option is available for the convention. Visit the Watch Online page for links." },
    },
    {
      "@type": "Question",
      name: "How do I contact CACNA?",
      acceptedAnswer: { "@type": "Answer", text: "Call (305) 469-0346, or email info@cacna.org. Address: 14051 Stahley Road, Blue Ridge Summit, PA 17214." },
    },
  ],
};

// The homepage now renders directly at "/" (no locale redirect), so the
// root layout's blanket `alternates: { canonical: "/" }` already resolves
// correctly here -- no override needed. This is still the only page-specific
// metadata the homepage has; title/description/keywords otherwise fall back
// to the root layout's generic site-wide defaults.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `CACNA — Christ Apostolic Church North America | Convention ${currentOrNextConvention().year}`,
    description:
      "Christ Apostolic Church North America (CACNA): find your zone, watch services online, and register for the CAC Annual Convention at CAC Village, Blue Ridge Summit, PA.",
    keywords: [
      "CACNA", "CAC Convention", "CAC Convention registration", "Christ Apostolic Church North America",
      "CAC North America", "Christ Apostolic Church convention", "CAC Village", "Blue Ridge Summit convention",
    ],
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const service = createServiceClient();
  const [{ data: announcements }, posts, dbEvents] = await Promise.all([
    service
      .from("announcements")
      .select("id, title, body, cta_text, cta_url, bg_color, text_color")
      .eq("active", true)
      .or("expires_at.is.null,expires_at.gt." + new Date().toISOString())
      .in("placement", ["homepage", "both"])
      .order("sort_order"),
    getPublishedBlogPosts(),
    getPublishedDbEvents(),
  ]);
  const events = [...specialEvents, ...dbEvents];
  const newest = latestBlogPost(posts, [CONVENTION_RECAP_SLUG]);
  const heroPost = newest && { slug: newest.slug, title: newest.title, excerpt: newest.excerpt, href: newest.href, image: newest.image };

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      <Nav heroDark />
      {announcements && announcements.length > 0 && <HomepageAnnouncements announcements={announcements} />}
      <Hero latestPost={heroPost} />
      {/* Phone-first order: the year's key dates, then what a visitor most often came for (registering
          for the convention, what is coming up, then watching a service)
          sits right under the hero; the photo strip and the
          superintendent's letter follow. */}
      <YearAhead />
      <ConventionRegister />
      <UpcomingPrograms events={events} />
      <WatchOnline />
      <AnniversaryCelebration />
      <PhotoMarquee />
      <PastorWelcome />
      <Watchword />
      <HistoryTeaser />
      <LatestNews posts={posts} />
      <CacWorldNewsStrip limit={3} />
      <OurMinistries />
      <Impact />
      <GlobalChurches />
      <FaqTeaser />
      <SocialsRow />
      <PlanVisit />
      <FooterExperience />
    </main>
  );
}
