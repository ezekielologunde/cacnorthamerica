"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  remove(widgetId: string): void;
  reset(widget?: string | HTMLElement): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export const TURNSTILE_ENABLED = !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** loading: no token yet (the visitor may have a box to tick). ready: the form
 *  carries a token. failed: the script or the check didn't work. expired: the
 *  token or the challenge timed out, and Cloudflare is running it again. */
export type TurnstileStatus = "loading" | "ready" | "failed" | "expired";

/** A script that is blocked can hang without an error: call it failed after this. */
const LOAD_TIMEOUT_MS = 15_000;

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      if (window.turnstile) return resolve(window.turnstile);
      loading = null;
      reject(new Error("turnstile missing"));
    };
    script.onerror = () => {
      loading = null;
      reject(new Error("turnstile failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Ask for a fresh token after a submission fails (each token works once).
 *  Resets only the widget inside `form`: a page can hold several, such as a
 *  page form plus the footer newsletter. */
export function resetTurnstile(form: HTMLFormElement | null): void {
  const box = form?.querySelector<HTMLElement>("[data-turnstile]");
  if (box) window.turnstile?.reset(box);
}

/** Cloudflare Turnstile for a form. Renders nothing unless
 *  NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. Cloudflare's script adds and refreshes
 *  a hidden `cf-turnstile-response` input inside the widget, so
 *  FormData(form) carries the token. Shown as Cloudflare's visible "Success"
 *  box so visitors can see the check ran ("interaction-only" hid it entirely).
 *
 *  onStatus (optional, a stable function such as a state setter) follows the
 *  check. To offer a retry after "failed", give the field a new `key`: it
 *  mounts again and asks for the script and the widget afresh. */
export function TurnstileField({ onStatus }: { onStatus?: (status: TurnstileStatus) => void }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    let widgetId: string | undefined;
    const report = (status: TurnstileStatus) => {
      if (!cancelled) onStatus?.(status);
    };
    report("loading");
    const slow = onStatus && setTimeout(() => {
      loading = null; // so a retry adds a new script tag
      report("failed");
    }, LOAD_TIMEOUT_MS);
    loadTurnstile()
      .then((api) => {
        clearTimeout(slow);
        if (cancelled || !box.current) return;
        report("loading"); // it may have arrived after the timeout
        widgetId = api.render(box.current, {
          sitekey: siteKey,
          appearance: "always",
          ...(onStatus && {
            callback: () => report("ready"),
            "error-callback": () => report("failed"),
            "unsupported-callback": () => report("failed"),
            "expired-callback": () => report("expired"),
            "timeout-callback": () => report("expired"),
          }),
        });
      })
      .catch((e) => {
        clearTimeout(slow);
        console.error("[turnstile]", e);
        report("failed");
      });
    return () => {
      cancelled = true;
      clearTimeout(slow);
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [siteKey, onStatus]);

  if (!siteKey) return null;
  return <div ref={box} data-turnstile="" style={{ marginBottom: 14, minHeight: 65 }} />;
}
