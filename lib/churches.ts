/**
 * Real, individually-researched CACNA member churches — verified via each
 * church's own official website (or, where noted, a single corroborating
 * source) rather than assumed from name alone. `zoneName` must exactly
 * match a `leaders.zone_name` value so ZoneDirectory can group these under
 * the right Superintendent's card.
 *
 * `lat`/`lng` are geocoded from `address` (OpenStreetMap Nominatim, one-time
 * lookup — not stored elsewhere) so the "Find a Church Near You" search can
 * compute real distances. Where the exact street address didn't resolve,
 * `approxLocation: true` marks the coordinate as a ZIP-code centroid — close
 * enough to sort by proximity, not exact enough to pin on a map.
 *
 * This is a first pass covering the highest-confidence finds from a
 * research sweep across all 26 zones — most zones don't have a verified
 * entry yet (many "Christ Apostolic Church"-named results collide with
 * unrelated denominations, and several zones had no address found at all,
 * a gap that predates this file — CACNA's own prior site left the same
 * fields blank). Add more zones here as they're individually verified;
 * never add a church without a real, checkable source.
 */
export interface MemberChurch {
  name: string;
  address: string;
  zoneName: string;
  lat: number;
  lng: number;
  /** True when lat/lng is a ZIP-code centroid, not the exact street address. */
  approxLocation?: boolean;
  /** Where this address was verified — kept for future re-verification. */
  source: string;
  /**
   * The church's own official website, https only. Add one only after opening
   * it and confirming it is this church (name, city, CAC affiliation) — never
   * a guess, and not a social-media page.
   */
  website?: string;
}

export const MEMBER_CHURCHES: MemberChurch[] = [
  {
    name: "CAC WOSEM — Winners Abundant Chapel",
    address: "11601 Ormandy St, Houston, TX 77035",
    zoneName: "SW Houston",
    lat: 29.6405123,
    lng: -95.505556,
    source: "cacwosemhoustontx.org",
    website: "https://www.cacwosemhoustontx.org/",
  },
  {
    name: "C.A.C Camp of God Family",
    address: "5225 Timber Creek Place Drive, Houston, TX 77084",
    zoneName: "SW Houston",
    lat: 29.837197,
    lng: -95.6862857,
    approxLocation: true,
    source: "campofgod.org (also known as CAC Revival Center) — exact street address didn't resolve, ZIP 77084 centroid used instead",
    website: "https://campofgod.org/",
  },
  {
    name: "Christ Apostolic Church Tampa Bay",
    address: "10620 Henderson Road, Tampa, FL 33625",
    zoneName: "Tampa",
    lat: 28.0659533,
    lng: -82.5589481,
    approxLocation: true,
    source: "cactampa.com",
    website: "https://cactampa.com/",
  },
  {
    name: "CAC Orlando — Chapel of Praise",
    address: "7008 Forest City Rd, Orlando, FL 32810",
    zoneName: "Orlando",
    lat: 28.6233373,
    lng: -81.4180341,
    approxLocation: true,
    source: "cacorlando.com",
    website: "https://cacorlando.com/",
  },
  {
    name: "CAC Sanctuary of Power & Praise",
    address: "612 E 2nd St, Irving, TX 75060",
    zoneName: "Texas DCC",
    lat: 32.8126951,
    lng: -96.939617,
    source: "cacsopp.org",
    website: "https://cacsopp.org/",
  },
  {
    name: "CAC First in the Americas — Brooklyn (DCC Headquarters)",
    address: "622 Cortelyou Road, Brooklyn, NY 11218",
    zoneName: "First In The Americas DCC",
    lat: 40.6385091,
    lng: -73.9725676,
    source: "cacfirstintheamericas.org",
    website: "https://cacfirstintheamericas.org/",
  },
  {
    name: "CAC First in the Americas — Mountain of Blessing",
    address: "112-17 Francis Lewis Blvd, Jamaica, NY 11429",
    zoneName: "First In The Americas DCC",
    lat: 40.7038388,
    lng: -73.7493143,
    source: "cacfirstintheamericas.org/mountain-of-blessing (Assembly Pastor Paul Adeyinka) — name corrected 2026-11-29; it was listed as \"Mountain of Joy\"",
    website: "https://cacfirstintheamericas.org/mountain-of-blessing/",
  },
  {
    name: "CAC First in the Americas — Mountain of Joy",
    address: "1097-1099 South Orange Avenue, Newark, NJ 07103",
    zoneName: "First In The Americas DCC",
    lat: 40.745686,
    lng: -74.234485,
    source: "cacfirstintheamericas.org/mountain-of-joy (Assembly Pastor Taiwo Ayoola) — name and address corrected 2026-11-29; it was listed as \"Mountain of Blessings\" at 169B Clinton Ave. Coordinates geocoded from the street address (OpenStreetMap files it under ZIP 07106)",
    website: "https://cacfirstintheamericas.org/mountain-of-joy/",
  },
  {
    name: "CAC Bethel Toronto",
    address: "Suite 22, 94 Kenhar Drive, North York, ON",
    zoneName: "Bethel Canada",
    lat: 43.76119,
    lng: -79.54832,
    source: "Facebook (CacbethelTO) + CanadaHelps charity registry",
    website: "https://cacbethel.com/",
  },
  {
    name: "CAC Vineyard of Comfort — Atlanta",
    address: "1309 Stephenson Rd, Lithonia, GA 30058",
    zoneName: "VOC Atlanta",
    lat: 33.7355079,
    lng: -84.1306466,
    approxLocation: true,
    source: "cacvocatl.com (Senior Pastor Z.O. Oloba listed)",
    website: "https://cacvocatl.com/",
  },
  {
    name: "Christ Apostolic Church of New York",
    address: "160 E 112th St, New York, NY 10029",
    zoneName: "Manhattan DCC",
    lat: 40.7955799,
    lng: -73.943019,
    source: "Facebook (cacmanhattanny)",
  },
  {
    name: "CAC Powerhouse Atlanta",
    address: "1545 Powers Ferry Road, Marietta, GA 30067",
    zoneName: "Atlanta",
    lat: 33.915253,
    lng: -84.4651893,
    source: "Facebook + LocalPrayers.com (pastor listed as \"Prophet Kunle Aroniyo\", matches Samson Kunle Aroniyo)",
  },
  {
    name: "CAC Vineyard of Comfort — Dallas (Grand Prairie)",
    address: "2217 W Jefferson St, Grand Prairie, TX",
    zoneName: "VOC Texas",
    lat: 32.7391356,
    lng: -97.034777,
    source: "cacnorthamerica.com's own Isaac Abiara profile page + TrendyAfrica sanctuary-dedication article",
  },
  {
    name: "CAC God of Elijah",
    address: "612 E 2nd St, Irving, TX 75060",
    zoneName: "Dallas North",
    lat: 32.8126951,
    lng: -96.939617,
    source: "cacsopp.org (shares a facility with CAC Sanctuary of Power & Praise; Pastor Ezekiel Adebunmi listed as District Superintendent there)",
  },
  {
    name: "CAC Overcomers Chapel",
    address: "15200 McKnew Rd, Burtonsville, MD 20866",
    zoneName: "Cornerstone",
    lat: 39.1047387,
    lng: -76.9200852,
    source: "cacovercomerschapelchurch.org (Lead Pastor Amos Adetobi) + Waze/LoopNet address corroboration",
    website: "https://cacovercomerschapelchurch.org/",
  },
  {
    name: "CAC Bethel Fellowship — Glenn Dale",
    address: "7513 Northern Ave, Glenn Dale, MD 20769",
    zoneName: "Bethel DCC",
    lat: 38.9935298,
    lng: -76.8196684,
    source: "cacbethelmd.org (Pastor John Oluwatimilehin listed as Chairman in Glenn Dale, MD)",
    website: "https://www.cacbethelmd.org/",
  },
  {
    name: "CAC Bethel Fellowship — Upper Marlboro",
    address: "8411 Old Marlboro Pike #27, Upper Marlboro, MD 20772",
    zoneName: "Bethel DCC",
    lat: 38.8335676,
    lng: -76.8624076,
    source: "cacbethelmd.org",
    website: "https://www.cacbethelmd.org/",
  },
  {
    name: "CAC Bethel Fellowship — Halethorpe/Baltimore",
    address: "1667 Knecht Ave, Halethorpe, MD 21227",
    zoneName: "Bethel DCC",
    lat: 39.2576372,
    lng: -76.6776535,
    source: "cacbethelmd.org",
    website: "https://www.cacbethelmd.org/",
  },
  {
    name: "CAC House of Praise",
    address: "4909 Edmonston Rd, Hyattsville, MD 20781",
    zoneName: "Vineyard of Comfort DCC, USA",
    lat: 38.9480473,
    lng: -76.9263464,
    source: "cachouseofpraise.org — cacnorthamerica.com's own Pastor David Adenodi profile page names this exact address",
  },
  {
    name: "CAC Salvation Center",
    address: "10710 Marriottsville Rd, Randallstown, MD 21133",
    zoneName: "Baltimore DCC",
    lat: 39.3779701,
    lng: -76.850497,
    source: "cacsalvationcenter.org (Pastor Dr. Hezekiah O. Ilufoye listed as Baltimore DCC Superintendent)",
    website: "https://www.cacsalvationcenter.org/",
  },
  {
    name: "CAC Palace of Peace",
    address: "1451 North Rolling Road, Baltimore, MD 21228",
    zoneName: "Baltimore DCC",
    lat: 39.2958918,
    lng: -76.7532192,
    source: "cacpalaceofpeace.org — cacsalvationcenter.org names it as a sister assembly within the Baltimore DCC family",
    website: "https://cacpalaceofpeace.org/",
  },
  {
    name: "Salvation City",
    address: "8330 Pulaski Hwy Suite F, Rosedale, MD 21237",
    zoneName: "Baltimore DCC",
    lat: 39.3104563,
    lng: -76.5298035,
    source: "city.cacsalvationcenter.org — cacsalvationcenter.org's own sister-assembly subdomain",
    website: "https://city.cacsalvationcenter.org/",
  },
  {
    name: "Christ Apostolic Church of Miami Inc",
    address: "2601 NW 123rd St, Miami, FL 33167",
    zoneName: "South Florida DCC",
    lat: 25.8869368,
    lng: -80.2419193,
    source: "GuideStar nonprofit filing (IRS Form 990 registered address)",
  },
  {
    name: "Christ Apostolic Church Mt. Zion 1",
    address: "628 Harvard St, Mattapan, MA 02126",
    zoneName: "New England DCC",
    lat: 42.2836777,
    lng: -71.098005,
    source: "cacmtzion1church.org — the church's own site names it \"CAC Mt. Zion 1,\" serving the Boston community since 1982 (corrects an earlier BibleTimes.app directory guess that used the zone's administrative name instead)",
    website: "https://www.cacmtzion1church.org/",
  },
  {
    name: "Christ Apostolic Church Overcomers Center",
    address: "48 Green St, Brockton, MA 02301",
    zoneName: "New England DCC",
    lat: 42.0845938,
    lng: -71.0212661,
    source: "theovercomerscenter.com (Pastor Isaiah Anifowose)",
    website: "https://www.theovercomerscenter.com/",
  },
  {
    name: "CAC Vineyard of Comfort — Toronto",
    address: "104 Fenmar Drive, North York, ON M9L 1M5",
    zoneName: "Vineyard of Comfort Canada",
    lat: 43.7593432,
    lng: -79.5480601,
    source: "CAC VOC Toronto's own Facebook (\"Pastor Ademola Oyeniyi is the Zonal Coordinator of CAC Vineyard of Comfort, Canada\") + independent Canadian business directories",
  },
  {
    name: "Christ Apostolic Church Mount Pleasant",
    address: "1132 East Tremont Avenue, Bronx, NY 10460",
    zoneName: "Eastern DCC",
    lat: 40.8397111,
    lng: -73.8761091,
    source: "LinkedIn (Olufemi Olaluwoye, Senior Pastor) + Facebook (CACmountpleasant) + nonprofit EIN filing (13-3508326)",
  },
  {
    name: "Christ Apostolic Church — Agape Fellowship",
    address: "1505 Bloomfield Ave, Halethorpe, MD 21227",
    zoneName: "North Washington",
    lat: 39.2432094,
    lng: -76.6752431,
    approxLocation: true,
    source: "LinkedIn (Pastor Abayomi \"Yomi\" Ademuwagun's listed church role) + ZoomInfo (based in Halethorpe, MD)",
  },
  {
    name: "Christ Apostolic Church WDCC",
    address: "8159 S Exchange Ave, Chicago, IL 60617",
    zoneName: "Western DCC",
    lat: 41.7465862,
    lng: -87.5525195,
    source: "Yelp (listed by name as \"CHRIST APOSTOLIC CHURCH WDCC\" — \"WDCC\" directly matching the Western DCC zone name) + GuideStar/ChurchFinder.com/Yahoo Local corroborating the same block under \"Christ Apostolic Church of Illinois\"",
  },
  {
    name: "Christ Apostolic Church Kingdom Embassy",
    address: "8733 Frankford Ave, Philadelphia, PA 19136",
    zoneName: "Baltimore DCC",
    lat: 40.0486237,
    lng: -75.0127433,
    source: "Multiple aggregator/directory listings (Yelp, Google Business) naming this address for a Philadelphia-based \"Christ Apostolic Church\" congregation; part of the Baltimore DCC per the site owner (2026-11-03)",
  },
  {
    name: "Christ Apostolic Church W.o.s.e.m. (Norfolk)",
    address: "7919 Buffalo Avenue, Norfolk, VA 23518",
    zoneName: "Zone to confirm (Norfolk, VA)",
    lat: 36.9171053,
    lng: -76.2341968,
    source: "churcheslist.com listing (address, Sunday worship, cacva2@ contact) plus a second directory (disciplepair.com); WOSEM name matches the Houston church — CAC Nigeria tie not stated on the page, confirm with the church",
  },
  {
    name: "Christ Apostolic Church (Vineyard of Comfort) Edmonton",
    address: "1 - 5110 97A St NW, Edmonton, AB T6E 5E6",
    zoneName: "Zone to confirm (Canada)",
    lat: 53.4889869,
    lng: -113.4818812,
    approxLocation: true,
    source: "CanadaHelps CRA-registered charity listing for this exact name and address; CAC affiliation inferred from the name only (page does not mention CAC Nigeria) — confirm with the church. Coordinates are the street, not the unit",
    website: "https://cacvocedmonton.ca/",
  },
  {
    name: "Christ Apostolic Church (Vineyard of Comfort) Calgary",
    address: "37 Copperstone Common SE, Calgary, AB T2Z 5E4",
    zoneName: "Zone to confirm (Canada)",
    lat: 50.9149205,
    lng: -113.9152495,
    source: "CanadaHelps CRA-registered charity listing for this exact name and address; CAC affiliation inferred from the name only (page does not mention CAC Nigeria) — confirm with the church",
    website: "https://www.cacvoccalgary.com/",
  },
  {
    name: "Christ Apostolic Church - C.A.C. Anim Temple",
    address: "1880 Ormont Dr, North York, ON M9L 2V4",
    zoneName: "Zone to confirm (Canada)",
    lat: 43.76409,
    lng: -79.5552,
    source: "CanadaHelps CRA-registered charity listing for this exact name and address; CAC affiliation inferred from the name only (page does not mention CAC Nigeria) — confirm with the church",
  },
  {
    name: "Christ Apostolic Church - Way To Life",
    address: "325 Montreal Rd, Vanier (Ottawa), ON",
    zoneName: "Zone to confirm (Canada)",
    lat: 45.4377939,
    lng: -75.6574491,
    source: "CanadaHelps CRA-registered charity listing for this exact name and address; CAC affiliation inferred from the name only (page does not mention CAC Nigeria) — confirm with the church",
    website: "https://www.cacwaytolife.org/",
  },
  {
    name: "CAC Bethel Brampton",
    address: "1495 Sandalwood Pkwy East, Brampton, ON",
    zoneName: "Zone to confirm (Canada)",
    lat: 43.7389306,
    lng: -79.7774191,
    approxLocation: true,
    source: "Local assembly page (cacbethel.com/locations) — Bethel Toronto's own site lists this branch; zone not stated, confirm with the church. Coordinates are the street, not the exact building",
    website: "https://cacbethel.com/locations/brampton/",
  },
  {
    name: "CAC Bethel Windsor",
    address: "1531 Church Street, Windsor, ON",
    zoneName: "Zone to confirm (Canada)",
    lat: 42.3117042,
    lng: -83.0400631,
    approxLocation: true,
    source: "Local assembly page (cacbethel.com/locations) — Bethel Toronto's own site lists this branch; zone not stated, confirm with the church. Coordinates are the street, not the exact building",
    website: "https://cacbethel.com/locations/windsor/",
  },
  {
    name: "CAC Mount Bethel Toronto",
    address: "6-100 Penn Drive, Toronto, ON",
    zoneName: "Zone to confirm (Canada)",
    lat: 43.7550588,
    lng: -79.558135,
    source: "cacmountbethel.com/contact church contact directory; zone not stated, confirm with the church",
    website: "https://cacmountbethel.com/toronto/",
  },
  {
    name: "CAC Mount Bethel Montreal West",
    address: "128 Ronald Dr, Montreal West, QC",
    zoneName: "Zone to confirm (Canada)",
    lat: 45.4486573,
    lng: -73.641614,
    source: "cacmountbethel.com/contact church contact directory; zone not stated, confirm with the church",
    website: "https://cacmountbethel.com/montreal/",
  },
];

/** Great-circle distance in miles between two lat/lng points (haversine). */
export function distanceMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
