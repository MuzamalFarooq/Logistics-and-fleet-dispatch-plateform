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
    icon: Package,
    title: "Shipments and dispatch",
    description:
      "Planned shipment records, vehicle and driver assignments, and dispatch scheduling.",
  },
  {
    icon: Truck,
    title: "Fleet and drivers",
    description:
      "Planned vehicle and driver records, availability, fuel, and maintenance workflows.",
  },
  {
    icon: MapPin,
    title: "Routes and tracking",
    description:
      "Planned route and stop visibility, delivery progress, and connected location tracking.",
  },
  {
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

export function Roadmap() {
  return (
    <section
      className="landing-section landing-roadmap"
      id="features"
      aria-labelledby="features-title"
    >
      <Container>
        <div className="landing-roadmap__heading">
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
        <div className="landing-roadmap-grid">
          {plannedModules.map((module) => {
            const Icon = module.icon;

            return (
              <article className="landing-roadmap-card" key={module.title}>
                <div className="landing-roadmap-card__top">
                  <span className="landing-icon-box" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="landing-roadmap-card__status">Planned</span>
                </div>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
              </article>
            );
          })}
        </div>
        <div className="landing-workflow">
          <div className="landing-workflow__intro">
            <p className="landing-eyebrow">Planned delivery workflow</p>
            <h3>From dispatch to delivery, in one flow.</h3>
            <p>
              A future workflow concept, not a feature available today.
            </p>
          </div>
          <ol className="landing-workflow__steps">
            {plannedWorkflow.map((step, index) => (
              <li key={step}>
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
