"use client";

import { useState } from "react";
import { buatPesanan } from "@/app/(app)/order/actions";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Drawer } from "@/components/drawer";
import { Field, Input } from "@/components/form";
import { formatRupiah } from "@/lib/format";
import type { OrderLine, PaymentMethod } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  lines: OrderLine[];
  total: number;
  nextOrderNo: number;
  onPaid: () => void;
};

export function PaymentDrawer({
  open,
  onClose,
  lines,
  total,
  nextOrderNo,
  onPaid,
}: Props) {
  const [nama, setNama] = useState("");
  const [metode, setMetode] = useState<PaymentMethod>("qris");
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  const jumlahItem = lines.reduce((sum, l) => sum + l.qty, 0);

  function reset() {
    setNama("");
    setMetode("qris");
    setGalat("");
  }

  function tutup() {
    if (menyimpan) return;
    reset();
    onClose();
  }

  async function bayar() {
    if (menyimpan) return;
    setMenyimpan(true);
    setGalat("");
    try {
      const hasil = await buatPesanan({
        nama,
        metode,
        items: lines.map((l) => ({ menuId: l.menuId, qty: l.qty })),
      });
      if (!hasil.ok) {
        setGalat(hasil.galat);
        return;
      }
      reset();
      onPaid();
    } catch {
      setGalat("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <Drawer open={open} title="Pembayaran" onClose={tutup}>
      <Card className="p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-lg font-extrabold">Pesanan #{nextOrderNo}</p>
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
          aria-pressed={metode === "qris"}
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
          aria-pressed={metode === "cash"}
          className={`h-12 flex-1 rounded-full text-lg font-extrabold ${
            metode === "cash"
              ? "bg-ink text-cream"
              : "border-2 border-ink text-ink"
          }`}
        >
          Tunai
        </button>
      </div>
      <p className="mt-2.5 text-[15px] text-muted">
        {metode === "qris"
          ? "Pastikan pembayaran QRIS sudah masuk."
          : "Pastikan uang tunai sudah diterima."}
      </p>

      {galat && (
        <p role="alert" className="mt-4 text-[15px] font-bold text-out">
          {galat}
        </p>
      )}

      <Button
        type="button"
        size="lg"
        disabled={lines.length === 0 || menyimpan}
        onClick={bayar}
        className="mt-5 w-full"
      >
        {menyimpan ? "Menyimpan..." : "Sudah dibayar, masuk antrian"}
      </Button>
    </Drawer>
  );
}
