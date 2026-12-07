import Image from "next/image";
import Link from "next/link";
import { Truck } from "lucide-react";

export function BrandMark({
  href = "/",
  label = "CargoNex",
  variant = "public",
  markText = "F",
  logoSrc,
  hideLabel = false,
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
      {logoSrc ? (
        <span
          className="landing-brand__logo-wrap"
          aria-hidden={hideLabel ? undefined : "true"}
        >
          <Image
            alt={hideLabel ? label : ""}
            className="landing-brand__logo"
            height={112}
            priority
            sizes="(max-width: 52rem) 76px, 96px"
            src={logoSrc}
            width={112}
          />
        </span>
      ) : (
        <span className="landing-brand__mark" aria-hidden="true">
          <Truck size={19} strokeWidth={1.8} />
        </span>
      )}
      {hideLabel && logoSrc ? null : <span>{label}</span>}
    </Link>
  );
}
