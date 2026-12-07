export function Card({
  as: Component = "section",
  title,
  description,
  titleId,
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`surface-panel${className ? ` ${className}` : ""}`}
      aria-labelledby={title && titleId ? titleId : undefined}
      {...props}
    >
      {title ? <h2 id={titleId}>{title}</h2> : null}
      {description ? <p>{description}</p> : null}
      {children}
    </Component>
  );
}
