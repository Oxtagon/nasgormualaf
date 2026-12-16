"use client";

import { useRouter } from "next/navigation";
import { useMemo, useSyncExternalStore, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { Field, Input } from "@/components/form";
import { formatRupiah } from "@/lib/format";
import { MOCK_ORDERS } from "@/lib/mock";
import type { OrderLine, PaymentMethod } from "@/lib/types";

const NOMOR_BERIKUT = Math.max(...MOCK_ORDERS.map((o) => o.orderNo)) + 1;
const tidakBerubah = () => () => {};
const bacaKeranjang = () => sessionStorage.getItem("nasgor-cart");

export default function BayarPage() {
  const router = useRouter();
  const mentah = useSyncExternalStore(tidakBerubah, bacaKeranjang, () => null);
  const lines = useMemo<OrderLine[]>(() => {
    if (!mentah) return [];
    try {
      return JSON.parse(mentah) as OrderLine[];
    } catch {
      return [];
    }
  }, [mentah]);

  const [nama, setNama] = useState("");
  const [metode, setMetode] = useState<PaymentMethod>("qris");
  const [uang, setUang] = useState("");

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[390px]">
        <AppHeader title="Pembayaran" back="/order" />
        <p className="px-6 py-16 text-center text-lg text-muted">
          Keranjang masih kosong. Pilih menu dulu di layar Order.
        </p>
      </div>
    );
  }

  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const dibayar = Number(uang || 0);
  const kembalian = dibayar - total;
  const tunaiKurang = metode === "cash" && dibayar < total;

  return (
    <div className="mx-auto w-full max-w-[390px]">
      <AppHeader title="Pembayaran" back="/order" />

      <div className="px-6 pt-4 pb-8">
        <Card className="p-5">
          <p className="text-xl font-extrabold">Pesanan #{NOMOR_BERIKUT}</p>
          <div className="mt-2 space-y-0.5">
            {lines.map((l) => (
              <div
                key={l.menuId}
                className="flex justify-between text-lg leading-tight"
              >
                <span>
                  {l.qty}x {l.name}
                </span>
                <span>{formatRupiah(l.price * l.qty)}</span>
              </div>
            ))}
          </div>
          <div className="my-3 border-t-2 border-dashed border-brand/50" />
          <div className="flex items-center justify-between">
            <span className="text-xl font-extrabold">Total</span>
            <span className="text-2xl font-extrabold">{formatRupiah(total)}</span>
          </div>
        </Card>

        <Field label="Nama pemesan" htmlFor="pemesan" className="mt-4">
          <Input
            id="pemesan"
            placeholder="Contoh: Budi atau Meja 3"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
        </Field>

        <p className="mt-4 mb-3 text-[15px] font-bold">Metode bayar</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setMetode("qris")}
            className={`h-12 flex-1 rounded-full text-lg font-extrabold ${
              metode === "qris"
                ? "bg-ink text-cream"
                : "border-2 border-ink text-ink"
            }`}
          >
            QRIS
          </button>
          <button
            type="button"
            onClick={() => setMetode("cash")}
            className={`h-12 flex-1 rounded-full text-lg font-extrabold ${
              metode === "cash"
                ? "bg-ink text-cream"
                : "border-2 border-ink text-ink"
            }`}
          >
            Tunai
          </button>
        </div>

        {metode === "qris" ? (
          <Card className="mt-4 flex gap-4 p-4">
            <div className="flex size-[132px] shrink-0 items-center justify-center rounded-[18px] border-2 border-dashed border-ink bg-cream p-2 text-center text-[15px] leading-tight font-bold">
              QR QRIS warung
            </div>
            <p className="text-lg leading-snug">
              Minta pembeli scan, lalu pastikan pembayaran sudah masuk.
            </p>
          </Card>
        ) : (
          <Card className="mt-4 p-4">
            <p className="text-[15px] font-bold">Uang diterima</p>
            <div className="mt-2 flex gap-2">
              <Chip
                active={dibayar === total}
                onClick={() => setUang(String(total))}
                className="h-10 px-3 text-[15px]"
              >
                Uang pas
              </Chip>
              {[50000, 100000].map((n) => (
                <Chip
                  key={n}
                  active={dibayar === n}
                  onClick={() => setUang(String(n))}
                  className="h-10 px-3 text-[15px]"
                >
                  {formatRupiah(n)}
                </Chip>
              ))}
            </div>
            <Input
              inputMode="numeric"
              placeholder="Nominal lain"
              aria-label="Nominal uang diterima"
              value={uang}
              onChange={(e) => setUang(e.target.value.replace(/\D/g, ""))}
              className="mt-3"
            />
            {uang !== "" && (
              <p
                className={`mt-2 text-lg font-bold ${tunaiKurang ? "text-out" : "text-in"}`}
              >
                {tunaiKurang
                  ? `Uang kurang ${formatRupiah(-kembalian)}`
                  : `Kembalian ${formatRupiah(kembalian)}`}
              </p>
            )}
          </Card>
        )}

        <Button
          size="lg"
          disabled={tunaiKurang}
          onClick={() => router.push("/antrian")}
          className="mt-6 w-full"
        >
          Sudah dibayar, masuk antrian
        </Button>
      </div>
    </div>
  );
}
