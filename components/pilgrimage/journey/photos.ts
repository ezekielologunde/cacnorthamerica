// The church's own photos from past pilgrimages (public/images/pilgrimage),
// with the alt text and captions the gallery page uses. Captions describe only
// what the photo (or a sign in it) shows; no photo is dated, so none names a
// year. The two pilgrimage pages draw their strips, mosaics and card
// thumbnails from here.

export interface TripPhoto {
  src: string;
  alt: string;
  caption: string;
  /** Taller than wide: gets a portrait tile in strips. */
  portrait?: boolean;
  position?: string;
}

const DIR = "/images/pilgrimage/past";

export const PHOTOS = {
  baptism2: { src: `${DIR}/jordan-river-baptism-2.jpg`, caption: "Baptism in the Jordan", alt: "A pilgrim in a white robe and green head wrap is lowered back into the Jordan River by two men in white robes", position: "50% 45%" },
  yardenit: { src: `${DIR}/yardenit-baptismal-site-entrance.jpg`, portrait: true, caption: "Arriving at Yardenit", alt: "Pilgrims in white robes walking into the entrance of Yardenit, under a sign reading Welcome to Yardenit, the Baptismal Site on the Jordan River" },
  robes: { src: `${DIR}/pilgrims-in-baptismal-robes.jpg`, portrait: true, caption: "Robed and ready for baptism", alt: "A group of women pilgrims in white baptismal robes standing together outdoors, with their bags at their feet" },
  riverbank: { src: `${DIR}/baptismal-robes-by-the-river.jpg`, caption: "Gathered on the riverbank", alt: "Pilgrims in white robes gathered on the stone bank of a tree-lined river" },
  baptism1: { src: `${DIR}/jordan-river-baptism-1.jpg`, caption: "Prayer before baptism", alt: "A man in a white robe raises his hand in prayer over a woman standing waist-deep in the river, as others in white wait nearby" },
  boat: { src: `${DIR}/group-on-a-wooden-boat.jpg`, caption: "Out on the water in a wooden boat", alt: "Pilgrims in white caps sitting side by side on a wooden bench aboard a boat" },
  boatGroup: { src: `${DIR}/group-on-the-galilee-boat-with-flag.jpg`, portrait: true, caption: "The whole group on the boat across the lake", alt: "A large group of pilgrims in white shirts and caps seated and standing on the deck of a wooden boat on the Sea of Galilee, a Nigerian flag flying at the front", position: "50% 60%" },
  boatSign: { src: `${DIR}/ancient-galilee-boat-sign.jpg`, portrait: true, caption: "By the Sea of Galilee", alt: "Signs for the Ancient Galilee Boat beside the Sea of Galilee, with pilgrims in white caps on the lakeside promenade" },
  capernaum: { src: `${DIR}/capernaum-entrance.jpg`, portrait: true, caption: "The gate at Capernaum", alt: "A black basalt stone gate with a sign reading Capharnaum, the Town of Jesus" },
  terrace: { src: `${DIR}/group-photo-on-mosaic-terrace.jpg`, caption: "The whole group on a mosaic terrace", alt: "A large group of pilgrims in white shirts and caps posed on steps above a mosaic terrace, with palm trees behind" },
  dome: { src: `${DIR}/domed-church-interior.jpg`, portrait: true, caption: "Inside a domed church", alt: "Inside a bright domed church: an altar under a stone arch, stained-glass windows and a patterned mosaic floor" },
  mary: { src: `${DIR}/group-by-statue-of-mary.jpg`, portrait: true, caption: "Beside a statue of Mary", alt: "Pilgrims in orange shirts and white caps standing in front of a white statue of Mary with open arms" },
  ornate: { src: `${DIR}/group-inside-ornate-church.jpg`, portrait: true, caption: "A quiet moment in church", alt: "Pilgrims in green shirts and caps seated inside an ornate church hung with chandeliers and lamps" },
  oldCity: { src: `${DIR}/jerusalem-old-city-panorama.jpg`, caption: "Looking across to the Old City", alt: "View across the walls of Jerusalem's Old City to the golden Dome of the Rock under a cloudy sky", position: "50% 68%" },
  walkAllNations: { src: `${DIR}/pilgrims-walking-to-church-of-all-nations.jpg`, portrait: true, caption: "Walking up to the Church of All Nations", alt: "Pilgrims in yellow shirts and white caps walking toward a Jerusalem church with a large golden mosaic above its columned front" },
  allNations: { src: `${DIR}/mosaic-church-facade.jpg`, portrait: true, caption: "The Church of All Nations", alt: "The Church of All Nations at Gethsemane, with a large golden mosaic above its arched and columned front" },
  ruins: { src: `${DIR}/group-among-ancient-ruins.jpg`, caption: "Among ancient stone ruins", alt: "A large group in navy shirts and white caps posed among ancient stone ruins under a clear blue sky", position: "50% 55%" },
  temptation: { src: `${DIR}/mount-of-temptation-group.jpg`, portrait: true, caption: "At the Mount of Temptation", alt: "Pilgrims in orange shirts standing beneath a sign reading Mount of Temptation, with a rocky mountain behind" },
  shore: { src: `${DIR}/group-on-the-shore.jpg`, caption: "On the shore of the Dead Sea", alt: "Pilgrims in orange shirts on a rocky shore, with bathers floating in the water and hills across the sea", position: "50% 55%" },
  aqueduct: { src: `${DIR}/beach-by-ancient-aqueduct.jpg`, caption: "On the beach by an ancient aqueduct", alt: "Pilgrims in white caps on a sandy beach beside the stone arches of an ancient aqueduct" },
  coach: { src: `${DIR}/group-by-tour-coach.jpg`, caption: "Our coach, with the church's name in the window", alt: "Pilgrims in maroon shirts in front of a tour coach with a Christ Apostolic Church North America sign in the windshield" },
  coaches: { src: `${DIR}/group-by-tour-coaches.jpg`, portrait: true, caption: "Ready to board", alt: "A group in white shirts and caps lined up beside a row of white tour coaches" },
  guide: { src: `${DIR}/guide-teaching-the-group.jpg`, caption: "Listening to the guide", alt: "A tour guide points to a sign as pilgrims in white shirts, caps and face masks listen" },
  steps: { src: `${DIR}/group-resting-on-stone-steps.jpg`, portrait: true, caption: "A rest on the stone steps", alt: "Pilgrims in yellow shirts and white caps resting on pale stone steps" },
  jerusalemBench: { src: "/images/pilgrimage/gallery-jerusalem.jpg", caption: "Together in Jerusalem", alt: "CACNA pilgrims in yellow shirts seated together on a bench in Jerusalem" },
  deadSeaGroup: { src: "/images/pilgrimage/gallery-dead-sea.jpg", caption: "Matching shirts at the Dead Sea", alt: "CACNA pilgrims in orange shirts together at the Dead Sea" },
} satisfies Record<string, TripPhoto>;

const P = PHOTOS;

/** Hero columns, three per page, each a different run of photos. */
export const HUB_HERO_COLUMNS: TripPhoto[][] = [
  [P.baptism2, P.boatSign, P.terrace, P.mary],
  [P.yardenit, P.oldCity, P.capernaum, P.coach],
  [P.boat, P.steps, P.shore, P.allNations],
];
export const EDITION_HERO_COLUMNS: TripPhoto[][] = [
  [P.riverbank, P.capernaum, P.guide, P.ornate],
  [P.robes, P.boat, P.temptation, P.aqueduct],
  [P.baptism1, P.dome, P.ruins, P.coaches],
];

/** The long strips between sections. */
export const HUB_STRIP: TripPhoto[] = [P.riverbank, P.guide, P.dome, P.ruins, P.robes, P.aqueduct, P.temptation, P.jerusalemBench, P.coaches, P.baptism1, P.ornate, P.deadSeaGroup];
export const EDITION_STRIP: TripPhoto[] = [P.terrace, P.yardenit, P.oldCity, P.mary, P.coach, P.boatSign, P.shore, P.steps, P.baptism2, P.allNations, P.jerusalemBench, P.capernaum];

/** "Life on the pilgrimage" mosaics. */
export const HUB_MOSAIC: TripPhoto[] = [P.walkAllNations, P.coach, P.baptism1, P.steps, P.terrace, P.ornate, P.aqueduct, P.mary];
export const EDITION_MOSAIC: TripPhoto[] = [P.boatGroup, P.guide, P.yardenit, P.jerusalemBench, P.ruins, P.robes, P.deadSeaGroup, P.dome];
