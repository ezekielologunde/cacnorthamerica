import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, Download, MapPin, Phone } from "lucide-react";
import { MobileStickyCta } from "@/components/events/MobileStickyCta";
import { googleCalUrl, icsDataUri } from "@/lib/events";
import {
  CONVENTION_VENUE, dateRangeLabel, sessionsFor,
  type ConventionChurchEvent, type ConventionYear, type PricingTier, type RegistrantCategory,
} from "@/lib/conventions";
import { CampHero } from "./CampHero";
import "./convention-2027.css";

const money = (cents: number) => (cents === 0 ? "Free" : `$${cents / 100}`);
const day = (iso: string, month: "long" | "short" = "long") =>
  new Intl.DateTimeFormat("en-US", { month, day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

const PHOTOS = [
  { src: "/photos/archive/2018/convention-2018-05.jpg", alt: "Ministers at the front leading a full hall in worship", year: 2018, w: 1400, h: 1050 },
  { src: "/images/convention-2025-05.jpg", alt: "Women of CACNA worshipping together", year: 2025, w: 1600, h: 1200 },
  { src: "/photos/archive/2018/convention-2018-02.jpg", alt: "The congregation worshipping with raised hands", year: 2018, w: 1400, h: 1050 },
  { src: "/images/convention-2025-04.jpg", alt: "Pastors gathered at the pulpit in front of a full hall", year: 2025, w: 1600, h: 1200 },
];

export function Convention2027({ cy, ev, isPast, nowTiers }: {
  cy: ConventionYear; ev: ConventionChurchEvent; isPast: boolean; nowTiers: PricingTier[];
}) {
  const sessions = sessionsFor(cy);
  const open = !!cy.registrationUrl && !isPast;
  const now = (c: RegistrantCategory) => nowTiers.find((t) => t.category === c);
  const adult = now("adult"), young = now("young_adult");
  const windows = (cy.pricingTiers ?? []).filter((t) => t.category === "adult");
  const priceIn = (c: RegistrantCategory, w: PricingTier) => cy.pricingTiers?.find((t) => t.category === c && t.startsOn === w.startsOn)?.priceCents ?? 0;
  const onSite = !!adult && adult.startsOn === windows[windows.length - 1]?.startsOn;
  const nextAdult = adult ? windows[windows.indexOf(adult) + 1] : undefined;
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONVENTION_VENUE)}`;

  const register = open && (
    <Link href={cy.registrationUrl!} className="cv-btn press">Register for 2027</Link>
  );
  const priceLine = open && adult && (
    onSite
      ? `Adults ${money(adult.priceCents)} at the convention ground. Ages 1–19 free.`
      : `Adults ${money(adult.priceCents)} through ${day(adult.endsOn)}. Ages 1–19 free.`
  );

  return (
    <div className="cv">
      <CampHero>
        <h1>Lessons from Israel’s History</h1>
        <p className="cv-when">{dateRangeLabel(cy)}</p>
        <p className="cv-what">The CACNA Annual Convention, at CAC Village in Blue Ridge Summit, Pennsylvania.</p>
        {open && <div className="cv-act">{register}{priceLine && <span>{priceLine}</span>}</div>}
        {isPast && <p className="cv-what">This convention has ended.</p>}
      </CampHero>

      {cy.scripture?.text && (
        <section className="cv-verse">
          <blockquote>
            <p>{cy.scripture.text}</p>
            <cite>{cy.scripture.reference}</cite>
          </blockquote>
        </section>
      )}

      <section className="cv-week" aria-labelledby="cv-week">
        <h2 id="cv-week">Six days together</h2>
        <ol>
          {sessions.map((s) => {
            const [name, date] = s.day.split(" · ");
            return (
              <li key={s.day}>
                <p className="cv-date"><b>{date.split(" ")[1]}</b> {name}<span className="cv-sr">, July</span></p>
                <div><h3>{s.label}</h3><p>{s.desc}</p></div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="cv-nights">
        <h2>Every night, a combined revival for all.</h2>
        <div className="cv-photos">
          {PHOTOS.map((p) => (
            <figure key={p.src}>
              <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 760px) 100vw, 60vw" />
              <figcaption>Convention {p.year}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {windows.length > 0 && (
        <section className="cv-fees" aria-labelledby="cv-fees">
          <div className="cv-fees-now">
            <h2 id="cv-fees">{!open ? "Registration fees" : onSite ? "Register at the ground" : nextAdult ? "Register early, pay less" : "Registration fees"}</h2>
            {open && adult && young && (
              <>
                <dl>
                  <div><dt>Adults, 30 and over</dt><dd>{money(adult.priceCents)}</dd></div>
                  <div><dt>Young adults, 20–29</dt><dd>{money(young.priceCents)}</dd></div>
                  <div><dt>Children and teens, 1–19</dt><dd>Free</dd></div>
                </dl>
                {nextAdult && <p>These prices last through {day(adult.endsOn)}.</p>}
                {register}
              </>
            )}
          </div>
          <table>
            <caption>All registration fees</caption>
            <thead><tr><th scope="col">When you register</th><th scope="col">Adults</th><th scope="col">Ages 20–29</th></tr></thead>
            <tbody>
              {windows.map((t, i) => {
                const current = open && t === adult;
                return (
                  <tr key={t.startsOn} data-now={current}>
                    <th scope="row">
                      {i === 0 ? `Through ${day(t.endsOn)}` : i === windows.length - 1 ? "At the convention ground" : `${day(t.startsOn)} – ${day(t.endsOn)}`}
                      {current && <em>Now</em>}
                    </th>
                    <td>{money(t.priceCents)}</td>
                    <td>{money(priceIn("young_adult", t))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      <section className="cv-plan" aria-labelledby="cv-plan">
        <h2 id="cv-plan">Plan your trip</h2>
        <div className="cv-plan-grid">
          <div>
            <h3>Where</h3>
            <p>CAC Village<br />14051 Stahley Road<br />Blue Ridge Summit, PA 17214</p>
            <a href={mapHref} target="_blank" rel="noopener noreferrer"><MapPin size={18} aria-hidden /> Open in Maps</a>
          </div>
          <div>
            <h3>Food and hotels</h3>
            <p>Food is free for everyone. Book your hotel early.</p>
            <Link href="/plan-your-visit">Plan your visit</Link>
          </div>
          <div>
            <h3>Questions</h3>
            {cy.officers?.map((o) => (
              <p key={o.phone}>{o.name}, {o.role}<br /><a href={`tel:+1${o.phone.replace(/\D/g, "")}`}><Phone size={18} aria-hidden /> {o.phone}</a></p>
            ))}
          </div>
          {!isPast && (
            <div>
              <h3>Save the dates</h3>
              <p>{dateRangeLabel(cy)}</p>
              <a href={googleCalUrl(ev)} target="_blank" rel="noopener noreferrer"><CalendarPlus size={18} aria-hidden /> Google Calendar</a>
              <a href={icsDataUri(ev)} download="cacna-2027.ics"><Download size={18} aria-hidden /> Apple or Outlook</a>
            </div>
          )}
        </div>
      </section>

      {cy.leaders && cy.flyers && (
        <section className="cv-people" aria-labelledby="cv-people">
          <h2 id="cv-people">Convention leadership</h2>
          <ul className="cv-leaders">
            {cy.leaders.map((l) => (
              <li key={l.name}>
                <Image src={l.photo} alt="" width={320} height={400} sizes="(max-width: 760px) 45vw, 18vw" />
                <h3>{l.name}</h3>
                <p>{l.title}</p>
              </li>
            ))}
          </ul>
          <div className="cv-flyers">
            <div>
              <h3>Share the flyers</h3>
              <p>Open a flyer full size to save it or send it to your church.</p>
            </div>
            {([["programme", "Programme and fees"], ["leaders", "Leadership"]] as const).map(([k, label]) => (
              <a key={k} href={cy.flyers![k]} target="_blank" rel="noopener noreferrer">
                <Image src={cy.flyers![k]} alt={cy.flyers!.alt[k]} width={1122} height={1402} sizes="260px" />
                <span>{label}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {open && (
        <section className="cv-last">
          <h2>Come and learn with us.</h2>
          <div className="cv-act">{register}{priceLine && <span>{priceLine}</span>}</div>
        </section>
      )}
      {open && <MobileStickyCta href={cy.registrationUrl!} label={adult ? `Register, adults ${money(adult.priceCents)}` : "Register for 2027"} external={false} />}
    </div>
  );
}
