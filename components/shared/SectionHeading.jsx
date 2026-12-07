export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  description,
  alignment = "left",
  titleId,
  variant = "landing",
  action,
  className = "",
}) {
  const summary = subtitle ?? description;

  if (variant === "page") {
    return (
      <div className={`page-heading${className ? ` ${className}` : ""}`}>
        <div>
          <h1 id={titleId}>{title}</h1>
          {summary ? <p>{summary}</p> : null}
        </div>
        {action || null}
      </div>
    );
  }

  return (
    <div
      className={`landing-section-heading landing-section-heading--${alignment}${className ? ` ${className}` : ""}`}
    >
      {eyebrow ? <p className="landing-eyebrow">{eyebrow}</p> : null}
      <h2 id={titleId}>{title}</h2>
      {summary ? (
        <p className="landing-section-heading__copy">{summary}</p>
      ) : null}
    </div>
  );
}
