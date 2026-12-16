"use client";

import gsap from "gsap";
import {
  ChartColumn,
  Clock,
  NotebookText,
  Settings,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

const TABS = [
  { href: "/order", label: "Order", icon: NotebookText },
  { href: "/antrian", label: "Antrian", icon: Clock },
  { href: "/keuangan", label: "Uang", icon: Wallet },
  { href: "/terlaris", label: "Terlaris", icon: ChartColumn },
  { href: "/pengaturan", label: "Setelan", icon: Settings },
];

export function TabBar() {
  const pathname = usePathname();
  const pill = useRef<HTMLSpanElement>(null);
  const tabs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const sudahMasuk = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const aturPil = (animasi: boolean) => {
      const aktif = tabs.current[pathname];
      const pil = pill.current;
      const induk = pil?.offsetParent;
      if (!aktif || !pil || !induk) return;

      const kotak = aktif.getBoundingClientRect();
      const kotakInduk = induk.getBoundingClientRect();
      const posisi = {
        x: kotak.left - kotakInduk.left,
        y: kotak.top - kotakInduk.top,
        width: kotak.width,
        height: kotak.height,
      };

      if (animasi && !kurangiGerak) {
        gsap.to(pil, { ...posisi, duration: 0.45, ease: "power3.out" });
      } else {
        gsap.set(pil, { ...posisi, opacity: 1 });
      }
    };

    aturPil(sudahMasuk.current);
    sudahMasuk.current = true;

    const saatUbahUkuran = () => aturPil(false);
    window.addEventListener("resize", saatUbahUkuran);
    return () => window.removeEventListener("resize", saatUbahUkuran);
  }, [pathname]);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-cream pb-[env(safe-area-inset-bottom)]">
      <div className="relative mx-auto flex h-[82px] w-full max-w-[390px] items-center justify-around px-1 md:max-w-[720px] lg:max-w-[1040px]">
        <span
          ref={pill}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 rounded-[22px] bg-brand opacity-0"
        />
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              ref={(el) => {
                tabs.current[href] = el;
              }}
              aria-current={active ? "page" : undefined}
              className={`relative z-10 flex w-[70px] flex-col items-center gap-1 rounded-[22px] py-2 text-ink/80 ${
                active ? "text-ink" : ""
              }`}
            >
              <Icon className="size-6" strokeWidth={2} />
              <span className="text-sm font-bold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
