import { BrandMark } from "@/components/shared/BrandMark";
import { Card } from "@/components/ui/Card";

export function AuthLayout({
  brandHref = "/",
  brandLabel = "Fleet operations",
  title,
  titleId,
  description,
  asideTitle,
  asideText,
  panelTitle,
  panelTitleId,
  panelDescription,
  footnote,
  children,
}) {
  return (
    <main className="auth-page">
      <section className="auth-copy" aria-labelledby={titleId}>
        <BrandMark href={brandHref} label={brandLabel} variant="app" />
        <h1 id={titleId}>{title}</h1>
        <p>{description}</p>
        {asideTitle || asideText ? (
          <div className="auth-aside-note">
            {asideTitle ? <strong>{asideTitle}</strong> : null}
            {asideText ? <span>{asideText}</span> : null}
          </div>
        ) : null}
      </section>
      <Card
        as="section"
        className="auth-panel"
        description={panelDescription}
        title={panelTitle}
        titleId={panelTitleId}
      >
        {children}
        {footnote ? <p className="auth-footnote">{footnote}</p> : null}
      </Card>
    </main>
  );
}
