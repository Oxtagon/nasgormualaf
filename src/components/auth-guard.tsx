"use client";

import { useEffect, useState, type ReactNode } from "react";
import { KUNCI_SESI_TAB } from "@/lib/auth";

export function AuthGuard({ children }: { children: ReactNode }) {
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(KUNCI_SESI_TAB) !== "1") {
      window.location.replace("/login");
      return;
    }

    const frame = requestAnimationFrame(() => setSiap(true));
    function saatHalamanKembali(event: PageTransitionEvent) {
      if (event.persisted && sessionStorage.getItem(KUNCI_SESI_TAB) !== "1") {
        window.location.replace("/login");
      }
    }
    window.addEventListener("pageshow", saatHalamanKembali);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", saatHalamanKembali);
    };
  }, []);

  if (!siap) return null;
  return <>{children}</>;
}
