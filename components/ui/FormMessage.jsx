export function FormMessage({ message, kind = "idle", className = "" }) {
  const dataKind = kind === "idle" || kind === "loading" ? "" : kind;

  return (
    <p
      className={`form-message${className ? ` ${className}` : ""}`}
      data-kind={dataKind}
      role="status"
      aria-live="polite"
    >
      {message || ""}
    </p>
  );
}
