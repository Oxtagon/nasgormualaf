"use client";

import {
  ChartColumn,
  Clock,
  NotebookText,
  Settings,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/order", label: "Order", icon: NotebookText },
  { href: "/antrian", label: "Antrian", icon: Clock },
  { href: "/keuangan", label: "Uang", icon: Wallet },
  { href: "/terlaris", label: "Terlaris", icon: ChartColumn },
  { href: "/pengaturan", label: "Setelan", icon: Settings },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-cream pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex h-[82px] w-full max-w-[390px] items-center justify-around px-1 md:max-w-[720px] lg:max-w-[1040px]">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex w-[70px] flex-col items-center gap-1 rounded-[22px] py-2 text-ink/80 ${
                active ? "bg-brand text-ink" : ""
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
