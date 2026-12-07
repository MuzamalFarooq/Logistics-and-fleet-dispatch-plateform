"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { Navigation, Route, Truck } from "lucide-react";
import { HeroLogisticsFallback } from "./HeroLogisticsFallback";
import { HERO_MODES, LOGISTICS_HUBS, SAMPLE_METRICS } from "./logisticsData";

const LazyHeroCanvas = dynamic(() => import("./HeroLogisticsCanvas"), {
  ssr: false,
});

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export function HeroLogisticsStage() {
  const stageRef = useRef(null);
  const progressBarRef = useRef(null);
  const [mode, setMode] = useState("tracking");
  const [activeHubId, setActiveHubId] = useState("central-relay");
  const [enable3D, setEnable3D] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [contextFailed, setContextFailed] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia("(min-width: 48rem)");

    function evaluateCapabilities() {
      const prefersReduced = motionQuery.matches;
      setReducedMotion(prefersReduced);
      setEnable3D(!prefersReduced && desktopQuery.matches && supportsWebGL());
    }

    evaluateCapabilities();

    motionQuery.addEventListener("change", evaluateCapabilities);
    desktopQuery.addEventListener("change", evaluateCapabilities);

    function handleVisibility() {
      setIsTabVisible(document.visibilityState === "visible");
    }

    document.addEventListener("visibilitychange", handleVisibility);

    let observer;
    if (stageRef.current) {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsInView(Boolean(entry?.isIntersecting));
        },
        { threshold: 0.05 },
      );
      observer.observe(stageRef.current);
    }

    return () => {
      motionQuery.removeEventListener("change", evaluateCapabilities);
      desktopQuery.removeEventListener("change", evaluateCapabilities);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer?.disconnect();
    };
  }, []);

  const activeHub =
    LOGISTICS_HUBS.find((hub) => hub.id === activeHubId) || LOGISTICS_HUBS[1];
  const activeMode =
    HERO_MODES.find((item) => item.id === mode) || HERO_MODES[0];

  const fallbackNode = (
    <HeroLogisticsFallback
      activeHubId={activeHubId}
      animate={!reducedMotion}
      mode={mode}
      onSelectHub={setActiveHubId}
    />
  );

  return (
    <figure
      ref={stageRef}
      className="hero-stage"
      data-slot="hero"
      data-kind="product"
      aria-labelledby="hero-stage-title"
    >
      <div className="hero-stage__topbar">
        <div>
          <p className="hero-stage__kicker">Illustrative preview </p>
          <h2 id="hero-stage-title">Global fleet &amp; dispatch corridor</h2>
        </div>

        <div className="hero-stage__modes" role="tablist" aria-label="Visualization mode">
          {HERO_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              className={`hero-stage__mode-btn${mode === item.id ? " is-active" : ""}`}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="hero-stage__viewport">
        {enable3D && !contextFailed ? (
          <WebGLErrorBoundary fallback={fallbackNode}>
            <LazyHeroCanvas
              activeHubId={activeHubId}
              isRunning={isInView && isTabVisible}
              mode={mode}
              onContextLost={() => setContextFailed(true)}
              onSelectHub={setActiveHubId}
              progressBarRef={progressBarRef}
            />
          </WebGLErrorBoundary>
        ) : (
          fallbackNode
        )}

        <div className="hero-stage__hud-top">
          <div className="hero-hud-card">
            <span className="hero-hud-card__icon" aria-hidden="true">
              <Truck size={15} />
            </span>
            <div>
              <strong>Unit CN-04</strong>
              <span>{activeMode.summary}</span>
            </div>
          </div>

          <div className="hero-hud-card hero-hud-card--hub">
            <span className="hero-hud-card__icon" aria-hidden="true">
              <Navigation size={15} />
            </span>
            <div>
              <strong>
                {activeHub.name} ({activeHub.code})
              </strong>
              <span>
                {activeHub.status} — {activeHub.sampleFleet}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-stage__progress" aria-hidden="true">
          <div className="hero-stage__progress-meta">
            <span>
              <Route size={13} /> Corridor progression
            </span>
            <span>{activeHub.corridor}</span>
          </div>
          <div className="hero-stage__progress-track">
            <div
              ref={progressBarRef}
              className="hero-stage__progress-fill"
            />
          </div>
        </div>
      </div>

      <div className="hero-stage__hub-bar" role="group" aria-label="Select dispatch hub">
        {LOGISTICS_HUBS.map((hub) => (
          <button
            key={hub.id}
            type="button"
            aria-pressed={hub.id === activeHubId}
            className={`hero-stage__hub-btn${hub.id === activeHubId ? " is-active" : ""}`}
            onClick={() => setActiveHubId(hub.id)}
          >
            <span className="hero-stage__hub-code">{hub.code}</span>
            <span>{hub.name}</span>
          </button>
        ))}
      </div>

      <dl className="hero-stage__metrics">
        {SAMPLE_METRICS.map((metric) => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{metric.value}</dd>
          </div>
        ))}
      </dl>

      <figcaption className="hero-stage__caption">
        Interactive 3D fleet and dispatch concept using illustrative demo data;
        live operational modules are on the roadmap.
      </figcaption>
    </figure>
  );
}
