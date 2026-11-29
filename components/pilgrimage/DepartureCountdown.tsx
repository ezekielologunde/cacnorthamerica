"use client";

import { useSyncExternalStore } from "react";

// Counts down to the departure date (May 24, 2027, start of day US Eastern).
// The server and the hydrating client both render the empty placeholder
// (getServerSnapshot returns -1), so there is no hydration mismatch; the
// real numbers appear right after hydration and tick once a minute. Once the
// date has passed the countdown renders nothing.

const DEPARTURE = Date.parse("2027-05-24T00:00:00-04:00");
const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(id);
}
const currentMinute = () => Math.floor(Date.now() / MINUTE);
const serverMinute = () => -1;

export function DepartureCountdown() {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);

  if (minute < 0) return <p className="pil-count" aria-hidden="true" />;

  const left = DEPARTURE - minute * MINUTE;
  if (left <= 0) return null;

  const days = Math.floor(left / (24 * 60 * MINUTE));
  const hours = Math.floor((left % (24 * 60 * MINUTE)) / (60 * MINUTE));
  const mins = Math.floor((left % (60 * MINUTE)) / MINUTE);

  return (
    <p className="pil-count">
      <span className="pil-count-unit"><strong>{days}</strong> {days === 1 ? "day" : "days"}</span>
      <span className="pil-count-unit"><strong>{hours}</strong> {hours === 1 ? "hour" : "hours"}</span>
      <span className="pil-count-unit"><strong>{mins}</strong> min</span>
      <span className="pil-count-label">until we set out on May 24, 2027</span>
    </p>
  );
}
