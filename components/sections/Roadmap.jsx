import {
  ArrowRight,
  BarChart3,
  Clock3,
  MapPin,
  Package,
  Truck,
} from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

const plannedModules = [
  {
    id: "dispatch",
    icon: Package,
    title: "Shipments and dispatch",
    description:
      "Planned shipment records, vehicle and driver assignments, and dispatch scheduling.",
  },
  {
    id: "fleet",
    icon: Truck,
    title: "Fleet and drivers",
    description:
      "Planned vehicle and driver records, availability, fuel, and maintenance workflows.",
  },
  {
    id: "routes",
    icon: MapPin,
    title: "Routes and tracking",
    description:
      "Planned route and stop visibility, delivery progress, and connected location tracking.",
  },
  {
    id: "analytics",
    icon: BarChart3,
    title: "Costs and reporting",
    description:
      "Planned expense and invoice workflows, approvals, utilization, and operational reports.",
  },
];

const plannedWorkflow = [
  "Create a shipment",
  "Assign vehicles and drivers",
  "Follow delivery progress",
  "Review costs and performance",
];

function ModuleVisual({ id }) {
  if (id === "dispatch") {
    return (
      <div className="roadmap-visual" aria-hidden="true">
        <svg className="roadmap-visual__svg" viewBox="0 0 180 42" fill="none">
          <path
            className="roadmap-visual__track"
            d="M 16 21 C 52 21, 62 11, 90 11 C 118 11, 128 28, 164 21"
          />
          <path
            className="roadmap-visual__route"
            data-motion="route-draw"
            d="M 16 21 C 52 21, 62 11, 90 11 C 118 11, 128 28, 164 21"
            pathLength="100"
          />
          <circle cx="16" cy="21" r="4" className="roadmap-visual__node" />
          <circle cx="90" cy="11" r="3.5" className="roadmap-visual__node" />
          <circle cx="164" cy="21" r="4.5" className="roadmap-visual__node is-end" />
        </svg>
        <span className="roadmap-visual__caption">Dispatch assignment concept</span>
      </div>
    );
  }

  if (id === "fleet") {
    return (
      <div className="roadmap-visual" aria-hidden="true">
        <div className="roadmap-fleet-lanes">
          <div className="roadmap-fleet-lane">
            <span className="roadmap-fleet-lane__fill is-one" />
          </div>
          <div className="roadmap-fleet-lane">
            <span className="roadmap-fleet-lane__fill is-two" />
          </div>
          <div className="roadmap-fleet-lane">
            <span className="roadmap-fleet-lane__fill is-three" />
          </div>
        </div>
        <span className="roadmap-visual__caption">Fleet readiness concept</span>
      </div>
    );
  }

  if (id === "routes") {
    return (
      <div className="roadmap-visual" aria-hidden="true">
        <svg className="roadmap-visual__svg" viewBox="0 0 180 42" fill="none">
          <path
            className="roadmap-visual__baseline"
            d="M 16 30 C 48 6, 126 38, 164 12"
          />
          <path
            className="roadmap-visual__route"
            data-motion="route-draw"
            d="M 16 30 C 64 24, 114 18, 164 12"
            pathLength="100"
          />
          <circle cx="16" cy="30" r="4" className="roadmap-visual__node" />
          <circle cx="164" cy="12" r="4.5" className="roadmap-visual__node is-end" />
        </svg>
        <span className="roadmap-visual__caption">Optimized corridor concept</span>
      </div>
    );
  }

  return (
    <div className="roadmap-visual" aria-hidden="true">
      <div className="roadmap-sparkbars">
        <span className="roadmap-sparkbar is-a" />
        <span className="roadmap-sparkbar is-b" />
        <span className="roadmap-sparkbar is-c" />
        <span className="roadmap-sparkbar is-d" />
        <span className="roadmap-sparkbar is-e" />
      </div>
      <span className="roadmap-visual__caption">Utilization preview concept</span>
    </div>
  );
}

export function Roadmap() {
  return (
    <section
      className="landing-section landing-roadmap"
      id="features"
      aria-labelledby="features-title"
    >
      <Container>
        <div className="landing-roadmap__heading" data-motion="reveal">
          <SectionHeading
            eyebrow="The product roadmap"
            title="Operational tools are next."
            titleId="features-title"
            description="The modules below are planned and are not part of the current release."
          />
          <span className="landing-planned-label">
            <Clock3 size={15} aria-hidden="true" />
            Planned modules
          </span>
        </div>
        <div className="landing-roadmap-grid" data-motion="stagger-group">
          {plannedModules.map((module) => {
            const Icon = module.icon;

            return (
              <article
                className="landing-roadmap-card"
                data-motion="stagger-item"
                key={module.title}
              >
                <div className="landing-roadmap-card__top">
                  <span className="landing-icon-box" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="landing-roadmap-card__status">Planned</span>
                </div>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
                <ModuleVisual id={module.id} />
              </article>
            );
          })}
        </div>
        <div className="landing-workflow" data-motion="stagger-group">
          <div className="landing-workflow__intro" data-motion="reveal">
            <p className="landing-eyebrow">Planned delivery workflow</p>
            <h3>From dispatch to delivery, in one flow.</h3>
            <p>
              A future workflow concept, not a feature available today.
            </p>
          </div>
          <ol className="landing-workflow__steps">
            {plannedWorkflow.map((step, index) => (
              <li data-motion="stagger-item" key={step}>
                <span className="landing-workflow__step-number">
                  0{index + 1}
                </span>
                <span>{step}</span>
                {index < plannedWorkflow.length - 1 ? (
                  <ArrowRight
                    className="landing-workflow__arrow"
                    size={16}
                    aria-hidden="true"
                  />
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
