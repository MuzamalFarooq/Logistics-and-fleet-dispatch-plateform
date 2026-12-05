"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export function LandingMotionProvider({ children }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const revealGroups = gsap.utils.toArray("[data-motion='reveal']", root);
      revealGroups.forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0.12,
          duration: 0.68,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      const staggerContainers = gsap.utils.toArray(
        "[data-motion='stagger-group']",
        root,
      );
      staggerContainers.forEach((group) => {
        const items = group.querySelectorAll("[data-motion='stagger-item']");
        if (items.length === 0) return;

        gsap.from(items, {
          y: 18,
          opacity: 0.12,
          duration: 0.56,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 84%",
            once: true,
          },
        });
      });

      const routePaths = gsap.utils.toArray("[data-motion='route-draw']", root);
      routePaths.forEach((pathEl) => {
        gsap.fromTo(
          pathEl,
          { strokeDashoffset: 100 },
          {
            strokeDashoffset: 0,
            duration: 1.25,
            ease: "power2.out",
            scrollTrigger: {
              trigger: pathEl,
              start: "top 85%",
              once: true,
            },
          },
        );
      });

      const parallaxTargets = gsap.utils.toArray(
        "[data-motion='parallax']",
        root,
      );
      parallaxTargets.forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -2.5 },
          {
            yPercent: 2.5,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          },
        );
      });
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="landing-motion-root">
      {children}
    </div>
  );
}
