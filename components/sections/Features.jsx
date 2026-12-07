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
        <div data-motion="reveal">
          <SectionHeading
            eyebrow="Available today"
            title="Start with the people behind every operation."
            titleId="setup-title"
            description="Set up your team foundation now. Operational modules will be introduced separately as they become available."
          />
        </div>
        <div className="landing-available-grid" data-motion="stagger-group">
          {availableFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                className="landing-available-item"
                data-motion="stagger-item"
                key={feature.title}
              >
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
        <div className="landing-setup-flow" data-motion="stagger-group">
          <div className="landing-setup-flow__heading" data-motion="reveal">
            <p className="landing-eyebrow">A clear first run</p>
            <h3>Four steps to bring your team together.</h3>
            <svg
              className="landing-setup-connector"
              viewBox="0 0 220 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                className="landing-setup-connector__track"
                d="M 10 14 L 210 14"
              />
              <path
                className="landing-setup-connector__active"
                d="M 10 14 L 210 14"
                pathLength="100"
              />
              <circle cx="10" cy="14" r="7" className="landing-setup-connector__halo is-step-1" />
              <circle cx="10" cy="14" r="3.6" className="landing-setup-connector__dot is-step-1" />
              <circle cx="76" cy="14" r="7" className="landing-setup-connector__halo is-step-2" />
              <circle cx="76" cy="14" r="3.6" className="landing-setup-connector__dot is-step-2" />
              <circle cx="144" cy="14" r="7" className="landing-setup-connector__halo is-step-3" />
              <circle cx="144" cy="14" r="3.6" className="landing-setup-connector__dot is-step-3" />
              <circle cx="210" cy="14" r="7" className="landing-setup-connector__halo is-step-4" />
              <circle cx="210" cy="14" r="3.6" className="landing-setup-connector__dot is-step-4" />
            </svg>
          </div>
          <ol className="landing-steps">
            {setupSteps.map((step) => (
              <li
                className="landing-step"
                data-motion="stagger-item"
                key={step.number}
              >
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
