"use client";

import gsap from "gsap";
import Image from "next/image";
import { useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

export function LoadingScreen() {
  const [tampil, setTampil] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (sessionStorage.getItem("nasgor-loading") !== "1") return;
    sessionStorage.removeItem("nasgor-loading");
    setTampil(true);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const el = root.current;
    if (!tampil || !el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = window.setTimeout(() => setTampil(false), 400);
      return () => window.clearTimeout(timer);
    }

    const kartu = el.querySelector<HTMLElement>("[data-loading-kartu]");
    const teks = el.querySelector<HTMLElement>("[data-loading-teks]");
    const bar = el.querySelector<HTMLElement>("[data-loading-bar]");
    if (!kartu || !teks || !bar) {
      setTampil(false);
      return;
    }

    const tl = gsap
      .timeline({ onComplete: () => setTampil(false) })
      .fromTo(
        kartu,
        { autoAlpha: 0, y: 34, scale: 0.7, rotate: -5 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotate: 0,
          duration: 0.7,
          ease: "back.out(1.6)",
        },
      )
      .fromTo(
        teks,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.3 },
        "-=0.2",
      )
      .fromTo(
        bar,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, ease: "power1.inOut" },
        "-=0.15",
      )
      .to(
        kartu,
        { y: -6, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: 1 },
        "-=0.8",
      )
      .to(
        el,
        { yPercent: -100, duration: 0.45, ease: "power3.inOut" },
        "+=0.1",
      );

    return () => {
      tl.kill();
    };
  }, [tampil]);

  if (!tampil) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-brand px-6"
    >
      <div
        data-loading-kartu
        className="overflow-hidden rounded-[36px] border-[3px] border-ink bg-cream shadow-[0_14px_0_rgba(42,20,8,0.18)]"
      >
        <Image
          src="/brand/bera.png"
          alt="Beruang Nasgor Mualaf"
          width={358}
          height={262}
          priority
          className="h-auto w-[280px]"
        />
      </div>
      <p
        data-loading-teks
        className="mt-8 text-center text-xl font-extrabold text-ink"
      >
        Menyiapkan warung...
      </p>
      <div className="mt-3 h-3 w-[220px] overflow-hidden rounded-full bg-cream/60">
        <div
          data-loading-bar
          className="h-full w-full origin-left rounded-full bg-ink"
        />
      </div>
    </div>
  );
}
