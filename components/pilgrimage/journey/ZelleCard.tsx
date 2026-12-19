// ZelleCard: the one place a traveller looks to pay the pilgrimage deposit.
// Big address with tap-to-copy, the amount, and what to put in the memo.
// Used on the register page and the edition page so the details read the same
// everywhere.

import { ZelleCopy } from "./BookingBand";

export function ZelleCard({ address, deposit }: { address: string; deposit: string }) {
  return (
    <section className="pj-zcard" aria-labelledby="pj-zcard-title">
      <h3 id="pj-zcard-title" className="pj-zcard__title">Pay your deposit by Zelle</h3>
      <div className="pj-zcard__grid">
        <div className="pj-zcard__cell pj-zcard__cell--addr">
          <p className="pj-zcard__k">1. Send it to this Zelle email</p>
          <ZelleCopy value={address} label="Zelle email" />
        </div>
        <div className="pj-zcard__row2">
          <div className="pj-zcard__cell">
            <p className="pj-zcard__k">2. Amount</p>
            <p className="pj-zcard__amt pj-nums">{deposit} <small>per person</small></p>
          </div>
          <div className="pj-zcard__cell">
            <p className="pj-zcard__k">3. In the memo, write</p>
            <p className="pj-zcard__memo">Your reference code. You get it (it starts with <strong>PIL-</strong>) when you submit the registration form.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
