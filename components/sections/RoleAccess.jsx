import Link from "next/link";
import { ArrowRight, Clock3, MailPlus, ShieldCheck } from "lucide-react";
import { RoleAccessPreview } from "@/components/sections/RoleAccessPreview";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

export function RoleAccess() {
  return (
    <section
      className="landing-section landing-about"
      id="about"
      aria-labelledby="about-title"
    >
      <Container>
        <div className="landing-about__grid">
          <div className="landing-about__copy" data-motion="reveal">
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
