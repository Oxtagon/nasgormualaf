import { formatTanggalInput, geserTanggal } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { RingkasanTerlaris } from "@/lib/types";
import { TerlarisClient, type PilihanPeriode } from "./terlaris-client";

type Agregat = {
  pesanan: number;
  penjualan: number;
  qty: Map<string, number>;
};

function tambahAgregat(
  peta: Map<string, Agregat>,
  kunci: string,
  total: number,
  items: { name: string; qty: number }[],
) {
  const isi = peta.get(kunci) ?? {
    pesanan: 0,
    penjualan: 0,
    qty: new Map<string, number>(),
  };
  isi.pesanan += 1;
  isi.penjualan += total;
  for (const item of items) {
    isi.qty.set(item.name, (isi.qty.get(item.name) ?? 0) + item.qty);
  }
  peta.set(kunci, isi);
}

function ringkas(peta: Map<string, Agregat>, kunci: string): RingkasanTerlaris {
  const isi = peta.get(kunci);
  if (!isi) return { pesanan: 0, penjualan: 0, top: [] };
  const top = [...isi.qty.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([name, qty]) => ({ name, qty }));
  return { pesanan: isi.pesanan, penjualan: isi.penjualan, top };
}

export default async function TerlarisPage() {
  const hariIni = formatTanggalInput(new Date());
  const tanggal7 = Array.from({ length: 7 }, (_, i) =>
    geserTanggal(hariIni, i - 6),
  );

  const [tahunStr, bulanStr] = hariIni.split("-");
  const tahun = Number(tahunStr);
  const bulan = Number(bulanStr);
  const bulan6 = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(tahun, bulan - 1 - (5 - i), 1));
    return d.toISOString().slice(0, 7);
  });

  const awal = new Date(`${bulan6[0]}-01T00:00:00.000Z`);
  const orders = await prisma.order.findMany({
    where: { status: "done", orderDate: { gte: awal } },
    select: {
      orderDate: true,
      total: true,
      items: { select: { name: true, qty: true } },
    },
  });

  const perHari = new Map<string, Agregat>();
  const perBulan = new Map<string, Agregat>();
  for (const order of orders) {
    const tanggal = formatTanggalInput(order.orderDate);
    tambahAgregat(perHari, tanggal, order.total, order.items);
    tambahAgregat(perBulan, tanggal.slice(0, 7), order.total, order.items);
  }

  const hari: PilihanPeriode[] = tanggal7.map((iso) => ({
    iso,
    ringkasan: ringkas(perHari, iso),
  }));
  const bulanList: PilihanPeriode[] = bulan6.map((iso) => ({
    iso,
    ringkasan: ringkas(perBulan, iso),
  }));

  return <TerlarisClient hari={hari} bulan={bulanList} />;
}
