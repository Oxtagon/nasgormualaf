"use client";

import gsap from "gsap";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Drawer({ open, title, onClose, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const animasi = useRef<gsap.core.Timeline | null>(null);
  const pertama = useRef(true);

  useEffect(() => {
    if (!open) return;
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = sebelumnya;
    };
  }, [open]);

  useIsomorphicLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const panel = el.querySelector<HTMLElement>("[data-drawer-panel]");
    const backdrop = el.querySelector<HTMLElement>("[data-drawer-backdrop]");
    if (!panel || !backdrop) return;

    if (pertama.current) {
      pertama.current = false;
      if (!open) return;
    }

    animasi.current?.kill();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { autoAlpha: open ? 1 : 0 });
      gsap.set(panel, { yPercent: open ? 0 : 100 });
      gsap.set(backdrop, { opacity: open ? 1 : 0 });
      return;
    }

    if (open) {
      gsap.set(el, { autoAlpha: 1 });
      animasi.current = gsap
        .timeline()
        .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0)
        .fromTo(
          panel,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.45, ease: "power3.out" },
          0,
        );
    } else {
      animasi.current = gsap
        .timeline()
        .to(backdrop, { opacity: 0, duration: 0.25 }, 0)
        .to(panel, { yPercent: 100, duration: 0.3, ease: "power2.in" }, 0)
        .set(el, { autoAlpha: 0 });
    }
  }, [open]);

  useEffect(() => {
    return () => {
      animasi.current?.kill();
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden={!open}
      inert={!open}
      className={`invisible fixed inset-0 z-50 opacity-0 ${
        open ? "" : "pointer-events-none"
      }`}
    >
      <button
        type="button"
        data-drawer-backdrop
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-[8px]"
      />
      <div
        data-drawer-panel
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-x-0 bottom-0 mx-auto max-h-[90dvh] w-full max-w-[390px] overflow-y-auto overscroll-contain rounded-t-[28px] bg-cream px-6 pt-3 pb-8 md:max-w-[560px] md:px-8"
      >
        <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-[#c9b08a]" />
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[26px] leading-none">{title}</h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="flex size-12 items-center justify-center rounded-full bg-line"
          >
            <X className="size-6" strokeWidth={3} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
