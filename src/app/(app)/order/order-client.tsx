"use client";

import { Search, UtensilsCrossed } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { CurrentDateTime } from "@/components/current-date";
import { MenuDrawer } from "@/components/menu-drawer";
import { PaymentDrawer } from "@/components/payment-drawer";
import { Stepper } from "@/components/stepper";
import { formatRupiah } from "@/lib/format";
import type { MenuItem, OrderLine } from "@/lib/types";

type Kategori = "semua" | "makanan" | "minuman";

type Props = {
  menus: MenuItem[];
  nextOrderNo: number;
};

export function OrderClient({ menus, nextOrderNo }: Props) {
  const router = useRouter();
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState<Kategori>("semua");
  const [keranjang, setKeranjang] = useState<Record<string, number>>({});
  const [bayarBuka, setBayarBuka] = useState(false);
  const [menuBuka, setMenuBuka] = useState(false);

  const kata = cari.trim().toLowerCase();
  const menu = menus
    .filter((m) => m.isAvailable)
    .filter((m) =>
      kategori === "semua"
        ? true
        : kategori === "makanan"
          ? m.category !== "minuman"
          : m.category === "minuman",
    )
    .filter((m) => m.name.toLowerCase().includes(kata));

  const lines: OrderLine[] = menus
    .filter((m) => (keranjang[m.id] ?? 0) > 0)
    .map((m) => ({
      menuId: m.id,
      name: m.name,
      price: m.price,
      qty: keranjang[m.id],
    }));
  const jumlahItem = lines.reduce((sum, l) => sum + l.qty, 0);
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  function selesaiBayar() {
    setBayarBuka(false);
    setKeranjang({});
    router.push("/antrian");
  }

  return (
    <>
      <AppHeader
        title="Order"
        right={
          <div className="flex items-center gap-1">
            <CurrentDateTime />
            <button
              type="button"
              aria-label="Kelola menu"
              onClick={() => setMenuBuka(true)}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-ink text-cream active:bg-ink/80"
            >
              <UtensilsCrossed className="size-6" strokeWidth={2.5} />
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
          className={`mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3 ${
            jumlahItem > 0 ? "pb-28" : "pb-6"
          }`}
        >
          {menu.length === 0 && (
            <p className="py-16 text-center text-lg text-muted md:col-span-2 lg:col-span-3">
              {menus.length === 0
                ? "Belum ada menu. Tekan ikon menu di kanan atas untuk menambah."
                : "Menu tidak ditemukan"}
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
          <div className="mx-auto w-full max-w-[390px] px-6 pb-3 md:max-w-[720px] lg:max-w-[1040px]">
            <div className="flex h-[72px] items-center justify-between rounded-[24px] bg-ink pr-3 pl-5">
              <div>
                <p className="text-xs text-cream/75">{jumlahItem} item</p>
                <p className="text-2xl font-extrabold text-cream">
                  {formatRupiah(total)}
                </p>
              </div>
              <Button
                variant="orange"
                onClick={() => setBayarBuka(true)}
                className="w-[132px]"
              >
                Bayar
              </Button>
            </div>
          </div>
        </div>
      )}

      <PaymentDrawer
        open={bayarBuka}
        onClose={() => setBayarBuka(false)}
        lines={lines}
        total={total}
        nextOrderNo={nextOrderNo}
        onPaid={selesaiBayar}
      />

      <MenuDrawer
        open={menuBuka}
        onClose={() => setMenuBuka(false)}
        menus={menus}
      />
    </>
  );
}
