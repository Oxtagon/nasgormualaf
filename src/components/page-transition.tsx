"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

export function PageTransition({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Elemen fixed (bar total, drawer) tidak boleh ikut ditransformasi.
      const bagian = Array.from(el.children).filter(
        (anak) => getComputedStyle(anak).position !== "fixed",
      );

      if (bagian.length > 0) {
        gsap.from(bagian, {
          autoAlpha: 0,
          y: 12,
          duration: 0.35,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        });
      }

      const item = gsap.utils
        .toArray<HTMLElement>("[data-reveal]", el)
        .filter((node) => !node.closest("[data-drawer-panel]"));
      if (item.length > 0) {
        gsap.set(item, { autoAlpha: 0, y: 18 });
        ScrollTrigger.batch(item, {
          start: "top 94%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.06,
              ease: "power2.out",
            }),
        });
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
