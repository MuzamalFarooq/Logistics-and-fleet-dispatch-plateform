"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/shared/BrandMark";
import { Button } from "@/components/shared/Button";

const defaultHomeNavigation = [
  { href: "#features", label: "Features" },
  { href: "#solutions", label: "Solutions" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#benefits", label: "Benefits" },
  { href: "#about", label: "About" },
];

const defaultPublicRoutes = [
  { href: "/", label: "Home" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
];

export function Navbar({
  logo = "CargoNex",
  navigationItems = defaultHomeNavigation,
  routeNavigationItems = defaultPublicRoutes,
  actions,
}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", closeOnEscape);

    if (!isHomePage) {
      return () => {
        document.removeEventListener("keydown", closeOnEscape);
      };
    }

    const observedSections = [
      "home",
      ...navigationItems
        .filter((item) => item.href.startsWith("#"))
        .map((item) => item.href.slice(1)),
    ]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (observedSections.length === 0) {
      return () => {
        document.removeEventListener("keydown", closeOnEscape);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          );

        if (visibleSections[0]) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 },
    );

    observedSections.forEach((section) => observer.observe(section));

    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isHomePage, navigationItems]);

  function closeMenu() {
    setMenuOpen(false);
  }

  const items = isHomePage ? navigationItems : routeNavigationItems;

  return (
    <header className="landing-header">
      <div className="landing-header__inner">
        <BrandMark
          hideLabel
          href={isHomePage ? "#home" : "/"}
          label={logo}
          logoSrc="/cargonexlogo.png"
          onClick={closeMenu}
          variant="public"
        />

        <button
          className="landing-menu-toggle"
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-controls="public-navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          {menuOpen ? (
            <X size={21} aria-hidden="true" />
          ) : (
            <Menu size={21} aria-hidden="true" />
          )}
        </button>

        <nav
          className={`landing-navigation${menuOpen ? " is-open" : ""}`}
          id="public-navigation"
          aria-label="Main navigation"
        >
          <ul className="landing-navigation__links">
            {items.map((item) => {
              if (isHomePage && item.href.startsWith("#")) {
                const sectionId = item.href.slice(1);
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={
                        activeSection === sectionId ? "location" : undefined
                      }
                      onClick={closeMenu}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              }

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="landing-navigation__actions">
            {actions || (
              <>
                <Link
                  className="landing-navigation__login"
                  href="/login"
                  onClick={closeMenu}
                >
                  Sign in
                </Link>
                <Button
                  className="landing-button--compact"
                  href="/signup"
                  onClick={closeMenu}
                  size="landing"
                >
                  Get started
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
