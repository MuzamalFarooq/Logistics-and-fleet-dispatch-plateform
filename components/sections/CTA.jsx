import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";

export function CTA() {
  return (
    <section className="landing-final" aria-labelledby="cta-title">
      <Container className="landing-final__inner" data-motion="reveal">
        <div>
          <p className="landing-eyebrow">Your team workspace starts here</p>
          <h2 id="cta-title">Build the foundation. Bring your team in.</h2>
          <p>
            Create an account and set up a workspace with clear member access.
          </p>
        </div>
        <div className="landing-final__actions">
          <Button href="/signup" variant="inverse-quiet">
            Create an account
            <ArrowRight size={17} aria-hidden="true" />
          </Button>
          <Link className="landing-final__login" href="/login">
            Already have an account? Sign in
          </Link>
        </div>
      </Container>
    </section>
  );
}
