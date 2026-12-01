import Link from "next/link";
import { ArrowLeft, ArrowRight, Truck } from "lucide-react";
import { LegalToc } from "@/components/legal-toc";
import { SiteFooter } from "@/components/site-footer";

export function LegalPageShell({
  activeRoute,
  title,
  description,
  lastUpdated,
  effectiveDate,
  sections,
  children,
}) {
  return (
    <div className="legal-page">
      <a className="landing-skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="landing-header">
        <div className="landing-header__inner">
          <Link className="landing-brand" href="/">
            <span className="landing-brand__mark" aria-hidden="true">
              <Truck size={19} strokeWidth={1.8} />
            </span>
            <span>CargoNex</span>
          </Link>

          <nav className="legal-header-nav" aria-label="Legal navigation">
            <ul className="legal-header-nav__links">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  aria-current={
                    activeRoute === "/privacy-policy" ? "page" : undefined
                  }
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  aria-current={
                    activeRoute === "/terms-and-conditions" ? "page" : undefined
                  }
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
            <div className="legal-header-nav__actions">
              <Link className="landing-navigation__login" href="/login">
                Sign in
              </Link>
              <Link
                className="button landing-button landing-button--quiet"
                href="/signup"
              >
                Get started
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </nav>
        </div>
      </header>

      <main id="main-content">
        <section className="legal-hero" aria-labelledby="legal-page-title">
          <div className="landing-container legal-hero__inner">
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
          </div>
        </section>

        <section className="legal-body">
          <div className="landing-container legal-layout">
            <LegalToc sections={sections} />
            <article className="legal-article" aria-label={title}>
              {children}
            </article>
          </div>
        </section>
      </main>

      <SiteFooter homeHref="/" />
    </div>
  );
}
