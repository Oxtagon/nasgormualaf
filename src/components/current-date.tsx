"use client";

import { useSyncExternalStore } from "react";
import { formatJam, formatTanggal } from "@/lib/format";

let sekarang = Date.now();

function subscribe(onChange: () => void) {
  sekarang = Date.now();
  const id = setInterval(() => {
    sekarang = Date.now();
    onChange();
  }, 10_000);
  return () => clearInterval(id);
}

function getSnapshot() {
  return sekarang;
}

function getServerSnapshot() {
  return 0;
}

export function CurrentDateTime() {
  const ms = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!ms) {
    return <div aria-hidden className="h-9 w-[136px]" />;
  }

  const waktu = new Date(ms);

  return (
    <div className="text-right leading-tight">
      <p className="text-sm font-bold md:text-[15px]">{formatTanggal(waktu)}</p>
      <p className="text-sm font-bold text-ink/70">{formatJam(waktu)} WIB</p>
    </div>
  );
}
