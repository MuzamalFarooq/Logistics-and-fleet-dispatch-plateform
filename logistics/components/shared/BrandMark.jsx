import Link from "next/link";
import { Truck } from "lucide-react";

export function BrandMark({
  href = "/",
  label = "CargoNex",
  variant = "public",
  markText = "F",
  onClick,
  className = "",
}) {
  if (variant === "app") {
    return (
      <Link
        className={`brand${className ? ` ${className}` : ""}`}
        href={href}
        onClick={onClick}
      >
        <span className="brand-mark" aria-hidden="true">
          {markText}
        </span>
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <Link
      className={`landing-brand${className ? ` ${className}` : ""}`}
      href={href}
      onClick={onClick}
    >
      <span className="landing-brand__mark" aria-hidden="true">
        <Truck size={19} strokeWidth={1.8} />
      </span>
      <span>{label}</span>
    </Link>
  );
}
