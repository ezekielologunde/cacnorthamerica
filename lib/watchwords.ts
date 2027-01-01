/** CACNA's annual Watchword — a scripture verse recited each year, distinct
 *  from that year's Convention theme (a separate concept; e.g. 2026's
 *  Convention theme is "The Bible: God's Message to Man" while its Watchword
 *  is Psalm 119:18). This full 1989–2024 list is transcribed verbatim from
 *  the CAC Christian Education Department's own "Watchword to Date" program
 *  page (CACNA Annual Convention 2024) — do not alter the wording or add
 *  years beyond what that source and the current year confirm. */
export interface WatchwordYear {
  year: number;
  verseRef: string;
  verseText: string;
  verseTextYoruba?: string;
  /** Where to read more, if a real page exists for it. */
  href?: string;
}

/** Book names as the Yoruba Bible (bible.com version 207) heads them. */
const YORUBA_BOOKS: Record<string, string> = {
  Genesis: "Jẹnẹsisi",
  Deuteronomy: "Diutaronomi",
  Joshua: "Joṣua",
  "1 Kings": "Awọn Ọba Kinni",
  "2 Chronicles": "Kronika Keji",
  Psalm: "Orin Dafidi",
  Proverbs: "Iwe Owe",
  Isaiah: "Aisaya",
  Lamentations: "Ẹkun Jeremaya",
  Nahum: "Nahumu",
  Mark: "Maku",
  John: "Johanu",
  Romans: "Romu",
  "2 Corinthians": "Kọrinti Keji",
  Hebrews: "Heberu",
};

/** "Psalm 119:17" becomes "Orin Dafidi, Orí 119, ẹsẹ 17" (chapter, verse). */
export function yorubaRef(verseRef: string): string | null {
  const m = /^(.+) (\d+):(\d+(?:-\d+)?)(?: \(NKJV\))?$/.exec(verseRef);
  const book = m && YORUBA_BOOKS[m[1]];
  return m && book ? `${book}, Orí ${m[2]}, ẹsẹ ${m[3]}` : null;
}

/** Announced by Christ Apostolic Church (Nigeria & Overseas), from its
 *  official flier (Psalm 119:17, NKJV). The Yoruba line is transcribed from
 *  that flier. */
export const CURRENT_WATCHWORD: WatchwordYear = {
  year: 2027,
  verseRef: "Psalm 119:17",
  verseText: "Deal bountifully with Your servant, that I may live and keep Your word.",
  verseTextYoruba: "Fi ọpọlọpọ ba iranṣẹ rẹ ṣe, ki emi ki o le wa laaye, ki emi ki o le ma pa ọrọ rẹ mọ.",
};

/** Set this once the following year's Watchword has been announced; the
 *  "Announced for" blocks stay hidden while it is null. */
export const NEXT_WATCHWORD = null as WatchwordYear | null;

/** Kept by name because the Golden Jubilee page records the 2026 verse. */
export const WATCHWORD_2026: WatchwordYear = {
  year: 2026,
  verseRef: "Psalm 119:18",
  verseText: "Open my eyes, that I may see wondrous things from Your law.",
  verseTextYoruba: "Là mí li ojú, kí èmi kí ó lè máa wò ohun ìyanu wọ̀nnì láti inú òfin rẹ.",
  href: "/blog/cacna-2026-chairmans-address",
};

/** Older Yoruba lines are copied from the traditional Bibeli Mimo
 *  (bible.com version 2754), not from the church's programs.
 *
 *  Sorted newest first. 2025 (Psalm 119:22, NKJV) was confirmed directly
 *  from the live cacnorthamerica.com Contact page footer, which displays
 *  each year's Watchword — distinct from the 1989–2024 CED "Watchword to
 *  Date" list above, but the same real annual tradition. */
export const PAST_WATCHWORDS: WatchwordYear[] = [
  WATCHWORD_2026,
  { year: 2025, verseRef: "Psalm 119:22 (NKJV)", verseText: "Remove from me reproach and contempt, for I have kept Your testimonies.", verseTextYoruba: "Mu ẹ̀gan ati àbuku kuro lara mi; nitoriti emi ti pa ẹri rẹ mọ́." },
  { year: 2024, verseRef: "Psalm 119:116", verseText: "Uphold me according to Your word, that I may live; and do not let me be ashamed of my hope.", verseTextYoruba: "Gbé mi soke gẹgẹ bi ọ̀rọ rẹ, ki emi ki o le yè: ki o má si jẹ ki oju ireti mi ki o tì mi." },
  { year: 2023, verseRef: "Psalm 119:105", verseText: "Your word is a lamp to my feet and a light to my path.", verseTextYoruba: "Ọ̀rọ rẹ ni fitila fun ẹsẹ̀ mi, ati imọlẹ si ipa ọ̀na mi." },
  { year: 2022, verseRef: "2 Chronicles 15:7", verseText: "But you, be strong and do not let your hands be weak, for your work shall be rewarded!", verseTextYoruba: "Ṣugbọn ẹnyin mu ara le, ki ẹ má si dẹ ọwọ nyin: nitori iṣẹ nyin yio ni ère." },
  { year: 2021, verseRef: "1 Kings 8:57", verseText: "May the Lord our God be with us, as He was with our fathers. May He not leave us nor forsake us.", verseTextYoruba: "Oluwa Ọlọrun wa ki o wà pẹlu wa, bi o ti wà pẹlu awọn baba wa: ki o má fi wa silẹ, ki o má si ṣe kọ̀ wa silẹ" },
  { year: 2020, verseRef: "Isaiah 45:22", verseText: "Look to Me, and be saved, all you ends of the earth! For I am God, and there is no other.", verseTextYoruba: "Kọju si mi, ki a si gba nyin là, gbogbo opin aiye: nitori emi li Ọlọrun, ko si ẹlomiran." },
  { year: 2019, verseRef: "Romans 10:13", verseText: "Whoever calls on the name of the Lord shall be saved.", verseTextYoruba: "Nitori ẹnikẹni ti o ba sá pè orukọ, Oluwa, li a o gbàlà." },
  { year: 2018, verseRef: "Psalm 80:19", verseText: "Restore us, O LORD God of hosts; cause Your face to shine, and we shall be saved!", verseTextYoruba: "Tún wa yipada, Oluwa Ọlọrun awọn ọmọ-ogun, mu oju rẹ tàn imọlẹ; a o si gbà wa là." },
  { year: 2017, verseRef: "John 9:4", verseText: "I must work the works of Him who sent Me while it is day; the night is coming when no one can work.", verseTextYoruba: "Emi kò le ṣe alaiṣe iṣẹ ẹniti o rán mi, nigbati iṣe ọsan: oru mbọ̀ wá nigbati ẹnikan kì o le ṣe iṣẹ." },
  { year: 2016, verseRef: "Mark 16:15", verseText: "And He said to them, \"Go into all the world and preach the gospel to every creature.\"", verseTextYoruba: "O si wi fun wọn pe, Ẹ lọ si gbogbo aiye, ki ẹ si ma wasu ihinrere fun gbogbo ẹda." },
  { year: 2015, verseRef: "Psalm 118:17", verseText: "I shall not die, but live, and declare the works of the LORD.", verseTextYoruba: "Emi kì yio kú, bikoṣe yiyè, ki emi ki o si ma rohin iṣẹ Oluwa." },
  { year: 2014, verseRef: "Psalm 85:8", verseText: "I will hear what God the LORD will speak, for He will speak peace to His people and to His saints; but let them not turn back to folly.", verseTextYoruba: "Emi o gbọ́ bi Ọlọrun Oluwa yio ti wi: nitoriti yio sọ alafia si awọn enia rẹ̀, ati si awọn enia mimọ́ rẹ̀: ṣugbọn ki nwọn ki o má tun pada si were." },
  { year: 2013, verseRef: "Psalm 34:5", verseText: "They looked to Him and were radiant, and their faces were not ashamed.", verseTextYoruba: "Nwọn wò o, imọlẹ si mọ́ wọn: oju kò si tì wọn." },
  { year: 2012, verseRef: "Nahum 1:7", verseText: "The LORD is good, a stronghold in the day of trouble; and He knows those who trust in Him.", verseTextYoruba: "Rere li Oluwa, ãbo li ọjọ ipọnju; on si mọ̀ awọn ti o gbẹkẹ̀le e." },
  { year: 2011, verseRef: "Psalm 62:1", verseText: "Truly my soul silently waits for God; from Him comes my salvation.", verseTextYoruba: "ỌLỌRUN nikan li ọkàn mi duro jẹ dè; lati ọdọ rẹ̀ wá ni igbala mi." },
  { year: 2010, verseRef: "Joshua 24:24", verseText: "And the people said to Joshua, \"The LORD our God we will serve, and His voice we will obey!\"", verseTextYoruba: "Awọn enia na si wi fun Joṣua pe, OLUWA Ọlọrun wa li awa o ma sìn, ohùn rẹ̀ li awa o si ma gbọ́." },
  { year: 2009, verseRef: "Genesis 28:15", verseText: "Behold, I am with you and will keep you wherever you go, and will bring you back to this land; for I will not leave you until I have done what I have spoken to you.", verseTextYoruba: "Si kiyesi i, emi wà pẹlu rẹ, emi o sì pa ọ mọ́ ni ibi gbogbo ti iwọ nlọ, emi o si tun mu ọ bọ̀wá si ilẹ yi; nitori emi ki yio kọ̀ ọ silẹ, titi emi o fi ṣe eyiti mo wi fun ọ tan." },
  { year: 2008, verseRef: "Psalm 121:1", verseText: "I will lift up my eyes to the hills — from whence comes my help?", verseTextYoruba: "EMI o gbé oju mi si ori oke wọnnì, nibo ni iranlọwọ mi yio ti nwa?" },
  { year: 2007, verseRef: "Hebrews 12:14-15", verseText: "Pursue peace with all people, and holiness, without which no one will see the Lord.", verseTextYoruba: "Ẹ mã lepa alafia pẹlu enia gbogbo, ati ìwa mimọ́, li aisi eyini kò si ẹniti yio ri Oluwa: Ẹ mã kiyesara ki ẹnikẹni ki o máṣe kùna ore-ọfẹ Ọlọrun; ki gbòngbo ikorò kan ki o má ba hù soke ki o si yọ nyin lẹnu, ọ̀pọlọpọ a si ti ipa rẹ̀ di aimọ́." },
  { year: 2006, verseRef: "2 Corinthians 6:17", verseText: "Therefore, come out from among them, and be separate, says the Lord. Do not touch what is unclean, and I will receive you.", verseTextYoruba: "Nitorina ẹ jade kuro larin wọn, ki ẹ si yà ara nyin si ọ̀tọ, li Oluwa wi, ki ẹ máṣe fi ọwọ́ kàn ohun aimọ́; emi o si gbà nyin." },
  { year: 2005, verseRef: "John 13:35", verseText: "By this all will know that you are My disciples, if you have love for one another.", verseTextYoruba: "Nipa eyi ni gbogbo enia yio fi mọ̀ pe, ọmọ-ẹhin mi li ẹnyin iṣe, nigbati ẹnyin ba ni ifẹ si ọmọnikeji nyin." },
  { year: 2004, verseRef: "Proverbs 3:26", verseText: "For the LORD will be your confidence, and will keep your foot from being caught.", verseTextYoruba: "Nitori Oluwa ni yio ṣe igbẹkẹle rẹ, yio si pa ẹsẹ rẹ mọ́ kuro ninu atimu." },
  { year: 2003, verseRef: "Deuteronomy 31:8", verseText: "And the LORD, He is the One who goes before you. He will be with you, He will not leave you nor forsake you; do not fear nor be dismayed.", verseTextYoruba: "Ati OLUWA on li o nlọ ṣaju rẹ; on ni yio pẹlu rẹ, on ki yio fi ọ silẹ, bẹ̃ni ki yio kọ̀ ọ: máṣe bẹ̀ru, bẹ̃ni ki àiya ki o máṣe fò ọ." },
  { year: 2002, verseRef: "Psalm 18:2", verseText: "The LORD is my rock and my fortress and my deliverer; my God, my strength, in whom I will trust; my shield and the horn of my salvation, my stronghold.", verseTextYoruba: "Oluwa li apáta mi, ati ilu-olodi mi, ati olugbala mi: Ọlọrun mi, agbara mi, emi o gbẹkẹle e; asà mi, ati iwo igbala mi, ati ile-iṣọ giga mi." },
  { year: 2001, verseRef: "John 8:29", verseText: "And He who sent Me is with Me. The Father has not left Me alone, for I always do those things that please Him.", verseTextYoruba: "Ẹniti o rán mi si mbẹ pẹlu mi: kò jọwọ emi nikan si; nitoriti emi nṣe ohun ti o wù u nigbagbogbo." },
  { year: 2000, verseRef: "Psalm 16:8", verseText: "I have set the LORD always before me; because He is at my right hand I shall not be moved.", verseTextYoruba: "Emi ti gbé Oluwa kà iwaju mi nigbagbogbo; nitori o wà li ọwọ ọtún mi, a kì yio ṣi mi ni ipò." },
  { year: 1999, verseRef: "Psalm 143:1", verseText: "Hear my prayer, O LORD, give ear to my supplications! In Your faithfulness answer me, and in Your righteousness.", verseTextYoruba: "OLUWA, gbọ́ adura mi, fi eti si ẹ̀bẹ mi; ninu otitọ rẹ dá mi lohùn ati ninu ododo rẹ." },
  { year: 1998, verseRef: "Psalm 80:19", verseText: "Restore us, O LORD God of hosts; cause Your face to shine, and we shall be saved!", verseTextYoruba: "Tún wa yipada, Oluwa Ọlọrun awọn ọmọ-ogun, mu oju rẹ tàn imọlẹ; a o si gbà wa là." },
  { year: 1997, verseRef: "Isaiah 40:2", verseText: "Speak ye comfortably to Jerusalem, and cry unto her, that her warfare is accomplished, that her iniquity is pardoned: for she hath received of the LORD's hand double for all her sins.", verseTextYoruba: "Ẹ sọ ọ̀rọ ìtunu fun Jerusalemu, ki ẹ si ké si i pe, ogun jijà rẹ tán, pe, a dari aiṣedẽde rẹ jì: nitoripe o ti gbà nigba meji lati ọwọ́ Oluwa wá fun ẹ̀ṣẹ rẹ̀ gbogbo." },
  { year: 1996, verseRef: "Isaiah 60:20", verseText: "Thy sun shall no more go down; neither shall thy moon withdraw itself: for the LORD shall be thine everlasting light, and the days of thy mourning shall be ended.", verseTextYoruba: "Õrùn rẹ ki yio wọ̀ mọ; bẹ̃ni oṣupa rẹ kì yio wọ̃kùn: nitori Oluwa yio jẹ imọlẹ ainipẹkun fun ọ, ọjọ ãwẹ̀ rẹ wọnni yio si de opin." },
  { year: 1995, verseRef: "Lamentations 5:21", verseText: "Turn thou us unto thee, O LORD, and we shall be turned; renew our days as of old.", verseTextYoruba: "Oluwa, yi wa pada sọdọ rẹ, awa o si yipada; sọ ọjọ wa di ọtun gẹgẹ bi ti igbãni." },
  { year: 1994, verseRef: "Psalm 118:25", verseText: "Save now, I beseech thee, O LORD: O LORD, I beseech thee, send now prosperity.", verseTextYoruba: "Ṣe igbala nisisiyi, emi mbẹ ọ, Oluwa: Oluwa emi bẹ ọ, rán alafia." },
  { year: 1993, verseRef: "Nahum 1:7", verseText: "The LORD is good, a stronghold in the day of trouble; and he knoweth them that trust in him.", verseTextYoruba: "Rere li Oluwa, ãbo li ọjọ ipọnju; on si mọ̀ awọn ti o gbẹkẹ̀le e." },
  { year: 1992, verseRef: "Psalm 119:126", verseText: "It is time for thee, LORD, to work: for they have made void thy law.", verseTextYoruba: "Oluwa, o to akokò fun ọ lati ṣiṣẹ: nitori ti nwọn ti sọ ofin rẹ di ofo." },
  { year: 1991, verseRef: "Psalm 132:8", verseText: "Arise, O LORD, into thy rest; thou, and the ark of thy strength.", verseTextYoruba: "Oluwa, dide si ibi isimi rẹ; iwọ, ati apoti agbara rẹ." },
  { year: 1990, verseRef: "Psalm 118:17", verseText: "I shall not die, but live, and declare the works of the LORD.", verseTextYoruba: "Emi kì yio kú, bikoṣe yiyè, ki emi ki o si ma rohin iṣẹ Oluwa." },
  { year: 1989, verseRef: "Psalm 68:1", verseText: "Let God arise, let his enemies be scattered: let them also that hate him flee before him.", verseTextYoruba: "KI Ọlọrun ki o dide, ki a si tú awọn ọta rẹ̀ ka: ki awọn ti o korira rẹ̀ pẹlu, ki nwọn ki o salọ kuro niwaju rẹ̀." },
];
