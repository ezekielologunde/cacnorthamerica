"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";
import { TURNSTILE_ENABLED, TurnstileField, type TurnstileStatus } from "@/components/TurnstileField";
import { TURNSTILE_FIELD } from "@/lib/spam";
import { cardPageShown, clearDraft, markCardPage, markSending, mayHaveArrived } from "@/lib/registrationDraft";
import { EARLIER_CARD_PAGE, RegisterSubmitError, repeatMessage, robotMessage, sendRegistration } from "@/lib/registrationSubmit";

// Sending a registration, shared by RegisterForm and YouthRegisterForm: the
// robot check, the "Submitting" state, the next page and what to say when it
// fails. Styles: .reg-* in app/globals.css.

const ROBOT_ID = "reg-robot";
const focusRobot = () => document.getElementById(ROBOT_ID)?.focus();

export type FormProblem = { message: string; contact?: boolean };

/** draftYear: the year whose draft (lib/registrationDraft.ts) belongs to this
 *  form. Without it nothing is written to browser storage. */
export function useRegistrationSend(draftYear?: number) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  /** A Zelle or free registration went through and its page is opening. */
  const [registered, setRegistered] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [cardOpened, setCardOpened] = useState(false);
  /** Back from the card payment page, which may have been paid. */
  const [cardReturned, setCardReturned] = useState(false);
  const [problem, setProblem] = useState<FormProblem | null>(null);
  /** People the server says are already registered with this email. */
  const [repeats, setRepeats] = useState<string[]>([]);
  const [robot, setRobot] = useState<TurnstileStatus>("loading");
  const [robotTry, setRobotTry] = useState(0);
  const [robotAsked, setRobotAsked] = useState(false);

  /** A token works once: a new field asks for a new one. */
  const freshRobot = useCallback(() => {
    setRobot("loading");
    setRobotAsked(false);
    setRobotTry((n) => n + 1);
  }, []);

  // The Back button can bring this page back exactly as it was left, button
  // still on "Submitting". Once registered, start again with an empty form.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      if (registered) return window.location.reload();
      setLoading(false);
      freshRobot();
      if (cardOpened) setCardReturned(true);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [registered, cardOpened, freshRobot]);

  async function send(form: HTMLFormElement, card: boolean, request: (turnstileToken: string, signal: AbortSignal) => Promise<Response>) {
    setProblem(null);
    const value = new FormData(form).get(TURNSTILE_FIELD);
    const turnstileToken = typeof value === "string" ? value : "";
    if (TURNSTILE_ENABLED && !turnstileToken) {
      setRobotAsked(true);
      focusRobot();
      return;
    }
    setRobotAsked(false);
    setRepeats([]);
    setLoading(true);

    const earlierUnknown = draftYear !== undefined && mayHaveArrived(draftYear);
    if (draftYear !== undefined && !card) markSending(draftYear, true);
    let reply;
    try {
      reply = await sendRegistration((signal) => request(turnstileToken, signal), {
        card,
        cardPageShown: cardOpened || (draftYear !== undefined && cardPageShown(draftYear)),
      });
    } catch (e) {
      const error = e as RegisterSubmitError;
      // A definite "no" settles this try, not an earlier one that got no answer.
      if (draftYear !== undefined && !card && !error.outcomeUnknown) markSending(draftYear, earlierUnknown);
      freshRobot();
      if (error.kind === "repeat") setRepeats(error.names);
      else setProblem({ message: error.message, contact: error.contact });
      setLoading(false);
      return;
    }

    if (card) {
      // Not finished until it is paid, so the draft stays.
      setCardOpened(true);
      if (draftYear !== undefined) markCardPage(draftYear, reply.sessionId ?? "");
    } else {
      setRegistered(true);
      if (draftYear !== undefined) clearDraft(draftYear);
    }
    if ("clientSecret" in reply) {
      setClientSecret(reply.clientSecret);
      setLoading(false);
    } else if (reply.checkoutUrl.startsWith("http")) {
      window.location.href = reply.checkoutUrl;
    } else {
      router.push(reply.checkoutUrl);
    }
  }

  function retryRobot() {
    setRobot("loading");
    setRobotTry((n) => n + 1);
    focusRobot(); // the button that was pressed goes away
  }

  return {
    loading, registered, clientSecret, problem, setProblem, send,
    closeCheckout: () => {
      setClientSecret(null);
      setCardReturned(true);
    },
    cardReturned, setCardReturned,
    repeats,
    /** The answers changed, so the question no longer fits them. */
    forgetRepeats: () => setRepeats([]),
    /** The answers were cleared: the next person has not been to the card payment page. */
    forgetCard: () => {
      setCardOpened(false);
      setCardReturned(false);
    },
    robot: { button: repeats.length > 0 ? "“Register anyway”" : undefined, status: robot, asked: robotAsked, attempt: robotTry, setStatus: setRobot, retry: retryRobot },
  };
}

/** The robot check with what is happening next to it. Renders nothing when the check is off. */
export function RobotCheck({ robot, contactHelp }: { robot: ReturnType<typeof useRegistrationSend>["robot"]; contactHelp: ReactNode }) {
  const { status, asked } = robot;
  // The help stops the bar around this check from floating (.reg-sticky), which
  // moves it to the end of the form: follow it there.
  useEffect(() => {
    if (asked) document.getElementById(ROBOT_ID)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [asked]);
  // The help goes away once the check is done. If the focus was on one of its links, keep it here.
  useEffect(() => {
    if (asked && status === "ready" && document.activeElement === document.body) document.getElementById(ROBOT_ID)?.focus({ preventScroll: true });
  }, [asked, status]);
  if (!TURNSTILE_ENABLED) return null;
  return (
    <div id={ROBOT_ID} tabIndex={-1} role="group" aria-label="Robot check" className="reg-robot">
      <TurnstileField key={robot.attempt} onStatus={robot.setStatus} />
      <p role="status" className={status === "ready" ? "reg-robot-note" : "reg-robot-note wait"}>{robotMessage(status, asked, robot.button)}</p>
      {(status === "failed" || (asked && status !== "ready")) && (
        <div className="reg-robot-help">
          {contactHelp}
          <button type="button" className="reg-btn press" onClick={robot.retry}>
            <RotateCw size={17} strokeWidth={2.2} aria-hidden /> Try the robot check again
          </button>
        </div>
      )}
    </div>
  );
}

/** Goes right above the button: after Back the browser may show only the end of
 *  the form, and one more tap could pay twice. */
export function CardPageWarning({ show, contactHelp }: { show: boolean; contactHelp: ReactNode }) {
  return (
    <div role="status">
      {show && (
        <div className="reg-kept-box reg-card-warning">
          <strong>{EARLIER_CARD_PAGE}</strong>
          {contactHelp}
        </div>
      )}
    </div>
  );
}

/** Scrolls a new message into view. Takes the focus if the button that was
 *  pressed is gone, so keyboard users don't start again at the top. */
function useShown(message: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // In braces: newer browsers return a promise here, which is not a cleanup function.
    ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    if (document.activeElement === document.body) ref.current?.focus({ preventScroll: true });
  }, [message]);
  return ref;
}

/** Someone on the form is already registered. Two people can share a name, so
 *  the visitor can go ahead. */
export function RepeatQuestion({ names, contactHelp, onAnyway }: { names: string[]; contactHelp: ReactNode; onAnyway: (form: HTMLFormElement) => void }) {
  const ref = useShown(names);
  return (
    <div ref={ref} id="reg-repeat" tabIndex={-1} role="alert" className="reg-problem">
      {repeatMessage(names)}
      {contactHelp}
      <p className="reg-repeat-other">Is this a different person with the same name?</p>
      {/* type="button": Enter in a field must never press this one. */}
      <button type="button" className="reg-btn press" onClick={(e) => { if (e.currentTarget.form) onAnyway(e.currentTarget.form); }}>
        Register anyway
      </button>
    </div>
  );
}

/** What stopped the registration, scrolled into view. */
export function ProblemMessage({ problem, contactHelp }: { problem: FormProblem; contactHelp: ReactNode }) {
  const ref = useShown(problem);
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="reg-problem">
      {problem.message}
      {problem.contact && contactHelp}
    </div>
  );
}
