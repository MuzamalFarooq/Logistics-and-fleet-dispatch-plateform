"use client";

import { useEffect, useState } from "react";

const FULL_TEXT = "Workspace essentials, available today";
const LOOP_DURATION_MS = 3000;

function getVisibleLength(elapsedMs) {
  const progress = (elapsedMs % LOOP_DURATION_MS) / LOOP_DURATION_MS;

  if (progress < 0.42) {
    return Math.round((progress / 0.42) * FULL_TEXT.length);
  }
  if (progress < 0.65) {
    return FULL_TEXT.length;
  }
  if (progress < 0.94) {
    const eraseProgress = (progress - 0.65) / 0.29;
    return Math.max(0, Math.round((1 - eraseProgress) * FULL_TEXT.length));
  }
  return 0;
}

export function HeroEyebrowTypewriter() {
  const [visibleLength, setVisibleLength] = useState(FULL_TEXT.length);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      return undefined;
    }

    let frameId = 0;
    let startTime = performance.now();
    let active = true;

    function tick(now) {
      if (!active) return;

      if (document.visibilityState === "visible") {
        const nextLength = getVisibleLength(now - startTime);
        setVisibleLength((prev) => (prev === nextLength ? prev : nextLength));
      } else {
        startTime = now;
      }

      frameId = window.requestAnimationFrame(tick);
    }

    function handleMotionChange() {
      if (motionQuery.matches) {
        active = false;
        window.cancelAnimationFrame(frameId);
        setVisibleLength(FULL_TEXT.length);
      }
    }

    frameId = window.requestAnimationFrame(tick);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <p
      className="landing-eyebrow landing-hero__eyebrow"
      aria-label={FULL_TEXT}
    >
      <span
        className="landing-eyebrow__mark landing-eyebrow__mark--blink"
        aria-hidden="true"
      />
      <span className="landing-eyebrow__type-wrap" aria-hidden="true">
        <span className="landing-eyebrow__sizer">{FULL_TEXT}</span>
        <span className="landing-eyebrow__typed">
          {FULL_TEXT.slice(0, visibleLength)}
          <span className="landing-eyebrow__caret" aria-hidden="true" />
        </span>
      </span>
    </p>
  );
}
