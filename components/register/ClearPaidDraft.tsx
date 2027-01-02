"use client";

import { useEffect } from "react";
import { clearPaidDraft } from "@/lib/registrationDraft";

/** On the confirmation page of a paid adult registration: the answers kept for
 *  a cancelled card payment are no longer needed. */
export function ClearPaidDraft({ year, session }: { year: number; session: string }) {
  useEffect(() => clearPaidDraft(year, session), [year, session]);
  return null;
}
