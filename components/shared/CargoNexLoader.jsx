import { Truck } from "lucide-react";
import { LoaderStatusText } from "@/components/shared/LoaderStatusText";

const ROUTE_PATH =
  "M 26 76 C 95 76, 118 28, 195 34 C 266 39, 286 78, 354 62 C 392 53, 412 34, 434 30";

export function CargoNexLoader({
  variant = "fullscreen",
  label = "Loading CargoNex",
  initialMessage = "Initializing CargoNex...",
  messages,
  showFooter = variant === "fullscreen",
  className = "",
}) {
  return (
    <div
      className={`cargonex-loader cargonex-loader--${variant}${className ? ` ${className}` : ""}`}
      role="status"
      aria-busy="true"
      aria-label={label}
    >
      <div className="cargonex-loader__core">
        <div className="cargonex-loader__brand-block">
          <div className="cargonex-loader__emblem" aria-hidden="true">
            <span className="cargonex-loader__emblem-accent" />
            <Truck size={26} strokeWidth={1.8} />
          </div>
          <p className="cargonex-loader__name">CargoNex</p>
          <p className="cargonex-loader__tagline">
            Connecting Every Mile. Managing Every Move.
          </p>
        </div>

        <div className="cargonex-loader__route-wrap" aria-hidden="true">
          <svg
            className="cargonex-loader__route-svg"
            viewBox="0 0 460 104"
            fill="none"
          >
            <path className="cargonex-route-track" d={ROUTE_PATH} />
            <path
              className="cargonex-route-active"
              d={ROUTE_PATH}
              pathLength="100"
            />
            <circle
              className="cargonex-route-node cargonex-route-node--origin"
              cx="26"
              cy="76"
              r="5"
            />
            <circle
              className="cargonex-route-node cargonex-route-node--waypoint"
              cx="195"
              cy="34"
              r="4"
            />
            <circle
              className="cargonex-route-node cargonex-route-node--waypoint"
              cx="354"
              cy="62"
              r="4"
            />
            <circle
              className="cargonex-route-node-pulse"
              cx="434"
              cy="30"
              r="11"
            />
            <circle
              className="cargonex-route-node cargonex-route-node--destination"
              cx="434"
              cy="30"
              r="5.5"
            />
            <g className="cargonex-route-carrier">
              <circle className="cargonex-route-carrier__halo" cx="0" cy="0" r="9" />
              <circle className="cargonex-route-carrier__core" cx="0" cy="0" r="4.5" />
            </g>
          </svg>
        </div>

        <div className="cargonex-loader__progress" aria-hidden="true">
          <div className="cargonex-loader__progress-track">
            <div className="cargonex-loader__progress-bar" />
          </div>
        </div>

        <LoaderStatusText
          initialMessage={initialMessage}
          messages={messages}
        />
      </div>

      {showFooter ? (
        <div className="cargonex-loader__footer">
          <strong>Powered by CargoNex</strong>
          <span>Logistics. Connected.</span>
        </div>
      ) : null}
    </div>
  );
}
