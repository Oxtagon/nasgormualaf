"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { Drawer } from "@/components/drawer";
import { Field, Input } from "@/components/form";
import { formatRupiah } from "@/lib/format";
import { MOCK_ORDERS } from "@/lib/mock";
import type { OrderLine, PaymentMethod } from "@/lib/types";

const NOMOR_BERIKUT = Math.max(...MOCK_ORDERS.map((o) => o.orderNo)) + 1;

type Props = {
  open: boolean;
  onClose: () => void;
  lines: OrderLine[];
  total: number;
  onPaid: () => void;
};

export function PaymentDrawer({ open, onClose, lines, total, onPaid }: Props) {
  const [nama, setNama] = useState("");
  const [metode, setMetode] = useState<PaymentMethod>("qris");
  const [uang, setUang] = useState("");

  const dibayar = Number(uang || 0);
  const kembalian = dibayar - total;
  const tunaiKurang = metode === "cash" && dibayar < total;
  const jumlahItem = lines.reduce((sum, l) => sum + l.qty, 0);

  function reset() {
    setNama("");
    setMetode("qris");
    setUang("");
  }

  function tutup() {
    reset();
    onClose();
  }

  function bayar() {
    reset();
    onPaid();
  }

  return (
    <Drawer open={open} title="Pembayaran" onClose={tutup}>
      <Card className="p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-lg font-extrabold">Pesanan #{NOMOR_BERIKUT}</p>
          <p className="text-sm text-muted">{jumlahItem} item</p>
        </div>
        <div className="mt-1 space-y-0.5">
          {lines.map((l) => (
            <div
              key={l.menuId}
              className="flex justify-between gap-3 text-base leading-tight"
            >
              <span>
                {l.qty}x {l.name}
              </span>
              <span className="shrink-0">
                {formatRupiah(l.price * l.qty)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between border-t-2 border-dashed border-brand/50 pt-2">
          <span className="text-lg font-extrabold">Total</span>
          <span className="text-[22px] font-extrabold">
            {formatRupiah(total)}
          </span>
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

      <p className="mt-4 mb-2.5 text-[15px] font-bold">Metode bayar</p>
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
        <Card className="mt-3 flex items-center gap-4 p-3">
          <div className="flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-[14px] border-2 border-dashed border-ink bg-cream p-2 text-center text-sm leading-tight font-bold">
            QR QRIS warung
          </div>
          <p className="text-[15px] leading-snug">
            Minta pembeli scan, lalu pastikan pembayaran sudah masuk.
          </p>
        </Card>
      ) : (
        <Card className="mt-3 p-4">
          <p className="text-[15px] font-bold">Uang diterima</p>
          <div className="mt-2 flex flex-wrap gap-2">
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
        type="button"
        size="lg"
        disabled={tunaiKurang || lines.length === 0}
        onClick={bayar}
        className="mt-5 w-full"
      >
        Sudah dibayar, masuk antrian
      </Button>
    </Drawer>
  );
}
