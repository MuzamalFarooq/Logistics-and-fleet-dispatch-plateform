export function Container({
  as: Component = "div",
  variant = "public",
  className = "",
  children,
  ...props
}) {
  const baseClass =
    variant === "workspace" ? "workspace-main" : "landing-container";

  return (
    <Component
      className={`${baseClass}${className ? ` ${className}` : ""}`}
      {...props}
    >
      {children}
    </Component>
  );
}
