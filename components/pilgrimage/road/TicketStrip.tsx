// Usage: <TicketStrip edition={getEdition(2027)!} /> inside <PilgrimShell>.
// A paper ticket stub with the edition's dates, price, the Zelle deposit line
// (tap-to-copy) and Register on the stub, plus the contact phone numbers.
// registrationOpen false swaps Register and the Zelle lines for a closed note.
// Sits on --road-paper; on another ground set --road-ticket-ground to match.

import Link from "next/link";
import { editionPath, formatUsd, type PilgrimageEdition } from "@/lib/pilgrimages";
import { TicketCopy } from "./TicketCopy";
import "./ticket.css";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// "May 24" or "June 1, 2027" from "2027-06-01". Parsed by hand: no Date, no
// time zone, so the server and the browser print the same thing.
function formatDay(iso: string, withYear: boolean): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}${withYear ? `, ${y}` : ""}`;
}

export function TicketStrip({ edition }: { edition: PilgrimageEdition }) {
  const { year, dates, price, deposit, zelle, contacts, registrationOpen } = edition;
  const sameYear = dates ? dates.start.slice(0, 4) === dates.end.slice(0, 4) : false;

  return (
    <section className="road-ticket" aria-label={`Pilgrimage ${year}: dates, price and registration`}>
      <div className="road-ticket__body">
        <div className="road-ticket__main">
          {dates ? (
            <p className="road-ticket__dates road-nums">
              <time dateTime={dates.start}>{formatDay(dates.start, !sameYear)}</time>
              {" – "}
              <time dateTime={dates.end}>{formatDay(dates.end, true)}</time>
            </p>
          ) : (
            <p className="road-ticket__dates road-nums">{year}</p>
          )}

          {price !== undefined && (
            <p className="road-ticket__price">
              <span className="road-ticket__amount road-nums">{formatUsd(price)}</span> per person
            </p>
          )}

          {registrationOpen && deposit !== undefined && (
            <p className="road-ticket__deposit">
              <span className="road-nums">{formatUsd(deposit)}</span> deposit by Zelle holds your seat
            </p>
          )}

          {registrationOpen && zelle && <TicketCopy value={zelle} />}
        </div>

        <div className="road-ticket__perf" aria-hidden="true" />

        <div className="road-ticket__stub">
          {registrationOpen ? (
            <Link href={editionPath(year, "register")} className="road-button road-ticket__register">
              Register
            </Link>
          ) : (
            <p className="road-ticket__closed">Registration for this pilgrimage has closed</p>
          )}

          {contacts && contacts.length > 0 && (
            <div className="road-ticket__contacts">
              <p className="road-ticket__ask">Questions? Call</p>
              <ul className="road-ticket__people">
                {contacts.map((c) => (
                  <li key={c.phone}>
                    <a href={`tel:${c.phone}`} className="road-ticket__tel">
                      <span className="road-ticket__name">{c.name}</span>
                      <span className="road-ticket__number road-nums">{c.display}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
