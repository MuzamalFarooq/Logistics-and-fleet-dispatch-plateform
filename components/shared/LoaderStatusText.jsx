"use client";

import { useEffect, useState } from "react";

const defaultMessages = [
  "Initializing CargoNex...",
  "Preparing logistics workspace...",
  "Synchronizing operational data...",
  "Loading fleet operations...",
  "Preparing your dashboard...",
];

export function LoaderStatusText({
  initialMessage = "Initializing CargoNex...",
  messages = defaultMessages,
}) {
  const sequence = messages.includes(initialMessage)
    ? [initialMessage, ...messages.filter((item) => item !== initialMessage)]
    : [initialMessage, ...messages];

  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (sequence.length <= 1) {
      return undefined;
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      return undefined;
    }

    let timeoutId;
    const intervalId = window.setInterval(() => {
      setFading(true);
      timeoutId = window.setTimeout(() => {
        setIndex((current) => (current + 1) % sequence.length);
        setFading(false);
      }, 160);
    }, 2100);

    return () => {
      window.clearInterval(intervalId);
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [sequence.length]);

  return (
    <p
      className={`cargonex-loader__status${fading ? " is-fading" : ""}`}
      aria-live="off"
    >
      {sequence[index] ?? initialMessage}
    </p>
  );
}
