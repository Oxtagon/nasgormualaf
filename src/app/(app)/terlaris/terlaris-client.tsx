"use client";

import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { Card } from "@/components/card";
import {
  formatBulan,
  formatBulanPendek,
  formatHari,
  formatRupiah,
  formatTanggal,
} from "@/lib/format";
import type { RingkasanTerlaris } from "@/lib/types";

const WARNA_PERINGKAT = ["bg-brand", "bg-[#FFC47E]", "bg-[#FFE0B8]"];

export type PilihanPeriode = {
  iso: string;
  ringkasan: RingkasanTerlaris;
};

type Props = {
  hari: PilihanPeriode[];
  bulan: PilihanPeriode[];
};

const keDate = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

export function TerlarisClient({ hari, bulan }: Props) {
  const [mode, setMode] = useState<"hari" | "bulan">("hari");
  const [idxHari, setIdxHari] = useState(hari.length - 1);
  const [idxBulan, setIdxBulan] = useState(bulan.length - 1);

  const perHari = mode === "hari";
  const pilihan = perHari ? hari[idxHari] : bulan[idxBulan];
  const ringkasan = pilihan.ringkasan;
  const top = ringkasan.top;
  const tertinggi = top[0]?.qty ?? 1;
  const judul = perHari
    ? formatTanggal(keDate(pilihan.iso))
    : formatBulan(keDate(`${pilihan.iso}-01`));

  return (
    <>
      <AppHeader title="Terlaris" />

      <div className="px-6 pt-4 pb-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setMode("hari")}
              className={`h-12 flex-1 rounded-full text-lg font-extrabold ${
                perHari ? "bg-ink text-cream" : "border-2 border-ink text-ink"
              }`}
            >
              Per hari
            </button>
            <button
              type="button"
              onClick={() => setMode("bulan")}
              className={`h-12 flex-1 rounded-full text-lg font-extrabold ${
                perHari ? "border-2 border-ink text-ink" : "bg-ink text-cream"
              }`}
            >
              Per bulan
            </button>
          </div>

          <div className="mt-4 flex gap-1 overflow-x-auto pb-1">
            {perHari
              ? hari.map((p, i) => (
                  <button
                    key={p.iso}
                    type="button"
                    onClick={() => setIdxHari(i)}
                    className={`flex h-[60px] w-[45px] shrink-0 flex-col items-center justify-center rounded-[18px] border-2 border-ink ${
                      idxHari === i ? "bg-ink text-cream" : "text-ink"
                    }`}
                  >
                    <span className="text-sm font-bold">
                      {formatHari(keDate(p.iso))}
                    </span>
                    <span className="text-xl font-extrabold">
                      {Number(p.iso.slice(8, 10))}
                    </span>
                  </button>
                ))
              : bulan.map((p, i) => (
                  <button
                    key={p.iso}
                    type="button"
                    onClick={() => setIdxBulan(i)}
                    className={`flex h-[60px] w-[54px] shrink-0 flex-col items-center justify-center rounded-[18px] border-2 border-ink ${
                      idxBulan === i ? "bg-ink text-cream" : "text-ink"
                    }`}
                  >
                    <span className="text-xl font-extrabold capitalize">
                      {formatBulanPendek(keDate(`${p.iso}-01`))}
                    </span>
                  </button>
                ))}
          </div>

          <h2 className="mt-4 text-[26px]">{judul}</h2>

          <div className="mt-3 flex gap-3">
            <div className="flex-1 rounded-[18px] border-2 border-line bg-white px-4 py-2.5">
              <p className="text-base leading-tight text-muted">
                Pesanan selesai
              </p>
              <p className="mt-0.5 text-[22px] leading-tight font-extrabold">
                {ringkasan.pesanan} order
              </p>
            </div>
            <div className="flex-1 rounded-[18px] border-2 border-line bg-white px-4 py-2.5">
              <p className="text-base leading-tight text-muted">Penjualan</p>
              <p className="mt-0.5 text-[22px] leading-tight font-extrabold">
                {formatRupiah(ringkasan.penjualan)}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="mt-5 mb-3 text-[22px] lg:mt-0">
            Top 3 menu terlaris
          </h2>

          <div className="space-y-2.5">
            {top.length === 0 && (
              <p className="py-10 text-center text-base text-muted">
                Belum ada pesanan selesai pada periode ini.
              </p>
            )}

            {top.map((t, i) => (
              <Card key={t.name} className="flex items-center gap-4 p-4">
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold ${WARNA_PERINGKAT[i]}`}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xl font-extrabold">{t.name}</p>
                    <p className="shrink-0 text-lg font-bold">
                      {t.qty} porsi
                    </p>
                  </div>
                  <div className="mt-2 h-2.5 w-full rounded-full bg-line">
                    <div
                      className="h-2.5 rounded-full bg-ink"
                      style={{ width: `${(t.qty / tertinggi) * 100}%` }}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <p className="mt-6 text-[15px] text-muted">
            Dihitung dari pesanan yang sudah dicentang selesai.
          </p>
        </div>
      </div>
    </>
  );
}
