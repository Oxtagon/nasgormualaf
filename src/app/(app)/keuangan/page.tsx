"use client";

import { Plus, Printer } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CashChart } from "@/components/cash-chart";
import { Chip } from "@/components/chip";
import { Drawer } from "@/components/drawer";
import { Field, Input } from "@/components/form";
import {
  formatBulanInput,
  formatRupiah,
  formatTanggalInput,
  formatTanggalPendek,
  formatTanggalTeks,
} from "@/lib/format";
import { cetakLaporanBulanan } from "@/lib/laporan";
import { CHART_7_HARI, CHART_30_HARI, MOCK_CASH } from "@/lib/mock";
import type { CashEntry } from "@/lib/types";

const KATEGORI_MASUK = ["Penjualan", "Lainnya"];
const KATEGORI_KELUAR = ["Bahan", "Gas", "Gaji", "Lainnya"];

export default function KeuanganPage() {
  const [entri, setEntri] = useState<CashEntry[]>(MOCK_CASH);
  const [rentang, setRentang] = useState<"7" | "30">("7");
  const [drawerBuka, setDrawerBuka] = useState(false);
  const [bulanLaporan, setBulanLaporan] = useState(
    formatTanggalInput(new Date()).slice(0, 7),
  );
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);

  const [tipe, setTipe] = useState<"in" | "out">("in");
  const [kategori, setKategori] = useState("Penjualan");
  const [nominal, setNominal] = useState("");
  const [tanggal, setTanggal] = useState(formatTanggalInput(new Date()));
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState("");

  const kategoriAktif = tipe === "in" ? KATEGORI_MASUK : KATEGORI_KELUAR;

  function gantiTipe(next: "in" | "out") {
    setTipe(next);
    setKategori(next === "in" ? KATEGORI_MASUK[0] : KATEGORI_KELUAR[0]);
  }

  function tutup() {
    setDrawerBuka(false);
    setNominal("");
    setCatatan("");
    setGalat("");
    setTipe("in");
    setKategori(KATEGORI_MASUK[0]);
    setTanggal(formatTanggalInput(new Date()));
  }

  function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const jumlah = Number(nominal || 0);
    if (jumlah <= 0) {
      setGalat("Nominal harus lebih dari 0.");
      return;
    }
    setGalat("");
    setEntri((list) => [
      {
        id: `baru-${list.length}`,
        type: tipe,
        category: kategori,
        amount: jumlah,
        note: catatan || kategori,
        date: tanggal,
      },
      ...list,
    ]);
    tutup();
  }

  function cetak() {
    if (!bulanLaporan) {
      setPesan({ ok: false, teks: "Pilih bulan laporan dulu." });
      return;
    }
    if (cetakLaporanBulanan(entri, bulanLaporan)) {
      setPesan({
        ok: true,
        teks: 'Jendela cetak dibuka. Pilih "Simpan sebagai PDF".',
      });
    } else {
      setPesan({
        ok: false,
        teks: "Jendela cetak diblokir. Izinkan jendela baru lalu coba lagi.",
      });
    }
  }

  const data = rentang === "7" ? CHART_7_HARI : CHART_30_HARI;
  const bulanTersedia = Array.from(
    new Set([
      formatTanggalInput(new Date()).slice(0, 7),
      ...entri.map((e) => e.date.slice(0, 7)),
    ]),
  ).sort((a, b) => b.localeCompare(a));

  return (
    <>
      <AppHeader
        title="Keuangan"
        right={
          <button
            type="button"
            onClick={() => setDrawerBuka(true)}
            className="flex h-11 items-center gap-1 rounded-full bg-ink px-4 text-base font-bold text-cream"
          >
            <Plus className="size-5" strokeWidth={3} />
            Catat uang
          </button>
        }
      />

      <div className="px-6 pt-4 pb-6 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div>
          <div data-reveal="" className="rounded-[22px] bg-ink px-5 py-4">
          <p className="text-base text-cream/80">Saldo minggu ini</p>
          <p className="mt-1 font-display text-[34px] leading-none text-cream">
            {formatRupiah(1790000)}
          </p>
        </div>

        <div className="mt-3 flex gap-3">
          <div data-reveal="" className="flex-1 rounded-[18px] border-2 border-in bg-white px-3 py-1.5">
            <p className="text-base leading-tight font-bold text-in">Uang masuk</p>
            <p className="text-[22px] leading-tight font-extrabold whitespace-nowrap">
              {formatRupiah(3860000)}
            </p>
          </div>
          <div data-reveal="" className="flex-1 rounded-[18px] border-2 border-dashed border-out bg-white px-3 py-1.5">
            <p className="text-base leading-tight font-bold text-out">Uang keluar</p>
            <p className="text-[22px] leading-tight font-extrabold whitespace-nowrap">
              {formatRupiah(2070000)}
            </p>
          </div>
        </div>

        <Card className="mt-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] whitespace-nowrap">Grafik harian</h2>
            <div className="flex gap-2">
              <Chip
                active={rentang === "7"}
                onClick={() => setRentang("7")}
                className="h-10 px-2.5 text-sm"
              >
                7 hari
              </Chip>
              <Chip
                active={rentang === "30"}
                onClick={() => setRentang("30")}
                className="h-10 px-2.5 text-sm"
              >
                30 hari
              </Chip>
            </div>
          </div>

          <CashChart data={data} interval={rentang === "7" ? 0 : 5} />

          <div className="mt-2 flex items-center gap-4">
            <span className="flex items-center gap-2 text-[15px] font-bold">
              <span className="w-6 border-t-[3px] border-in" />
              Masuk
            </span>
            <span className="flex items-center gap-2 text-[15px] font-bold">
              <span className="w-6 border-t-[3px] border-dashed border-out" />
              Keluar
            </span>
            <span className="ml-auto text-sm text-muted">
              Satuan: ribu rupiah
            </span>
          </div>
        </Card>
        </div>

        <div className="mt-4 lg:mt-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-[22px] leading-tight">Transaksi terbaru</h2>
            <button
              type="button"
              onClick={cetak}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink px-3 text-[15px] font-extrabold"
            >
              <Printer className="size-5" strokeWidth={3} />
              Cetak PDF
            </button>
          </div>
          <div className="mb-2 flex items-center gap-2">
            <label
              htmlFor="bulan-laporan"
              className="text-sm font-bold text-muted"
            >
              Bulan laporan
            </label>
            <select
              id="bulan-laporan"
              value={bulanLaporan}
              onChange={(e) => setBulanLaporan(e.target.value)}
              className="h-11 w-[190px] rounded-full border-2 border-ink bg-white px-4 text-[15px] font-bold"
            >
              {bulanTersedia.map((b) => (
                <option key={b} value={b}>
                  {formatBulanInput(b)}
                </option>
              ))}
            </select>
          </div>
          {pesan && (
            <p
              role={pesan.ok ? "status" : "alert"}
              className={`mb-2 text-[15px] font-bold ${
                pesan.ok ? "text-in" : "text-out"
              }`}
            >
              {pesan.teks}
            </p>
          )}
          <div>
            {entri.map((e) => (
              <div
                data-reveal=""
                key={e.id}
                className="flex items-center justify-between gap-3 border-b-2 border-line py-2"
              >
                <div className="min-w-0">
                  <p className="text-lg leading-tight font-bold">{e.note}</p>
                  <p className="text-[15px] leading-tight text-muted">
                    {formatTanggalPendek(new Date(e.date))},{" "}
                    {e.category.toLowerCase()}
                  </p>
                </div>
                <p
                  className={`shrink-0 text-lg font-extrabold ${
                    e.type === "in" ? "text-in" : "text-out"
                  }`}
                >
                  {e.type === "in" ? "+" : "-"} {formatRupiah(e.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Drawer open={drawerBuka} title="Catat uang" onClose={tutup}>
        <form onSubmit={simpan}>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => gantiTipe("in")}
              className={`h-12 flex-1 rounded-full text-lg font-extrabold ${
                tipe === "in"
                  ? "bg-in text-white"
                  : "border-2 border-in text-in"
              }`}
            >
              Uang masuk
            </button>
            <button
              type="button"
              onClick={() => gantiTipe("out")}
              className={`h-12 flex-1 rounded-full text-lg font-extrabold ${
                tipe === "out"
                  ? "bg-out text-white"
                  : "border-2 border-out text-out"
              }`}
            >
              Uang keluar
            </button>
          </div>

          <Field label="Nominal" htmlFor="nominal" className="mt-4">
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-lg font-extrabold">
                Rp
              </span>
              <Input
                id="nominal"
                inputMode="numeric"
                placeholder="0"
                value={nominal}
                onChange={(e) => setNominal(e.target.value.replace(/\D/g, ""))}
                className="pl-14"
              />
            </div>
          </Field>

          <p className="mt-4 mb-3.5 text-[15px] font-bold">Kategori</p>
          <div className="flex flex-wrap gap-2">
            {kategoriAktif.map((k) => (
              <Chip
                key={k}
                active={kategori === k}
                onClick={() => setKategori(k)}
                className="h-10 px-4 text-[15px]"
              >
                {k}
              </Chip>
            ))}
          </div>

          <div className="mt-4 flex gap-3">
            <Field label="Tanggal" htmlFor="tanggal" className="w-[152px]">
              <div className="relative">
                <div className="flex h-[54px] items-center rounded-[18px] border-2 border-ink bg-white px-5 text-lg">
                  {formatTanggalTeks(tanggal)}
                </div>
                <input
                  id="tanggal"
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
            </Field>
            <Field label="Catatan" htmlFor="catatan" className="flex-1">
              <Input
                id="catatan"
                placeholder="Contoh: beli gas"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </Field>
          </div>

          {galat && (
            <p role="alert" className="mt-3 text-[15px] font-bold text-out">
              {galat}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            variant={tipe === "in" ? "blue" : "dark"}
            className="mt-6 w-full"
          >
            Simpan uang {tipe === "in" ? "masuk" : "keluar"}
          </Button>
        </form>
      </Drawer>
    </>
  );
}
