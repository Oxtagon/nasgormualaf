import type { CashEntry } from "./types";

const FORMAT = "tanggal, tipe (masuk/keluar), kategori, catatan, nominal";

function tanggalSah(tahun: number, bulan: number, hari: number) {
  const d = new Date(Date.UTC(tahun, bulan - 1, hari));
  return (
    bulan >= 1 &&
    bulan <= 12 &&
    d.getUTCFullYear() === tahun &&
    d.getUTCMonth() === bulan - 1 &&
    d.getUTCDate() === hari
  );
}

// Menerima 2026-12-16, 16/12/2026, dan 16-12-2026. Tanggal gaya Indonesia = hari/bulan/tahun.
function normalTanggal(teks: string): string | null {
  let tahun: number;
  let bulan: number;
  let hari: number;

  const iso = teks.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    tahun = Number(iso[1]);
    bulan = Number(iso[2]);
    hari = Number(iso[3]);
  } else {
    const lokal = teks.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (!lokal) return null;
    hari = Number(lokal[1]);
    bulan = Number(lokal[2]);
    tahun = Number(lokal[3]);
  }

  if (!tanggalSah(tahun, bulan, hari)) return null;
  return `${tahun}-${String(bulan).padStart(2, "0")}-${String(hari).padStart(2, "0")}`;
}

function normalTipe(teks: string): "in" | "out" | null {
  const t = teks.toLowerCase();
  if (t === "masuk" || t === "in") return "in";
  if (t === "keluar" || t === "out") return "out";
  return null;
}

// shortcut: catatan dengan baris baru di dalam tanda kutip tidak didukung; tambahkan parser CSV penuh bila perlu.
function pecahKolom(baris: string): string[] {
  const kolom: string[] = [];
  let isi = "";
  let dalamKutip = false;

  for (let i = 0; i < baris.length; i++) {
    const huruf = baris[i];
    if (huruf === '"') {
      if (dalamKutip && baris[i + 1] === '"') {
        isi += '"';
        i++;
      } else {
        dalamKutip = !dalamKutip;
      }
    } else if (huruf === "," && !dalamKutip) {
      kolom.push(isi.trim());
      isi = "";
    } else {
      isi += huruf;
    }
  }
  kolom.push(isi.trim());
  return kolom;
}

export function parseCashCsv(
  teks: string,
): { entries: CashEntry[] } | { error: string } {
  const baris = teks
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((b) => b.trim() !== "");

  const judul = pecahKolom(baris[0] ?? "")[0]?.toLowerCase() ?? "";
  if (judul === "tanggal" || judul === "tgl" || judul === "date") baris.shift();

  if (baris.length === 0) {
    return {
      error: `File kosong atau hanya berisi judul. Gunakan format: ${FORMAT}.`,
    };
  }

  const entries: CashEntry[] = [];
  const galat: string[] = [];

  baris.forEach((isi, i) => {
    const nomor = i + 1;
    const kolom = pecahKolom(isi);
    if (kolom.length !== 5) {
      galat.push(`Baris ${nomor}: harus 5 kolom, ditemukan ${kolom.length}.`);
      return;
    }

    const [tanggalTeks, tipeTeks, kategori, catatan, nominalTeks] = kolom;
    const tanggal = normalTanggal(tanggalTeks);
    const tipe = normalTipe(tipeTeks);
    const nominal = Number(nominalTeks.replace(/\D/g, ""));

    if (!tanggal) {
      galat.push(`Baris ${nomor}: tanggal "${tanggalTeks}" tidak dikenal.`);
    } else if (!tipe) {
      galat.push(`Baris ${nomor}: tipe harus "masuk" atau "keluar".`);
    } else if (!kategori) {
      galat.push(`Baris ${nomor}: kategori kosong.`);
    } else if (nominal <= 0) {
      galat.push(`Baris ${nomor}: nominal "${nominalTeks}" harus angka lebih dari 0.`);
    } else {
      entries.push({
        id: `impor-${Date.now()}-${i}`,
        type: tipe,
        category: kategori,
        amount: nominal,
        note: catatan || kategori,
        date: tanggal,
      });
    }
  });

  if (galat.length > 0) {
    return {
      error: `${galat.slice(0, 3).join(" ")} Perbaiki file lalu impor lagi.`,
    };
  }
  return { entries };
}
