"use client";

import type { ReactNode } from "react";
import { Send, type LucideIcon } from "lucide-react";
import { paymentOptions } from "@/lib/registrationInfo";
import { CopiedAnnouncer, CopyButton, useCopied } from "@/components/register/CopyButton";

// What to send after a Zelle registration (payment "awaiting_zelle" on the
// confirmation page): the amount due (the subtotal; Zelle carries no
// processing fee), the recipient from paymentOptions (never a second copy of
// the address) and the memo reference, each with a one-tap copy.

const zelle = paymentOptions.find((o) => o.kind === "zelle");

const LINE = "1px solid rgba(245,246,250,.14)";
const LABEL = { fontSize: 11.5, fontWeight: 700, letterSpacing: "1.2px", textTransform: "uppercase", color: "var(--gold)", margin: "0 0 4px" } as const;
export const PANEL_NOTE = { margin: "4px 0 0", fontSize: 13.5, lineHeight: 1.55, color: "rgba(245,246,250,.7)" } as const;
export const PANEL_VALUE = { margin: 0, fontSize: 15, fontWeight: 700, color: "#fff", overflowWrap: "anywhere" } as const;
export const PANEL_CODE = { ...PANEL_VALUE, fontFamily: "Consolas, Menlo, 'Courier New', monospace", fontSize: 24, letterSpacing: "2px" } as const;

/** The card both panels share: the amount due, then numbered steps. */
export function PaymentPanel({ amountDueCents, Icon, tint, children }: { amountDueCents: number; Icon: LucideIcon; tint: string; children: ReactNode }) {
  return (
    <div style={{ background: "rgba(245,246,250,.06)", border: LINE, borderRadius: 18, padding: "20px clamp(16px, 5vw, 22px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span
          aria-hidden
          style={{
            width: 42, height: 42, borderRadius: 12, flexShrink: 0, background: `color-mix(in srgb, ${tint} 28%, transparent)`,
            color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <Icon size={21} strokeWidth={2.2} />
        </span>
        <div style={{ minWidth: 0 }}>
          <p style={{ ...LABEL, margin: 0 }}>Amount due</p>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 26, color: "#fff", margin: 0 }}>
            {`$${(amountDueCents / 100).toFixed(2)}`}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

export function PanelStep({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ borderTop: LINE, paddingTop: 14, marginTop: 16 }}>
      <p style={LABEL}>{title}</p>
      {children}
    </div>
  );
}

/** `recipient` overrides the registration address, for a gift to a campaign
 *  that has its own Zelle (lib/giving.ts). */
export function ZellePaymentPanel({ amountDueCents, zelleRef, recipient }: { amountDueCents: number; zelleRef: string; recipient?: string }) {
  const { copied, copy } = useCopied();
  const sendTo = recipient ?? zelle?.copyValue ?? zelle?.detail;
  if (!sendTo) return null;

  return (
    <PaymentPanel amountDueCents={amountDueCents} Icon={Send} tint="#6D1ED4">
      <CopiedAnnouncer copied={copied} />
      <PanelStep title="1. Send it by Zelle to">
        <p style={PANEL_VALUE}>{sendTo}</p>
        <CopyButton dark label={recipient ? "Copy address" : zelle?.copyLabel ?? "Copy"} isCopied={copied === "zelle"} onCopy={() => copy("zelle", recipient ?? zelle?.copyValue ?? sendTo)} />
      </PanelStep>
      <PanelStep title="2. Put this in the Zelle memo">
        <p style={PANEL_CODE}>{zelleRef}</p>
        <p style={PANEL_NOTE}>We match payments to the reference, so add it exactly as shown.</p>
        <CopyButton dark label="Copy reference" isCopied={copied === "ref"} onCopy={() => copy("ref", zelleRef)} />
      </PanelStep>
    </PaymentPanel>
  );
}
