import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  MailPlus,
  ShieldCheck,
} from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

const roleAccess = [
  { role: "Owner", access: "Read, invite, and manage members" },
  { role: "Admin", access: "Read, invite, and manage members" },
  { role: "Dispatcher", access: "Read the member directory" },
  { role: "Driver", access: "No member-directory access" },
  { role: "Viewer", access: "Read the member directory" },
];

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

export function RoleAccess() {
  return (
    <section
      className="landing-section landing-about"
      id="about"
      aria-labelledby="about-title"
    >
      <Container>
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
      </Container>
    </section>
  );
}
