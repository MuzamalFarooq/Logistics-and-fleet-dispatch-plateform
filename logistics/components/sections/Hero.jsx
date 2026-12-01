import { ArrowRight, Building2, Check, MailPlus, Users } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";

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

export function Hero() {
  return (
    <section className="landing-hero" id="home" aria-labelledby="hero-title">
      <Container className="landing-hero__grid">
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
            <Button href="/signup" size="landing">
              Get started
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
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
      </Container>
    </section>
  );
}
