import { prisma } from "@/lib/prisma";
import {
  formatHari,
  formatTanggalInput,
  formatTanggalPendek,
  geserTanggal,
} from "@/lib/format";
import type { CashEntry, GrafikKas } from "@/lib/types";
import { KeuanganClient } from "./keuangan-client";

export default async function KeuanganPage() {
  const rows = await prisma.cashFlow.findMany({
    orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
  });

  const entri: CashEntry[] = rows.map((e) => ({
    id: e.id,
    type: e.type === "out" ? "out" : "in",
    category: e.category,
    amount: e.amount,
    note: e.note ?? e.category,
    date: formatTanggalInput(e.entryDate),
  }));

  const hariIni = formatTanggalInput(new Date());
  const tanggal7 = Array.from({ length: 7 }, (_, i) =>
    geserTanggal(hariIni, i - 6),
  );
  const tanggal30 = Array.from({ length: 30 }, (_, i) =>
    geserTanggal(hariIni, i - 29),
  );

  const perTanggal = new Map<string, { masuk: number; keluar: number }>();
  for (const e of entri) {
    const isi = perTanggal.get(e.date) ?? { masuk: 0, keluar: 0 };
    if (e.type === "in") isi.masuk += e.amount;
    else isi.keluar += e.amount;
    perTanggal.set(e.date, isi);
  }

  const keDate = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
  const buatGrafik = (
    tanggal: string[],
    label: (iso: string) => string,
  ): GrafikKas[] =>
    tanggal.map((iso) => {
      const isi = perTanggal.get(iso);
      return {
        label: label(iso),
        masuk: Math.round((isi?.masuk ?? 0) / 1000),
        keluar: Math.round((isi?.keluar ?? 0) / 1000),
      };
    });

  const awalMinggu = tanggal7[0];
  let masuk = 0;
  let keluar = 0;
  for (const e of entri) {
    if (e.date < awalMinggu || e.date > hariIni) continue;
    if (e.type === "in") masuk += e.amount;
    else keluar += e.amount;
  }

  return (
    <KeuanganClient
      entri={entri}
      ringkasan={{ saldo: masuk - keluar, masuk, keluar }}
      grafik7={buatGrafik(tanggal7, (iso) => formatHari(keDate(iso)))}
      grafik30={buatGrafik(tanggal30, (iso) => formatTanggalPendek(keDate(iso)))}
      hariIni={hariIni}
    />
  );
}
