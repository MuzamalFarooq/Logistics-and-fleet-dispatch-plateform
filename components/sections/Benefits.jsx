import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

const benefits = [
  {
    title: "Fewer hand-off gaps",
    description:
      "Keep assignments and delivery progress together as dispatch tools become available.",
  },
  {
    title: "More informed fleet use",
    description:
      "Use vehicle availability and utilization views to support planning.",
  },
  {
    title: "Clearer dispatch planning",
    description:
      "Bring schedules and resource assignments into a more coordinated workflow.",
  },
  {
    title: "Better delivery visibility",
    description:
      "Follow planned routes, stops, and shipment status in one operational view.",
  },
  {
    title: "Less manual reconciliation",
    description:
      "Connect operational records with planned expense and invoice workflows.",
  },
  {
    title: "A steadier basis for decisions",
    description:
      "Use future reporting on utilization, costs, and delivery activity to plan ahead.",
  },
];

export function Benefits() {
  return (
    <section
      className="landing-section landing-benefits"
      id="benefits"
      aria-labelledby="benefits-title"
    >
      <Container className="landing-benefits__grid">
        <div data-motion="reveal">
          <SectionHeading
            eyebrow="The intended impact"
            title="Built to make busy days easier to coordinate."
            titleId="benefits-title"
            description="These are goals for the planned operations modules, not measured outcomes or current-release claims."
          />
        </div>
        <ul className="landing-benefit-list" data-motion="stagger-group">
          {benefits.map((benefit, index) => (
            <li
              className="landing-benefit"
              data-motion="stagger-item"
              key={benefit.title}
            >
              <span className="landing-benefit__index" aria-hidden="true">
                0{index + 1}
              </span>
              <div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
