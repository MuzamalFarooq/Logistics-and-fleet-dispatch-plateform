import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";

export function PublicLayout({
  children,
  navbarProps,
  footerProps,
  className = "landing-page",
}) {
  return (
    <div className={className}>
      <a className="landing-skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar {...navbarProps} />
      <main id="main-content">{children}</main>
      <Footer {...footerProps} />
    </div>
  );
}
