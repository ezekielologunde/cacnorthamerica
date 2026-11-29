import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PilgrimageNav } from "@/components/pilgrimage/PilgrimageNav";
import { PhotoLightbox, type GalleryGroup } from "@/components/pilgrimage/PhotoLightbox";
import { Reveal } from "@/components/ui/Reveal";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/events/pilgrimage-2026/gallery";
const DIR = "/images/pilgrimage/past";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Previous Pilgrimages: Photos from the Holy Land | CACNA Latunde Region",
    description:
      "Photos from past CACNA Holy Land pilgrimages: baptism at the Jordan River, the Sea of Galilee, Capernaum, Jerusalem and the group together on the road.",
    alternates: { canonical: `${SITE_URL}${PAGE_PATH}` },
  };
}

// Captions describe only what the photo itself (or a sign in it) shows. The
// photos came from the old pilgrimage site; they are not dated individually.
const groups: GalleryGroup[] = [
  {
    id: "jordan",
    title: "At the Jordan River",
    blurb: "Many pilgrims renew their baptism at the Yardenit baptismal site on the Jordan River.",
    photos: [
      { src: `${DIR}/yardenit-baptismal-site-entrance.jpg`, width: 576, height: 1024, caption: "Arriving at the Yardenit baptismal site", alt: "Pilgrims in white robes walking into the entrance of Yardenit, under a sign reading Welcome to Yardenit, the Baptismal Site on the Jordan River" },
      { src: `${DIR}/pilgrims-in-baptismal-robes.jpg`, width: 1200, height: 1600, caption: "Robed and ready for baptism", alt: "A group of women pilgrims in white baptismal robes standing together outdoors, with their bags at their feet" },
      { src: `${DIR}/baptismal-robes-by-the-river.jpg`, width: 1600, height: 1200, caption: "Gathered on the riverbank", alt: "Pilgrims in white robes gathered on the stone bank of a tree-lined river" },
      { src: `${DIR}/jordan-river-baptism-1.jpg`, width: 1024, height: 576, caption: "Prayer before baptism", alt: "A man in a white robe raises his hand in prayer over a woman standing waist-deep in the river, as others in white wait nearby" },
      { src: `${DIR}/jordan-river-baptism-2.jpg`, width: 1024, height: 576, caption: "Baptism in the water", alt: "A pilgrim in a white robe and green head wrap is lowered back into the water by two men in white robes" },
    ],
  },
  {
    id: "galilee",
    title: "Galilee and the churches",
    blurb: "Along the Sea of Galilee, at Capernaum and inside the churches on the way.",
    photos: [
      { src: `${DIR}/ancient-galilee-boat-sign.jpg`, width: 768, height: 901, caption: "At the Ancient Galilee Boat center by the lake", alt: "Signs for the Ancient Galilee Boat beside the Sea of Galilee, with pilgrims in white caps on the lakeside promenade" },
      { src: `${DIR}/group-on-a-wooden-boat.jpg`, width: 1024, height: 461, caption: "Out on the water in a wooden boat", alt: "Pilgrims in white caps sitting side by side on a wooden bench aboard a boat" },
      { src: `${DIR}/capernaum-entrance.jpg`, width: 768, height: 1024, caption: "The gate at Capernaum, the town of Jesus", alt: "A black basalt stone gate with a sign reading Capharnaum, the Town of Jesus" },
      { src: `${DIR}/group-photo-on-mosaic-terrace.jpg`, width: 1024, height: 676, caption: "The whole group on a mosaic terrace", alt: "A large group of pilgrims in white shirts and caps posed on steps above a mosaic terrace, with palm trees behind" },
      { src: `${DIR}/domed-church-interior.jpg`, width: 768, height: 922, caption: "Inside a domed church", alt: "Inside a bright domed church: an altar under a stone arch, stained-glass windows and a patterned mosaic floor" },
      { src: `${DIR}/group-by-statue-of-mary.jpg`, width: 1200, height: 1600, caption: "Beside a statue of Mary", alt: "Pilgrims in orange shirts and white caps standing in front of a white statue of Mary with open arms" },
      { src: `${DIR}/group-inside-ornate-church.jpg`, width: 768, height: 1024, caption: "A quiet moment inside an ornate church", alt: "Pilgrims in green shirts and caps seated inside an ornate church hung with chandeliers and lamps" },
    ],
  },
  {
    id: "jerusalem",
    title: "Jerusalem",
    blurb: "The Holy City, from across the valley and up close.",
    photos: [
      { src: `${DIR}/jerusalem-old-city-panorama.jpg`, width: 1600, height: 1200, caption: "Looking across to the Old City", alt: "View across the walls of Jerusalem's Old City to the golden Dome of the Rock under a cloudy sky" },
      { src: `${DIR}/mosaic-church-facade.jpg`, width: 696, height: 926, caption: "The Church of All Nations at Gethsemane", alt: "The Church of All Nations, with a large golden mosaic above its arched and columned front" },
    ],
  },
  {
    id: "across-the-land",
    title: "Across the land",
    blurb: "From the desert to the seashore.",
    photos: [
      { src: `${DIR}/mount-of-temptation-group.jpg`, width: 768, height: 1024, caption: "At the Mount of Temptation", alt: "Pilgrims in orange shirts standing beneath a sign reading Mount of Temptation, with a rocky mountain behind" },
      { src: `${DIR}/group-among-ancient-ruins.jpg`, width: 1024, height: 769, caption: "Among ancient stone ruins", alt: "A large group in navy shirts and white caps posed among ancient stone ruins under a clear blue sky" },
      { src: `${DIR}/group-on-the-shore.jpg`, width: 1600, height: 1200, caption: "On the shore, with bathers in the water behind", alt: "Pilgrims in orange shirts on a rocky shore, with bathers floating in the water and hills across the sea" },
      { src: `${DIR}/beach-by-ancient-aqueduct.jpg`, width: 1024, height: 768, caption: "On the beach by an ancient aqueduct", alt: "Pilgrims in white caps on a sandy beach beside the stone arches of an ancient aqueduct" },
    ],
  },
  {
    id: "together",
    title: "Together as a group",
    blurb: "On the coach, with the guide and in between the sites.",
    photos: [
      { src: `${DIR}/group-by-tour-coach.jpg`, width: 1600, height: 1200, caption: "Our coach, with the church's name in the window", alt: "Pilgrims in maroon shirts in front of a tour coach with a Christ Apostolic Church North America sign in the windshield" },
      { src: `${DIR}/group-by-tour-coaches.jpg`, width: 864, height: 1024, caption: "Ready to board", alt: "A group in white shirts and caps lined up beside a row of white tour coaches" },
      { src: `${DIR}/guide-teaching-the-group.jpg`, width: 1600, height: 1200, caption: "Listening to the guide", alt: "A tour guide points to a sign as pilgrims in white shirts, caps and face masks listen" },
      { src: `${DIR}/group-resting-on-stone-steps.jpg`, width: 1200, height: 1600, caption: "A rest on the stone steps", alt: "Pilgrims in yellow shirts and white caps resting on pale stone steps" },
    ],
  },
];

export default async function PilgrimageGalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/events/pilgrimage-2026" },
              { name: "Previous pilgrimages", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />

      {/* Hero */}
      <section className="mm-hero" style={{ background: "var(--ink)", padding: "150px clamp(20px,5vw,64px) clamp(56px,8vw,96px)", position: "relative", overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", top: -100, right: -80, width: 640, height: 520, background: "radial-gradient(circle,rgba(253,200,65,.26),transparent 65%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 860, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <Reveal>
            <Link href="/events/pilgrimage-2026" className="mm-tap" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, color: "rgba(245,246,250,.6)", textDecoration: "none", marginBottom: 28 }}>
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> Back to the pilgrimage
            </Link>
          </Reveal>
          <Reveal>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", color: "var(--gold)", marginBottom: 14 }}>
              Photos from the Holy Land
            </div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(38px,6vw,76px)", letterSpacing: "-0.035em", color: "#fff", margin: "0 0 20px", lineHeight: 0.96, textWrap: "balance" }}>
              Previous Pilgrimages
            </h1>
            <p style={{ fontSize: "clamp(16px,1.9vw,20px)", color: "rgba(245,246,250,.72)", lineHeight: 1.7, maxWidth: 640, margin: 0, textWrap: "pretty" }}>
              These photos are from past CACNA pilgrimages to the Holy Land, including the 2023 trip. Tap any photo to see it larger.
            </p>
          </Reveal>
        </div>
      </section>

      <PilgrimageNav current="gallery" />

      <PhotoLightbox groups={groups} />

      {/* CTA */}
      <section className="mm-sec" style={{ background: "var(--ink)", padding: "clamp(56px,7vw,90px) clamp(20px,5vw,64px)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
          <Reveal>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(30px,4.5vw,56px)", letterSpacing: "-1px", color: "#fff", margin: "0 0 16px", lineHeight: 1 }}>
              Walk where Jesus walked
            </h2>
            <p style={{ fontSize: "clamp(15px,1.8vw,18px)", color: "rgba(245,246,250,.65)", lineHeight: 1.7, margin: "0 0 32px" }}>
              The next Holy Land Pilgrimage is May 24 to June 1, 2027. Reserve your seat with the online form.
            </p>
            <div className="mm-actions" style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", marginBottom: 32 }}>
              <Link href="/events/pilgrimage-2026/register" className="btn-sheen press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "var(--gold)", color: "var(--ink)", fontWeight: 800, fontSize: 16, padding: "16px 30px", borderRadius: 999, textDecoration: "none" }}>
                Register for 2027 →
              </Link>
              <Link href="/events/pilgrimage-2026/itinerary" className="press" style={{ display: "inline-flex", alignItems: "center", gap: 9, background: "rgba(245,246,250,.08)", color: "var(--cream)", fontWeight: 700, fontSize: 15, padding: "16px 28px", borderRadius: 999, textDecoration: "none", border: "1px solid rgba(245,246,250,.18)" }}>
                See the sample itinerary
              </Link>
            </div>
            <p style={{ fontSize: 13.5, color: "rgba(245,246,250,.55)", lineHeight: 1.6, margin: 0 }}>
              Photos shared with the permission of pilgrims; to have a photo removed, contact{" "}
              <a href="mailto:cacnapilgrimage@gmail.com" style={{ color: "var(--gold)", fontWeight: 700 }}>cacnapilgrimage@gmail.com</a>.
            </p>
          </Reveal>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
