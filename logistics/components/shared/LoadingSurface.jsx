export function LoadingSurface({ label = "Loading", className = "" }) {
  return (
    <div
      className={`surface-panel loading-surface${className ? ` ${className}` : ""}`}
      aria-label={label}
    />
  );
}
