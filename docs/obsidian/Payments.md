---
project: cacnorthamerica
type: payments
status: active
last_updated: 2026-11-28
tags: [project/cacnorthamerica]
---

# Payments

Related: [[Backend]] · [[Database]] · [[Security]] · [[Decisions]]

Stripe (`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`,
`STRIPE_WEBHOOK_SECRET`) plus Zelle. **Stripe live-mode settings, account,
payout and webhook endpoint configuration are dashboard-only: Unverified.**

## Fees (`lib/processingFee.ts`)

- Card: payer covers Stripe's 2.9% + 30c; `total = ceil((subtotal + 30) /
  (1 - 0.029))`, fee shown as its own "Processing fee" line (PR #71).
- Bank (ACH) gifts (PR #95): 0.8% capped at $5, plus $1.50 instant
  verification, grossed up and capped; ACH gifts limited to $10,000.
- Free registrations have no fee. Zelle has no fee.
- Registration gift (`lib/registrationGift.ts`): an optional $1 to $5,000 gift on a
  card registration is its own Stripe line item ("Gift to the CACNA Convention")
  and is not grossed up. The fee above is sized on the registration only, so the
  church absorbs Stripe's percentage on the gift. Not offered on Zelle or free
  registrations. See [[Decisions]].

## Flows

| Flow | Route | Status |
|---|---|---|
| Convention registration, card | `api/register` -> Stripe Checkout | Implemented |
| Convention registration gift, card | `api/register` (`donationCents`) | Implemented; webhook logs a separate `Giving` row and sends the giving receipt (the registration row excludes it) |
| Convention registration, Zelle (default) | `api/register` (`confirmByZelle`) | Implemented; staff mark paid on `/admin/check-in` (PR #84) |
| Store | `api/store/checkout` | Implemented |
| Giving, one-time card/ACH | `api/giving/checkout` | Implemented |
| Giving, Zelle pledge | `api/giving/zelle` | Implemented; pledge recorded before email (PR #97) |
| Giving, recurring | `api/giving/checkout` + webhook + `api/giving/cancel/*` | **Partial: off** unless `GIVING_RECURRING_ENABLED === "true"` |

Checkout UI: Stripe-hosted by default; embedded when
`NEXT_PUBLIC_STRIPE_EMBEDDED` is set (PRs #103, #105, #106).

## Recurring gifts (PRs #129-#133)

- #129 fees and validation; #130 invoice recording (`giving_invoices`, 0018);
  #131 failed charges, ended gifts, disputes; #132 self-service cancel; #133
  checkout, behind the flag.
- Monthly or every 2 weeks; tithe and projects only (`lib/givingRecurring.ts`).
- Webhook events: `invoice.paid`, `invoice.payment_failed`,
  `customer.subscription.deleted`, `charge.dispute.created`.
- **Unverified / placeholder:** end-to-end Stripe test-mode run of the
  recurring flow; whether 0018 is applied; whether the flag is set anywhere.
  The flag's purpose per the code comment is to allow test-mode testing
  "before any donor sees it".

## Zelle

Recipient address lives in `paymentOptions` (`lib/registrationInfo.ts`);
memo reference `ZEL-` + 8 characters (`lib/zelleReference.ts`). Receipt is
confirmed manually by staff -- there is no automated Zelle reconciliation.
Full flow in [[Architecture]] "Paying by Zelle".

## Holy Land Pilgrimage 2027 (manual Zelle, no Stripe)

Separate from convention registration and never processed through Stripe.
Price $3,859 per person; $500 deposit due now to reserve a seat (no
second-payment schedule is published). The page `/pilgrimage`
also shows a bank wire/transfer option (hard-coded in the page, not in
`lib/registrationInfo.ts`). Dates and price history are in [[Changelog]].

### Registration flow (`/pilgrimage/register`)

1. The registrant fills in `PilgrimageRegisterForm`. `/api/pilgrimage/register`
   validates it (`lib/pilgrimageRegistration.ts`) and issues a reference
   `PIL-XXXXXX` (6 Crockford base-32 characters, `REFERENCE_RE`), shown on screen
   with the Zelle address (cacnapilgrimage@gmail.com) and the group total
   (deposit x travelers, `groupDeposit` in `lib/pilgrimages.ts`; the
   confirmation email shows the same). One form covers up to 6 travelers.
2. The registrant sends $500 per person by Zelle with the reference in the memo.
   The site takes no payment and never sees the Zelle.
3. The team matches each Zelle to its registration **by the reference code** in
   the Google Sheet (`Holy Land Pilgrimage Registration` tab; every row starts
   with the group total as `Payment`, for example
   `Awaiting $1,500 Zelle deposit ($500 x 3)`) and confirms the place by hand.
   There is no automated reconciliation. For a bank transfer, the registrant
   sends the payment confirmation to the leaders with the PIL- reference.

The team notice email goes to cacnapilgrimage@gmail.com (mailto fallback when
Resend is not configured or fails). Migration
`0029_pilgrimage_registrations.sql` is **not applied**: until it is, the
Supabase save fails (logged) and the registrant confirmation email is not sent,
because its once-per-address-per-day check reads that table. The team email and
Sheet row do not depend on it. Passport numbers and dates of birth are never
collected online.

## Logging

Successful payments are logged to Google Sheets via `lib/sheetsWebhook.ts`;
paid registrations also write `checkin_people`. See [[Backend]].
