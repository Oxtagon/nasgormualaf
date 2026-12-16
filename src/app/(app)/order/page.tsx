"use client";

import { LogOut, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { Stepper } from "@/components/stepper";
import { logout } from "@/lib/auth";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { MOCK_MENUS } from "@/lib/mock";
import type { OrderLine } from "@/lib/types";

type Kategori = "semua" | "makanan" | "minuman";

export default function OrderPage() {
  const router = useRouter();
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState<Kategori>("semua");
  const [keranjang, setKeranjang] = useState<Record<string, number>>({});

  const kata = cari.trim().toLowerCase();
  const menu = MOCK_MENUS.filter((m) => m.isAvailable)
    .filter((m) =>
      kategori === "semua"
        ? true
        : kategori === "makanan"
          ? m.category !== "minuman"
          : m.category === "minuman",
    )
    .filter((m) => m.name.toLowerCase().includes(kata));

  const jumlahItem = Object.values(keranjang).reduce((a, b) => a + b, 0);
  const total = MOCK_MENUS.reduce(
    (sum, m) => sum + (keranjang[m.id] ?? 0) * m.price,
    0,
  );

  function keBayar() {
    const lines: OrderLine[] = MOCK_MENUS.filter((m) => keranjang[m.id]).map(
      (m) => ({
        menuId: m.id,
        name: m.name,
        price: m.price,
        qty: keranjang[m.id],
      }),
    );
    sessionStorage.setItem("nasgor-cart", JSON.stringify(lines));
    router.push("/bayar");
  }

  return (
    <>
      <AppHeader
        title="Order"
        right={
          <div className="flex items-center gap-1">
            <span className="text-lg font-bold">{formatTanggal(new Date())}</span>
            <button
              type="button"
              aria-label="Keluar"
              onClick={() => {
                logout();
                router.replace("/login");
              }}
              className="flex size-11 items-center justify-center rounded-full active:bg-black/10"
            >
              <LogOut className="size-5" strokeWidth={2.5} />
            </button>
          </div>
        }
      />

      <div className="px-6 pt-2.5">
        <div className="flex h-[46px] items-center gap-3 rounded-full border-2 border-ink bg-white px-4">
          <Search className="size-6 shrink-0" strokeWidth={2.5} />
          <input
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari menu"
            aria-label="Cari menu"
            className="w-full bg-transparent text-lg text-ink placeholder:text-muted/80 focus:outline-none"
          />
        </div>

        <div className="mt-2 flex gap-2">
          {(["semua", "makanan", "minuman"] as const).map((k) => (
            <Chip
              key={k}
              active={kategori === k}
              onClick={() => setKategori(k)}
              className="capitalize"
            >
              {k}
            </Chip>
          ))}
        </div>

        <div
          className={`mt-2.5 space-y-2.5 ${jumlahItem > 0 ? "pb-28" : "pb-6"}`}
        >
          {menu.length === 0 && (
            <p className="py-16 text-center text-lg text-muted">
              Menu tidak ditemukan
            </p>
          )}

          {menu.map((m) => (
            <Card key={m.id} className="flex items-center gap-3 p-2.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-avatar text-2xl font-extrabold">
                {m.name.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[17px] leading-tight font-extrabold">
                  {m.name}
                </p>
                <p className="mt-0.5 text-[15px] text-muted">
                  {formatRupiah(m.price)}
                </p>
              </div>
              <Stepper
                qty={keranjang[m.id] ?? 0}
                onChange={(next) =>
                  setKeranjang((k) => ({ ...k, [m.id]: next }))
                }
              />
            </Card>
          ))}
        </div>
      </div>

      {jumlahItem > 0 && (
        <div className="fixed inset-x-0 bottom-[84px] z-10">
          <div className="mx-auto w-full max-w-[390px] px-6 pb-3">
            <div className="flex h-[72px] items-center justify-between rounded-[24px] bg-ink pr-3 pl-5">
              <div>
                <p className="text-xs text-cream/75">{jumlahItem} item</p>
                <p className="text-2xl font-extrabold text-cream">
                  {formatRupiah(total)}
                </p>
              </div>
              <Button variant="orange" onClick={keBayar} className="w-[132px]">
                Bayar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
