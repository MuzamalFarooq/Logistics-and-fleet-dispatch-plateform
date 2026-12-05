"use client";

import { LOGISTICS_HUBS } from "./logisticsData";

const PRIMARY_PATH =
  "M 58 158 C 106 154, 134 86, 186 82 C 238 78, 268 144, 318 142 C 362 140, 386 78, 422 66";
const SECONDARY_PATH =
  "M 58 158 C 122 186, 232 188, 318 142";
const FEEDER_PATH =
  "M 186 82 C 266 44, 344 42, 422 66";

export function HeroLogisticsFallback({
  activeHubId,
  onSelectHub,
  mode,
  animate = true,
}) {
  return (
    <div
      className={`hero-stage__fallback${animate ? "" : " is-static"}`}
      aria-label="Interactive logistics route schematic"
    >
      <svg
        className="hero-stage__fallback-svg"
        viewBox="0 0 480 220"
        fill="none"
        role="img"
        aria-label="CargoNex logistics network connecting North Origin, Central Relay, Port Terminal, and South Depot"
      >
        <defs>
          <radialGradient id="hero-hub-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.32" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>

        <path className="hero-fallback-secondary" d={SECONDARY_PATH} />
        <path className="hero-fallback-secondary" d={FEEDER_PATH} />
        <path className="hero-fallback-track" d={PRIMARY_PATH} />
        <path
          className={`hero-fallback-active${mode === "corridor" ? " is-emphasized" : ""}`}
          d={PRIMARY_PATH}
          pathLength="100"
        />

        {LOGISTICS_HUBS.map((hub) => {
          const isSelected = hub.id === activeHubId;

          return (
            <g
              key={hub.id}
              className={`hero-fallback-hub${isSelected ? " is-selected" : ""}`}
              onClick={() => onSelectHub?.(hub.id)}
              style={{ cursor: "pointer" }}
            >
              {isSelected ? (
                <circle
                  className="hero-fallback-hub__halo"
                  cx={hub.svg.x}
                  cy={hub.svg.y}
                  r="18"
                />
              ) : null}
              <circle
                className="hero-fallback-hub__ring"
                cx={hub.svg.x}
                cy={hub.svg.y}
                r={isSelected ? "9" : "6.5"}
              />
              <circle
                className="hero-fallback-hub__core"
                cx={hub.svg.x}
                cy={hub.svg.y}
                r="3.2"
              />
              <text
                className="hero-fallback-hub__label"
                x={hub.svg.x}
                y={hub.svg.y + 22}
                textAnchor="middle"
              >
                {hub.code}
              </text>
            </g>
          );
        })}

        <g className="hero-fallback-vehicle">
          <circle className="hero-fallback-vehicle__halo" cx="0" cy="0" r="10" />
          <rect
            className="hero-fallback-vehicle__body"
            x="-7"
            y="-4"
            width="14"
            height="8"
            rx="2.5"
          />
          <circle className="hero-fallback-vehicle__beacon" cx="3" cy="0" r="2" />
        </g>
      </svg>
    </div>
  );
}
