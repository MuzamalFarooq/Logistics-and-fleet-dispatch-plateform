"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/shared/BrandMark";
import { Container } from "@/components/shared/Container";

const defaultFooterLinks = [
  { href: "/#features", homeHref: "#features", label: "Roadmap" },
  { href: "/#faq", homeHref: "#faq", label: "FAQ" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/login", label: "Sign in" },
];

export function Footer({
  logo = "CargoNex",
  description = "Workspace and team access are available today. Operational fleet and dispatch modules are planned.",
  footerLinks = defaultFooterLinks,
  companyInfo = "© CargoNex — Fleet & Logistics Workspace Platform",
}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  return (
    <footer className="landing-footer">
      <Container className="landing-footer__inner">
        <BrandMark
          href={isHomePage ? "#home" : "/"}
          label={logo}
          variant="public"
        />
        <p>{description}</p>
        <nav className="landing-footer__links" aria-label="Footer navigation">
          {footerLinks.map((item) => {
            const target =
              isHomePage && item.homeHref ? item.homeHref : item.href;

            return target.startsWith("#") ? (
              <a href={target} key={item.label}>
                {item.label}
              </a>
            ) : (
              <Link href={target} key={item.label}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <span className="landing-footer__copyright">{companyInfo}</span>
      </Container>
    </footer>
  );
}
