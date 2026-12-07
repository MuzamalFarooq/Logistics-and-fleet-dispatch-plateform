"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

export function LegalToc({ sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean);

    if (elements.length === 0) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          );

        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [sections]);

  function handleSelectSection(id) {
    setActiveId(id);
  }

  return (
    <aside className="legal-toc" aria-label="Table of contents">
      <div className="legal-toc__mobile">
        <details className="legal-toc__details">
          <summary className="legal-toc__summary">
            <span>On this page ({sections.length} sections)</span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <nav aria-label="Document sections (mobile)">
            <ol className="legal-toc__list">
              {sections.map((section, index) => {
                const isActive = activeId === section.id;

                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      aria-current={isActive ? "location" : undefined}
                      className={`legal-toc__link${isActive ? " is-active" : ""}`}
                      onClick={() => handleSelectSection(section.id)}
                    >
                      <span className="legal-toc__index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        </details>

        <nav className="legal-toc__strip" aria-label="Quick section links">
          {sections.map((section, index) => {
            const isActive = activeId === section.id;

            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`legal-toc__pill${isActive ? " is-active" : ""}`}
                onClick={() => handleSelectSection(section.id)}
              >
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{section.shortTitle || section.title}</span>
              </a>
            );
          })}
        </nav>
      </div>

      <div className="legal-toc__desktop">
        <p className="legal-toc__heading">Contents</p>
        <nav aria-label="Document sections">
          <ol className="legal-toc__list">
            {sections.map((section, index) => {
              const isActive = activeId === section.id;

              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={`legal-toc__link${isActive ? " is-active" : ""}`}
                    onClick={() => handleSelectSection(section.id)}
                  >
                    <span className="legal-toc__index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{section.title}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </aside>
  );
}
