import { Building2, MailPlus, ShieldCheck } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

const availableFeatures = [
  {
    icon: Building2,
    title: "Organization workspaces",
    description:
      "Create a dedicated workspace for your organization and its members.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    description:
      "Give team members the workspace permissions that match their role.",
  },
  {
    icon: MailPlus,
    title: "Team invitations",
    description:
      "Invite teammates with email-bound links that expire after seven days.",
  },
];

const setupSteps = [
  {
    number: "01",
    title: "Create an account",
    description: "Sign up with email and password or continue with Google.",
  },
  {
    number: "02",
    title: "Verify your email",
    description: "Confirm your address when prompted to finish email sign-up.",
  },
  {
    number: "03",
    title: "Set up a workspace",
    description: "Create your organization before inviting its members.",
  },
  {
    number: "04",
    title: "Invite your team",
    description: "Choose an access role and send a single-use invitation.",
  },
];

export function Features() {
  return (
    <section
      className="landing-section landing-setup"
      id="how-it-works"
      aria-labelledby="setup-title"
    >
      <Container>
        <SectionHeading
          eyebrow="Available today"
          title="Start with the people behind every operation."
          titleId="setup-title"
          description="Set up your team foundation now. Operational modules will be introduced separately as they become available."
        />
        <div className="landing-available-grid">
          {availableFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className="landing-available-item" key={feature.title}>
                <span className="landing-icon-box" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </article>
            );
          })}
        </div>
        <div className="landing-setup-flow">
          <div className="landing-setup-flow__heading">
            <p className="landing-eyebrow">A clear first run</p>
            <h3>Four steps to bring your team together.</h3>
          </div>
          <ol className="landing-steps">
            {setupSteps.map((step) => (
              <li className="landing-step" key={step.number}>
                <span className="landing-step__number">{step.number}</span>
                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
