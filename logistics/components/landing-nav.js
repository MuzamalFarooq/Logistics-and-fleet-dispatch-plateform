"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, Truck, X } from "lucide-react";

const navigation = [
  { href: "#features", label: "Features" },
  { href: "#solutions", label: "Solutions" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#benefits", label: "Benefits" },
  { href: "#about", label: "About" },
];

export function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const observedSections = [
      "home",
      ...navigation.map((item) => item.href.slice(1)),
    ]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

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

    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", closeOnEscape);

    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <a className="landing-skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="landing-header">
        <div className="landing-header__inner">
          <Link className="landing-brand" href="#home" onClick={closeMenu}>
            <span className="landing-brand__mark" aria-hidden="true">
              <Truck size={19} strokeWidth={1.8} />
            </span>
            <span>Fleet operations</span>
          </Link>

          <button
            className="landing-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-controls="landing-navigation"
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
            id="landing-navigation"
            aria-label="Main navigation"
          >
            <ul className="landing-navigation__links">
              {navigation.map((item) => {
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
              })}
            </ul>
            <div className="landing-navigation__actions">
              <Link
                className="landing-navigation__login"
                href="/login"
                onClick={closeMenu}
              >
                Sign in
              </Link>
              <Link
                className="button landing-button landing-button--quiet"
                href="/signup"
                onClick={closeMenu}
              >
                Get started
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
