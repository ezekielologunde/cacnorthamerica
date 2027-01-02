import { Nav } from "@/components/navigation/Nav";
import "@/app/(site)/[locale]/mobile-events-media.css";
import "@/components/pilgrimage/journey/journey.css";
import "./gallery.css";
import { FooterExperience } from "@/components/sections/FooterExperience";
import { PhotoLightbox, type GalleryGroup } from "@/components/pilgrimage/PhotoLightbox";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { currentEdition, editionPath, editionWithFacts, formatUsd, openEdition } from "@/lib/pilgrimages";

import { PILGRIMAGE_MAX_TRAVELERS } from "@/lib/pilgrimageRegistration";
import { SITE_URL, breadcrumbJsonLd } from "@/lib/site";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

export const revalidate = 3600;

const PAGE_PATH = "/pilgrimage/gallery";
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
// photos came from the old pilgrimage site; they are not dated individually,
// so nothing here claims a year for any one photo. Order within a group is
// the order the lightbox steps through; `feature` is shown as a wide banner.
const groups: GalleryGroup[] = [
  {
    id: "jordan",
    title: "The Jordan River",
    blurb: "Many pilgrims renew their baptism at the Yardenit baptismal site on the Jordan River.",
    kind: "place",
    tone: "cream",
    feature: 0,
    photos: [
      { src: `${DIR}/jordan-river-baptism-2.jpg`, width: 1024, height: 576, caption: "Baptism in the water", alt: "A pilgrim in a white robe and green head wrap is lowered back into the water by two men in white robes", position: "50% 45%" },
      { src: `${DIR}/yardenit-baptismal-site-entrance.jpg`, width: 576, height: 1024, caption: "Arriving at the Yardenit baptismal site", alt: "Pilgrims in white robes walking into the entrance of Yardenit, under a sign reading Welcome to Yardenit, the Baptismal Site on the Jordan River" },
      { src: `${DIR}/pilgrims-in-baptismal-robes.jpg`, width: 1200, height: 1600, caption: "Robed and ready for baptism", alt: "A group of women pilgrims in white baptismal robes standing together outdoors, with their bags at their feet" },
      { src: `${DIR}/baptismal-robes-by-the-river.jpg`, width: 1600, height: 1200, caption: "Gathered on the riverbank", alt: "Pilgrims in white robes gathered on the stone bank of a tree-lined river" },
      { src: `${DIR}/jordan-river-baptism-1.jpg`, width: 1024, height: 576, caption: "Prayer before baptism", alt: "A man in a white robe raises his hand in prayer over a woman standing waist-deep in the river, as others in white wait nearby" },
    ],
  },
  {
    id: "galilee",
    title: "Galilee and the churches",
    blurb: "Along the Sea of Galilee, at Capernaum and inside the churches on the way.",
    kind: "place",
    tone: "paper",
    photos: [
      { src: `${DIR}/group-on-a-wooden-boat.jpg`, width: 1024, height: 461, caption: "Out on the water in a wooden boat", alt: "Pilgrims in white caps sitting side by side on a wooden bench aboard a boat" },
      { src: `${DIR}/group-on-the-galilee-boat-with-flag.jpg`, width: 1200, height: 1600, caption: "The whole group on the boat across the lake", alt: "A large group of pilgrims in white shirts and caps seated and standing on the deck of a wooden boat on the Sea of Galilee, a Nigerian flag flying at the front" },
      { src: `${DIR}/ancient-galilee-boat-sign.jpg`, width: 768, height: 901, caption: "At the Ancient Galilee Boat center by the lake", alt: "Signs for the Ancient Galilee Boat beside the Sea of Galilee, with pilgrims in white caps on the lakeside promenade" },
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
    kind: "place",
    tone: "sand",
    photos: [
      { src: `${DIR}/jerusalem-old-city-panorama.jpg`, width: 1600, height: 1200, caption: "Looking across to the Old City", alt: "View across the walls of Jerusalem's Old City to the golden Dome of the Rock under a cloudy sky" },
      { src: `${DIR}/mosaic-church-facade.jpg`, width: 696, height: 926, caption: "The Church of All Nations at Gethsemane", alt: "The Church of All Nations, with a large golden mosaic above its arched and columned front" },
      { src: `${DIR}/pilgrims-walking-to-church-of-all-nations.jpg`, width: 1200, height: 1600, caption: "Walking up to the Church of All Nations", alt: "Pilgrims in yellow shirts and white caps walking toward a Jerusalem church with a large golden mosaic above its columned front" },
    ],
  },
  {
    id: "across-the-land",
    title: "Across the land",
    blurb: "From the desert to the seashore.",
    kind: "place",
    tone: "cream",
    feature: 0,
    photos: [
      { src: `${DIR}/group-among-ancient-ruins.jpg`, width: 1024, height: 769, caption: "Among ancient stone ruins", alt: "A large group in navy shirts and white caps posed among ancient stone ruins under a clear blue sky", position: "50% 55%" },
      { src: `${DIR}/mount-of-temptation-group.jpg`, width: 768, height: 1024, caption: "At the Mount of Temptation", alt: "Pilgrims in orange shirts standing beneath a sign reading Mount of Temptation, with a rocky mountain behind" },
      { src: `${DIR}/group-on-the-shore.jpg`, width: 1600, height: 1200, caption: "On the shore, with bathers in the water behind", alt: "Pilgrims in orange shirts on a rocky shore, with bathers floating in the water and hills across the sea" },
      { src: `${DIR}/beach-by-ancient-aqueduct.jpg`, width: 1024, height: 768, caption: "On the beach by an ancient aqueduct", alt: "Pilgrims in white caps on a sandy beach beside the stone arches of an ancient aqueduct" },
    ],
  },
  {
    id: "together",
    title: "Together",
    blurb: "On the coach, with the guide and in between the sites.",
    kind: "people",
    tone: "paper",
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

  const edition = currentEdition();
  const facts = edition ? editionWithFacts(edition.year) : undefined;
  const isOpen = Boolean(edition && openEdition(edition.year));
  const reg = edition ? editionPath(edition.year, "register") : null;

  const more: { label: string; href: string }[] = [
    ...(edition
      ? [
          { label: `The ${edition.year} journey`, href: editionPath(edition.year) },
          { label: "Itinerary", href: editionPath(edition.year, "itinerary") },
          { label: "Travel tips & FAQ", href: editionPath(edition.year, "travel-tips") },
          ...(isOpen && reg ? [{ label: "Register", href: reg }] : []),
        ]
      : []),
    { label: "Pilgrim stories", href: "/pilgrimage/stories" },
    { label: "Videos", href: "/pilgrimage/videos" },
    { label: "Past pilgrimages", href: "/pilgrimage/past" },
  ];

  return (
    <main id="main-content" className="gal-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Events", path: "/calendar" },
              { name: "Holy Land Pilgrimage", path: "/pilgrimage" },
              { name: "Photo gallery", path: PAGE_PATH },
            ]),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Nav heroDark />

      {/* Hero: the whole group on a mosaic terrace, under the site's ink overlay */}
      <section className="pj-hero" aria-labelledby="gal-title">
        <Image
          src={`${DIR}/group-photo-on-mosaic-terrace.jpg`}
          alt="A large group of CACNA pilgrims in white shirts and caps posed on steps above a mosaic terrace, with palm trees behind"
          fill
          preload
          sizes="100vw"
          quality={80}
          className="pj-hero__img"
        />
        <div className="pj-hero__shade" aria-hidden />
        <div className="pj-hero__fade" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-hero__glow pj-hero__glow--red" aria-hidden />

        <div className="pj-hero__grid">
          <div>
            <Link href="/pilgrimage" className="pj-hero__back">
              <ArrowLeft size={14} strokeWidth={2.5} aria-hidden /> The pilgrimage
            </Link>
            <h1 id="gal-title">
              <RevealText immediate>Past pilgrimages</RevealText>
              <br />
              <RevealText immediate delay={0.12} style={{ color: "var(--red)" }}>in photos</RevealText>
            </h1>
            <Reveal delay={160}>
              <p className="pj-hero__lead">
                Photos from past CACNA pilgrimages to the Holy Land, including the 2023 trip. We have not dated them one by one. Tap any photo to see it larger.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="pj-hero__actions">
                {isOpen && reg && edition && (
                  <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register for {edition.year}</Link>
                )}
                <a href="#jordan" className={isOpen ? "pj-btn pj-btn--ghost press" : "pj-btn pj-btn--gold press"}>See the photos</a>
              </div>
              <nav aria-label="Places in this gallery">
                <ul className="gal-places">
                  {groups.map((g) => (
                    <li key={g.id}>
                      <a href={`#${g.id}`}><MapPin size={16} strokeWidth={2.4} aria-hidden />{g.title}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </Reveal>
          </div>
        </div>
      </section>

      <PhotoLightbox groups={groups} />

      {/* Closing band: the next pilgrimage and the photo permission line */}
      <section className="pj-sec pj-dark pj-close gal-close" aria-labelledby="gal-close-title">
        <div className="pj-hero__glow pj-hero__glow--gold" aria-hidden />
        <div className="pj-wrap" style={{ maxWidth: 760 }}>
          <Reveal>
            <h2 id="gal-close-title" className="pj-h2" style={{ fontSize: "clamp(32px,5vw,60px)", lineHeight: 1 }}>
              Walk where these<br /><em>photos were taken.</em>
            </h2>
            {facts && (
              <p className="pj-lead">
                The next pilgrimage is {facts.dates.label}, from {facts.departure}.{" "}
                {isOpen ? `One online form registers up to ${PILGRIMAGE_MAX_TRAVELERS} travellers; a ${formatUsd(facts.deposit)} deposit per person holds your place.` : "Registration is not open yet."}
              </p>
            )}
            {edition && (
              <div className="pj-close__actions">
                {isOpen && reg && <Link href={reg} className="pj-btn pj-btn--gold btn-sheen press">Register for {edition.year}</Link>}
                <Link href={editionPath(edition.year, "itinerary")} className="pj-btn pj-btn--ghost press">The sample itinerary</Link>
              </div>
            )}
            <p className="gal-close__note">
              Photos are shared with the permission of the pilgrims in them. To have one removed, write to{" "}
              <a href="mailto:cacnapilgrimage@gmail.com">cacnapilgrimage@gmail.com</a>.
            </p>
          </Reveal>
        </div>
      </section>

      {/* More on the pilgrimage */}
      <section className="pj-sec pj-cream" aria-labelledby="gal-more-title">
        <div className="pj-wrap">
          <h2 id="gal-more-title" className="pj-h3" style={{ fontSize: "clamp(24px,2.8vw,32px)" }}>More on the pilgrimage</h2>
          <ul className="gal-more__list">
            {more.map((m) => (
              <li key={m.href}>
                <Link href={m.href}>
                  {m.label}
                  <ArrowRight size={18} strokeWidth={2.4} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FooterExperience />
    </main>
  );
}
