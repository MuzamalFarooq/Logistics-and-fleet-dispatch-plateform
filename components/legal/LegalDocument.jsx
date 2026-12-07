import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LegalToc } from "@/components/legal-toc";
import { Container } from "@/components/shared/Container";

export function LegalDocument({
  title,
  description,
  lastUpdated,
  effectiveDate,
  sections,
  children,
}) {
  return (
    <>
      <section className="legal-hero" aria-labelledby="legal-page-title">
        <Container className="legal-hero__inner">
          <Link className="legal-back-link" href="/">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to CargoNex</span>
          </Link>

          <div className="legal-hero__header">
            <p className="legal-doc-label">Legal documentation</p>
            <h1 id="legal-page-title">{title}</h1>
            <p className="legal-hero__description">{description}</p>
          </div>

          <dl className="legal-meta-grid">
            <div>
              <dt>Last updated</dt>
              <dd>{lastUpdated}</dd>
            </div>
            <div>
              <dt>Effective date</dt>
              <dd>{effectiveDate}</dd>
            </div>
            <div>
              <dt>Platform</dt>
              <dd>CargoNex (Logistics &amp; Fleet Dispatch SaaS)</dd>
            </div>
          </dl>
        </Container>
      </section>

      <section className="legal-body">
        <Container className="legal-layout">
          <LegalToc sections={sections} />
          <article className="legal-article" aria-label={title}>
            {children}
          </article>
        </Container>
      </section>
    </>
  );
}
