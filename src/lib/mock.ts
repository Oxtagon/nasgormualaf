import { formatTanggalPendek } from "./format";
import type { CashEntry, MenuItem, Order } from "./types";

export const MOCK_MENUS: MenuItem[] = [
  { id: "m1", name: "Nasi goreng", category: "nasi", price: 15000, isAvailable: true },
  { id: "m2", name: "Mie goreng", category: "mie", price: 15000, isAvailable: true },
  { id: "m3", name: "Kwetiau goreng", category: "kwetiau", price: 17000, isAvailable: true },
  { id: "m4", name: "Telur ceplok", category: "tambahan", price: 4000, isAvailable: true },
  { id: "m5", name: "Es teh manis", category: "minuman", price: 5000, isAvailable: true },
  { id: "m6", name: "Air mineral", category: "minuman", price: 4000, isAvailable: true },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: "o10",
    orderNo: 10,
    customerName: "Dedi",
    lines: [{ menuId: "m2", name: "Mie goreng", price: 15000, qty: 2 }],
    total: 30000,
    method: "qris",
    status: "waiting",
  },
  {
    id: "o11",
    orderNo: 11,
    customerName: "Sari",
    lines: [
      { menuId: "m3", name: "Kwetiau goreng", price: 17000, qty: 1 },
      { menuId: "m5", name: "Es teh manis", price: 5000, qty: 1 },
    ],
    total: 22000,
    method: "qris",
    status: "waiting",
  },
  {
    id: "o12",
    orderNo: 12,
    customerName: "Budi",
    lines: [
      { menuId: "m1", name: "Nasi goreng", price: 15000, qty: 2 },
      { menuId: "m2", name: "Mie goreng", price: 15000, qty: 1 },
      { menuId: "m4", name: "Telur ceplok", price: 4000, qty: 1 },
    ],
    total: 49000,
    method: "cash",
    status: "waiting",
  },
  {
    id: "o9",
    orderNo: 9,
    customerName: "Rina",
    lines: [{ menuId: "m1", name: "Nasi goreng", price: 15000, qty: 1 }],
    total: 15000,
    method: "qris",
    status: "done",
  },
];

const hariIni = new Date();

function mundur(hari: number) {
  const d = new Date(hariIni);
  d.setDate(d.getDate() - hari);
  return d;
}

export const TANGGAL_7_HARI = Array.from({ length: 7 }, (_, i) => mundur(6 - i));

export const MOCK_CASH: CashEntry[] = [
  {
    id: "c1",
    type: "in",
    category: "Penjualan",
    amount: 690000,
    note: "Penjualan hari ini",
    date: "2026-12-16",
  },
  {
    id: "c2",
    type: "out",
    category: "Bahan",
    amount: 310000,
    note: "Belanja bahan",
    date: "2026-12-16",
  },
  {
    id: "c3",
    type: "out",
    category: "Gas",
    amount: 85000,
    note: "Beli gas",
    date: "2026-12-15",
  },
];

const MASUK_7_HARI = [420, 390, 510, 470, 630, 790, 690];
const KELUAR_7_HARI = [250, 215, 300, 255, 350, 405, 320];
const HARI_7 = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export const CHART_7_HARI = HARI_7.map((label, i) => ({
  label,
  masuk: MASUK_7_HARI[i],
  keluar: KELUAR_7_HARI[i],
}));

export const TANGGAL_30_HARI = Array.from({ length: 30 }, (_, i) => mundur(29 - i));

export const CHART_30_HARI = TANGGAL_30_HARI.map((date, i) => ({
  label: formatTanggalPendek(date),
  masuk: 300 + ((i * 37) % 480),
  keluar: 160 + ((i * 23) % 260),
}));

export const TOP_3_HARI = [
  { name: "Nasi goreng", qty: 24 },
  { name: "Mie goreng", qty: 14 },
  { name: "Kwetiau goreng", qty: 10 },
];

export const RINGKASAN_HARI = { pesanan: 34, penjualan: 690000 };

export const TANGGAL_6_BULAN = Array.from({ length: 6 }, (_, i) => {
  const d = new Date(hariIni.getFullYear(), hariIni.getMonth() - (5 - i), 1);
  return d;
});

export const TOP_3_BULAN = [
  { name: "Nasi goreng", qty: 520 },
  { name: "Mie goreng", qty: 402 },
  { name: "Kwetiau goreng", qty: 288 },
];

export const RINGKASAN_BULAN = { pesanan: 812, penjualan: 16480000 };
