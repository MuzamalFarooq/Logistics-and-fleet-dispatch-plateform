import Link from "next/link";
import { Truck } from "lucide-react";

export function SiteFooter({ homeHref = "/" }) {
  const brandHref = homeHref === "/" ? "/" : "#home";
  const roadmapHref = homeHref === "/" ? "/#features" : "#features";
  const faqHref = homeHref === "/" ? "/#faq" : "#faq";

  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer__inner">
        <Link className="landing-brand" href={brandHref}>
          <span className="landing-brand__mark" aria-hidden="true">
            <Truck size={18} strokeWidth={1.8} />
          </span>
          <span>CargoNex</span>
        </Link>
        <p>
          Workspace and team access are available today. Operational fleet and
          dispatch modules are planned.
        </p>
        <nav className="landing-footer__links" aria-label="Footer navigation">
          <Link href={roadmapHref}>Roadmap</Link>
          <Link href={faqHref}>FAQ</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
          <Link href="/login">Sign in</Link>
        </nav>
        <span className="landing-footer__copyright">
          © CargoNex — Fleet &amp; Logistics Workspace Platform
        </span>
      </div>
    </footer>
  );
}
