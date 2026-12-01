import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  MailPlus,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { LandingNav } from "@/components/landing-nav";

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

const roleAccess = [
  { role: "Owner", access: "Read, invite, and manage members" },
  { role: "Admin", access: "Read, invite, and manage members" },
  { role: "Dispatcher", access: "Read the member directory" },
  { role: "Driver", access: "No member-directory access" },
  { role: "Viewer", access: "Read the member directory" },
];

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

const faqs = [
  {
    question: "What can I use in the platform today?",
    answer:
      "You can create an account, set up an organization workspace, manage role-based member access, and invite teammates. Dispatch, fleet, tracking, billing, and analytics modules are planned, not available in this release.",
  },
  {
    question: "Can I manage vehicles or shipments right now?",
    answer:
      "Not yet. Vehicle, driver, shipment, dispatch, and live tracking tools are on the roadmap. The current release focuses on account, workspace, and team foundations.",
  },
  {
    question: "How do workspace roles work?",
    answer:
      "Owners and admins can read, invite, and manage members. Dispatchers and viewers can read the member directory. Drivers do not receive member-directory access.",
  },
  {
    question: "How long do team invitations last?",
    answer:
      "Invitation links are single-use, bound to the invited email address, and expire seven days after they are sent.",
  },
  {
    question: "Can I sign in with Google?",
    answer:
      "Yes. Google sign-in is available alongside email and password for account creation and login.",
  },
  {
    question: "How do I get started?",
    answer:
      "Create an account, verify your email if prompted, set up an organization workspace, and invite teammates with the appropriate role.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  titleId,
}) {
  return (
    <div className={`landing-section-heading landing-section-heading--${align}`}>
      <p className="landing-eyebrow">{eyebrow}</p>
      <h2 id={titleId}>{title}</h2>
      {description ? <p className="landing-section-heading__copy">{description}</p> : null}
    </div>
  );
}

function ProductWorkspacePreview() {
  return (
    <figure
      className="landing-workspace-preview"
      data-slot="hero"
      data-kind="product"
      aria-labelledby="workspace-preview-title"
    >
      <div className="landing-preview-shell">
        <div className="landing-preview-sidebar" aria-hidden="true">
          <span className="landing-preview-logo">F</span>
          <span className="landing-preview-sidebar__item is-current">
            <Building2 size={16} />
            Overview
          </span>
          <span className="landing-preview-sidebar__item">
            <Users size={16} />
            Team
          </span>
        </div>
        <div className="landing-preview-main">
          <div className="landing-preview-topline">
            <span>Workspace overview</span>
            <span className="landing-preview-role">
              <span className="landing-status-dot" />
              Example workspace
            </span>
          </div>
          <div className="landing-preview-heading">
            <div>
              <p className="landing-preview-kicker">Organization</p>
              <h2 id="workspace-preview-title">Example workspace</h2>
            </div>
            <span className="landing-preview-avatar" aria-hidden="true">
              W
            </span>
          </div>
          <div className="landing-preview-facts">
            <div className="landing-preview-fact">
              <span>Your role</span>
              <strong>Owner</strong>
              <small>Manage workspace access</small>
            </div>
            <div className="landing-preview-fact">
              <span>Team access</span>
              <strong>Role-based</strong>
              <small>Scoped to this workspace</small>
            </div>
          </div>
          <div className="landing-preview-invite">
            <span className="landing-preview-invite__icon" aria-hidden="true">
              <MailPlus size={18} />
            </span>
            <span className="landing-preview-invite__copy">
              <strong>Bring your team in</strong>
              <small>Invite members and choose their roles</small>
            </span>
            <span className="landing-preview-invite__arrow" aria-hidden="true">
              <ArrowRight size={17} />
            </span>
          </div>
          <div className="landing-preview-footer">
            <span>
              <Users size={15} aria-hidden="true" />
              Members and invitations
            </span>
            <span className="landing-preview-available">
              <Check size={14} aria-hidden="true" />
              Available today
            </span>
          </div>
        </div>
      </div>
      <figcaption>
        Illustrative interface with sample workspace data; not a live account.
      </figcaption>
    </figure>
  );
}

function RoleAccessPreview() {
  return (
    <figure
      className="surface-panel landing-role-preview"
      data-slot="platform-preview"
      data-kind="product"
      aria-labelledby="role-preview-title"
    >
      <div className="landing-role-preview__header">
        <div>
          <p className="landing-preview-kicker">Workspace access</p>
          <h3 id="role-preview-title">Member permissions</h3>
        </div>
        <span className="landing-role-preview__badge">
          <ShieldCheck size={15} aria-hidden="true" />
          Organization-scoped
        </span>
      </div>
      <div className="landing-role-preview__columns" aria-hidden="true">
        <span>Workspace role</span>
        <span>Member directory</span>
      </div>
      <ul className="landing-role-list">
        {roleAccess.map((item) => {
          const canManage = item.role === "Owner" || item.role === "Admin";
          const canRead = item.role === "Dispatcher" || item.role === "Viewer";

          return (
            <li className="landing-role-list__item" key={item.role}>
              <span className="landing-role-list__role">{item.role}</span>
              <span
                className={`landing-role-list__access${canManage ? " is-manage" : ""}${!canManage && !canRead ? " is-limited" : ""}`}
              >
                {canManage ? (
                  <BadgeCheck size={16} aria-hidden="true" />
                ) : canRead ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <span className="landing-role-list__dash" aria-hidden="true">
                    —
                  </span>
                )}
                {item.access}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="landing-role-preview__note">
        <Clock3 size={15} aria-hidden="true" />
        Invitations are single-use and expire after seven days.
      </div>
    </figure>
  );
}

export function LandingPage() {
  return (
    <div className="landing-page">
      <LandingNav />
      <main id="main-content">
        <section className="landing-hero" id="home" aria-labelledby="hero-title">
          <div className="landing-container landing-hero__grid">
            <div className="landing-hero__copy">
              <p className="landing-eyebrow landing-hero__eyebrow">
                <span className="landing-eyebrow__mark" aria-hidden="true" />
                Workspace essentials, available today
              </p>
              <h1 id="hero-title">Run your logistics team from one workspace.</h1>
              <p className="landing-hero__lead">
                Bring your organization together with team roles and invitations.
              </p>
              <div className="landing-hero__actions">
                <Link className="button landing-button" href="/signup">
                  Get started
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a className="landing-text-link" href="#features">
                  Explore the roadmap
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </div>
              <p className="landing-hero__note">
                Fleet operations and dispatch tools are planned for a future release.
              </p>
            </div>
            <ProductWorkspacePreview />
          </div>
        </section>

        <section
          className="landing-section landing-setup"
          id="how-it-works"
          aria-labelledby="setup-title"
        >
          <div className="landing-container">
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
          </div>
        </section>

        <section
          className="landing-section landing-about"
          id="about"
          aria-labelledby="about-title"
        >
          <div className="landing-container">
            <div className="landing-about__grid">
              <div className="landing-about__copy">
                <SectionHeading
                  eyebrow="Built for clear ownership"
                  title="Know who can do what."
                  titleId="about-title"
                  description="Workspace membership is organization-scoped. The current access model makes team responsibilities visible without implying that dispatch or fleet tools are already live."
                />
                <ul className="landing-trust-list">
                  <li>
                    <ShieldCheck size={19} aria-hidden="true" />
                    Access is checked against workspace membership.
                  </li>
                  <li>
                    <MailPlus size={19} aria-hidden="true" />
                    Invitations are tied to the invited email address.
                  </li>
                  <li>
                    <Clock3 size={19} aria-hidden="true" />
                    Invitation links expire after seven days.
                  </li>
                </ul>
                <Link className="landing-text-link" href="/signup">
                  Create an account
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <RoleAccessPreview />
            </div>
          </div>
        </section>

        <section
          className="landing-section landing-roadmap"
          id="features"
          aria-labelledby="features-title"
        >
          <div className="landing-container">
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
                  <article
                    className="landing-roadmap-card"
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
          </div>
        </section>

        <section
          className="landing-section landing-benefits"
          id="benefits"
          aria-labelledby="benefits-title"
        >
          <div className="landing-container landing-benefits__grid">
            <SectionHeading
              eyebrow="The intended impact"
              title="Built to make busy days easier to coordinate."
              titleId="benefits-title"
              description="These are goals for the planned operations modules, not measured outcomes or current-release claims."
            />
            <ul className="landing-benefit-list">
              {benefits.map((benefit, index) => (
                <li className="landing-benefit" key={benefit.title}>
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
          </div>
        </section>

        <section
          className="landing-section landing-solutions"
          id="solutions"
          aria-labelledby="solutions-title"
        >
          <div className="landing-container">
            <div className="landing-solutions__heading">
              <SectionHeading
                eyebrow="Who it is for"
                title="A practical starting point for logistics teams."
                titleId="solutions-title"
                description="The workspace and access foundation is available now; dispatch and fleet-specific workflows remain on the roadmap."
              />
            </div>
            <ul className="landing-audience-list">
              {audiences.map((audience) => (
                <li key={audience.title}>
                  <h3>{audience.title}</h3>
                  <p>{audience.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          className="landing-section landing-faq"
          id="faq"
          aria-labelledby="faq-title"
        >
          <div className="landing-container landing-faq__grid">
            <div className="landing-faq__intro">
              <SectionHeading
                eyebrow="Questions, answered"
                title="Know what is ready today."
                titleId="faq-title"
                description="A quick guide to the current workspace foundation and what is still planned."
              />
              <Link className="landing-text-link" href="/signup">
                Get started
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="landing-faq-list">
              {faqs.map((faq) => (
                <details className="landing-faq-item" key={faq.question}>
                  <summary>
                    <span>{faq.question}</span>
                    <ChevronDown size={19} aria-hidden="true" />
                  </summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-final" aria-labelledby="cta-title">
          <div className="landing-container landing-final__inner">
            <div>
              <p className="landing-eyebrow">Your team workspace starts here</p>
              <h2 id="cta-title">Build the foundation. Bring your team in.</h2>
              <p>
                Create an account and set up a workspace with clear member access.
              </p>
            </div>
            <div className="landing-final__actions">
              <Link
                className="button landing-button landing-button--inverse-quiet"
                href="/signup"
              >
                Create an account
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="landing-final__login" href="/login">
                Already have an account? Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <div className="landing-container landing-footer__inner">
          <Link className="landing-brand" href="#home">
            <span className="landing-brand__mark" aria-hidden="true">
              <Truck size={18} strokeWidth={1.8} />
            </span>
            <span>Fleet operations</span>
          </Link>
          <p>
            Workspace and team access are available today. Operational modules
            are planned.
          </p>
          <nav className="landing-footer__links" aria-label="Footer navigation">
            <a href="#features">Roadmap</a>
            <a href="#faq">FAQ</a>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
            <Link href="/login">Sign in</Link>
          </nav>
          <span className="landing-footer__copyright">
            © Fleet operations
          </span>
        </div>
      </footer>
    </div>
  );
}
