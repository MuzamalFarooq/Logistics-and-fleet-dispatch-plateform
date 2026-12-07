import { ArrowRight } from "lucide-react";
import { HeroEyebrowTypewriter } from "@/components/sections/hero/HeroEyebrowTypewriter";
import { HeroLogisticsStage } from "@/components/sections/hero/HeroLogisticsStage";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";

export function Hero() {
  return (
    <section className="landing-hero" id="home" aria-labelledby="hero-title">
      <Container className="landing-hero__grid">
        <div className="landing-hero__copy">
          <HeroEyebrowTypewriter />
          <h1 id="hero-title">Run your logistics team from one workspace.</h1>
          <p className="landing-hero__lead">
            Bring your organization together with role-based workspaces today,
            built as the command foundation for global fleet and dispatch
            operations.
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
        <HeroLogisticsStage />
      </Container>
    </section>
  );
}
