import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

const audiences = [
  {
    title: "Logistics companies",
    description: "Coordinate the people and permissions behind daily operations.",
  },
  {
    title: "Transport operators",
    description: "Build a shared workspace before adding fleet workflows.",
  },
  {
    title: "Freight teams",
    description: "Give distributed teams a clear place to manage access.",
  },
  {
    title: "Delivery businesses",
    description: "Start organizing team responsibilities in one workspace.",
  },
  {
    title: "Distribution teams",
    description: "Set up role-based membership for a growing operation.",
  },
  {
    title: "E-commerce operations",
    description: "Prepare a team foundation for future dispatch capabilities.",
  },
];

export function Solutions() {
  return (
    <section
      className="landing-section landing-solutions"
      id="solutions"
      aria-labelledby="solutions-title"
    >
      <Container>
        <div className="landing-solutions__heading" data-motion="reveal">
          <SectionHeading
            eyebrow="Who it is for"
            title="A practical starting point for logistics teams."
            titleId="solutions-title"
            description="The workspace and access foundation is available now; dispatch and fleet-specific workflows remain on the roadmap."
          />
        </div>
        <ul className="landing-audience-list" data-motion="stagger-group">
          {audiences.map((audience) => (
            <li data-motion="stagger-item" key={audience.title}>
              <h3>{audience.title}</h3>
              <p>{audience.description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
