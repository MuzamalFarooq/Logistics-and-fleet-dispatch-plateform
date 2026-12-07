import Link from "next/link";

const variantClasses = {
  primary: "button",
  secondary: "button button-secondary",
  quiet: "button landing-button landing-button--quiet",
  "inverse-quiet": "button landing-button landing-button--inverse-quiet",
  "sign-out": "sign-out-button",
};

export function Button({
  variant = "primary",
  size = "default",
  wide = false,
  disabled = false,
  loading = false,
  loadingText,
  href,
  type = "button",
  onClick,
  className = "",
  children,
  ...props
}) {
  const classes = [
    variantClasses[variant] || "button",
    size === "landing" && variant !== "quiet" && variant !== "inverse-quiet"
      ? "landing-button"
      : "",
    wide ? "button-wide" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = loading && loadingText ? loadingText : children;

  if (href) {
    return (
      <Link className={classes} href={href} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
      {...props}
    >
      {content}
    </button>
  );
}
