export function Badge({
  variant = "role",
  status,
  className = "",
  children,
}) {
  const baseClass = variant === "status" ? "status-tag" : "role-tag";

  return (
    <span
      className={`${baseClass}${className ? ` ${className}` : ""}`}
      data-status={status || undefined}
    >
      {children}
    </span>
  );
}
