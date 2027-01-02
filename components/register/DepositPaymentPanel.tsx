"use client";

import { Landmark, Mail } from "lucide-react";
import { bankDeposit, depositReceiptMailto } from "@/lib/registrationInfo";
import { CopiedAnnouncer, CopyButton, useCopied } from "@/components/register/CopyButton";
import { PANEL_CODE, PANEL_NOTE, PANEL_VALUE, PanelStep, PaymentPanel } from "@/components/register/ZellePaymentPanel";

// What to do after a bank deposit registration (payment "awaiting_deposit" on
// the confirmation page). The receipt step matters: see bankDeposit.

export function DepositPaymentPanel({ amountDueCents, depositRef }: { amountDueCents: number; depositRef: string }) {
  const { copied, copy } = useCopied();

  return (
    <PaymentPanel amountDueCents={amountDueCents} Icon={Landmark} tint="#0F766E">
      <CopiedAnnouncer copied={copied} />
      <PanelStep title={`1. Deposit it at a ${bankDeposit.bank} branch`}>
        <p style={PANEL_VALUE}>Account name: {bankDeposit.accountName}</p>
        <p style={{ ...PANEL_VALUE, marginTop: 2 }}>Account number: {bankDeposit.accountNumber}</p>
        <CopyButton dark label="Copy account number" isCopied={copied === "check"} onCopy={() => copy("check", bankDeposit.accountNumber)} />
      </PanelStep>
      <PanelStep title="2. Write this on the deposit slip or check">
        <p style={PANEL_CODE}>{depositRef}</p>
        <CopyButton dark label="Copy reference" isCopied={copied === "ref"} onCopy={() => copy("ref", depositRef)} />
      </PanelStep>
      <PanelStep title="3. Email us a photo of the receipt">
        <p style={{ ...PANEL_NOTE, margin: "0 0 12px" }}>
          Send it to <strong style={{ color: "#fff" }}>{bankDeposit.receiptEmail}</strong> with your reference, the name you registered, and the date, amount and branch of the deposit. We can&apos;t confirm your payment without it.
        </p>
        <a
          href={depositReceiptMailto(depositRef, amountDueCents)}
          className="press"
          style={{
            display: "inline-flex", alignItems: "center", gap: 8, minHeight: 48, padding: "12px 20px", borderRadius: 999,
            background: "#fff", color: "var(--ink)", fontWeight: 700, fontSize: 15, textDecoration: "none",
          }}
        >
          <Mail size={18} strokeWidth={2.2} aria-hidden /> Email my receipt
        </a>
      </PanelStep>
    </PaymentPanel>
  );
}
