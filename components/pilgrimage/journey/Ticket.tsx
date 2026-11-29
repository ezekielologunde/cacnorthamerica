// The trip as one big boarding pass, just under the pilgrimage hero: the
// route (JFK to Israel), the dates and day count, the price and deposit, and
// a stub with the Zelle address and the Register pill. Only facts from
// lib/pilgrimages.ts: no flight numbers, times, gates or seats, because the
// travel agent has not set them. Styles in colour.css (.pjt).

import Link from "next/link";
import { Plane } from "lucide-react";
import { ZelleCopy } from "./BookingBand";

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

export interface TicketProps {
  year: number;
  /** e.g. "May 24 – June 1, 2027". */
  dates: string;
  start: string;
  end: string;
  /** e.g. "New York (JFK)". */
  departure: string;
  destination: string;
  price: string;
  deposit: string;
  zelle: string;
  /** Register page, or null when registration is closed. */
  registerHref: string | null;
}

export function Ticket({ year, dates, start, end, departure, destination, price, deposit, zelle, registerHref }: TicketProps) {
  const days = Math.round((at(end).getTime() - at(start).getTime()) / 86_400_000) + 1;
  const code = departure.match(/\((\w+)\)/)?.[1] ?? departure;
  const city = departure.replace(/\s*\(.*\)\s*/, "").trim();
  const [first, ...rest] = dates.split(/\s*[–-]\s*/);

  return (
    <article className="pjt" aria-labelledby="pjt-title">
      <div className="pjt__main">
        <p className="pjt__kicker">Boarding pass</p>
        <h2 id="pjt-title" className="pjt__title">Holy Land Pilgrimage {year}</h2>

        <p className="pjt__route">
          <span className="pjt__city">
            <span className="pjt__label">From</span>
            <strong>{code}</strong>
            <span>{city}</span>
          </span>
          <span className="pjt__path" aria-hidden>
            <Plane size={24} strokeWidth={2.4} />
          </span>
          <span className="pjt__city pjt__city--to">
            <span className="pjt__label">To</span>
            <strong>{destination}</strong>
            <span>{destination} only</span>
          </span>
        </p>

        <dl className="pjt__facts">
          <div className="pjt__fact pjt__fact--wide">
            <dt>Dates</dt>
            <dd className="pjt__dates">
              <time dateTime={start}>{first}</time> – <time dateTime={end}>{rest.join(" – ")}</time>
            </dd>
          </div>
          <div className="pjt__fact">
            <dt>Length</dt>
            <dd className="pj-nums">{days} days</dd>
          </div>
          <div className="pjt__fact">
            <dt>Per person</dt>
            <dd className="pj-nums">{price}</dd>
          </div>
        </dl>
      </div>

      <div className="pjt__tear" aria-hidden>
        <span className="pjt__notch pjt__notch--a" />
        <span className="pjt__notch pjt__notch--b" />
      </div>

      <div className="pjt__stub">
        <p className="pjt__deposit">
          <strong className="pj-nums">{deposit}</strong> deposit holds your seat
          {registerHref ? <span>Due now, by Zelle</span> : null}
        </p>
        <ZelleCopy value={zelle} />
        {registerHref ? (
          <Link href={registerHref} className="pj-btn pj-btn--gold btn-sheen press pjt__cta">Register</Link>
        ) : (
          <p className="pjt__closed">Registration for {year} has closed.</p>
        )}
        <p className="pjt__fine">Flights, hotels and times are still being set by our travel agent.</p>
      </div>
    </article>
  );
}
