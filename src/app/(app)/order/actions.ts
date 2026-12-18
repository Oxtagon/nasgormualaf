"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { GALAT_SESI, adaSesi, uuidValid } from "@/lib/server/aksi";
import type {
  Category,
  HasilAksi,
  HasilBuatPesanan,
  PaymentMethod,
} from "@/lib/types";

const KATEGORI: Category[] = [
  "nasi",
  "mie",
  "kwetiau",
  "minuman",
  "tambahan",
];

type InputMenu = {
  name: string;
  category: Category;
  price: number;
  isAvailable: boolean;
};

export async function tambahMenu(input: InputMenu): Promise<HasilAksi> {
  if (!(await adaSesi())) return { ok: false, galat: GALAT_SESI };

  const nama = typeof input?.name === "string" ? input.name.trim() : "";
  if (!nama) return { ok: false, galat: "Nama menu wajib diisi." };
  if (nama.length > 100) {
    return { ok: false, galat: "Nama menu terlalu panjang." };
  }
  if (!KATEGORI.includes(input.category)) {
    return { ok: false, galat: "Kategori menu tidak valid." };
  }
  if (
    !Number.isInteger(input.price) ||
    input.price < 0 ||
    input.price > 2_000_000_000
  ) {
    return { ok: false, galat: "Harga harus angka bulat 0 atau lebih." };
  }
  if (typeof input.isAvailable !== "boolean") {
    return { ok: false, galat: "Pilihan ketersediaan tidak valid." };
  }

  try {
    await prisma.menu.create({
      data: {
        name: nama,
        category: input.category,
        price: input.price,
        isAvailable: input.isAvailable,
      },
    });
    revalidatePath("/order");
    return { ok: true };
  } catch (galat) {
    console.error("Gagal menambah menu:", galat);
    return { ok: false, galat: "Menu gagal disimpan. Coba lagi." };
  }
}

export async function hapusMenu(id: string): Promise<HasilAksi> {
  if (!(await adaSesi())) return { ok: false, galat: GALAT_SESI };
  if (typeof id !== "string" || !uuidValid(id)) {
    return { ok: false, galat: "Menu tidak ditemukan." };
  }

  try {
    const hasil = await prisma.menu.deleteMany({ where: { id } });
    if (hasil.count === 0) {
      return { ok: false, galat: "Menu tidak ditemukan." };
    }
    revalidatePath("/order");
    return { ok: true };
  } catch (galat) {
    console.error("Gagal menghapus menu:", galat);
    return { ok: false, galat: "Menu gagal dihapus. Coba lagi." };
  }
}

type InputPesanan = {
  nama: string;
  metode: PaymentMethod;
  items: { menuId: string; qty: number }[];
};

function pesanDariDb(galat: unknown) {
  const teks = galat instanceof Error ? galat.message : "";
  const pesan = [
    "Pesanan harus berisi minimal satu item",
    "Item pesanan tidak valid",
    "Jumlah item harus lebih dari 0",
    "Menu tidak ditemukan",
    "Metode pembayaran harus qris atau cash",
  ];
  for (const p of pesan) {
    if (teks.includes(p)) return p;
  }
  const tidakTersedia = teks.match(/Menu .+? sedang tidak tersedia/);
  return tidakTersedia?.[0] ?? "";
}

export async function buatPesanan(
  input: InputPesanan,
): Promise<HasilBuatPesanan> {
  if (!(await adaSesi())) return { ok: false, galat: GALAT_SESI };

  const nama = typeof input?.nama === "string" ? input.nama.trim() : "";
  if (nama.length > 120) {
    return { ok: false, galat: "Nama pemesan terlalu panjang." };
  }
  if (input.metode !== "qris" && input.metode !== "cash") {
    return { ok: false, galat: "Metode pembayaran tidak valid." };
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, galat: "Pesanan harus berisi minimal satu item." };
  }
  if (input.items.length > 100) {
    return { ok: false, galat: "Item pesanan terlalu banyak." };
  }

  const itemDb: { menu_id: string; qty: number }[] = [];
  for (const item of input.items) {
    if (
      !item ||
      typeof item.menuId !== "string" ||
      !uuidValid(item.menuId) ||
      !Number.isInteger(item.qty) ||
      item.qty <= 0
    ) {
      return { ok: false, galat: "Item pesanan tidak valid." };
    }
    itemDb.push({ menu_id: item.menuId, qty: item.qty });
  }

  try {
    const hasil = await prisma.$queryRaw<{ order_no: number }[]>`
      select order_no
      from public.create_order(
        ${nama},
        ${input.metode},
        ${JSON.stringify(itemDb)}::jsonb
      )
    `;
    const orderNo = Number(hasil[0]?.order_no);
    if (!orderNo) {
      return { ok: false, galat: "Pesanan gagal disimpan. Coba lagi." };
    }
    revalidatePath("/order");
    revalidatePath("/antrian");
    revalidatePath("/keuangan");
    revalidatePath("/terlaris");
    return { ok: true, orderNo };
  } catch (galat) {
    const pesan = pesanDariDb(galat);
    if (pesan) return { ok: false, galat: pesan };
    console.error("Gagal membuat pesanan:", galat);
    return { ok: false, galat: "Pesanan gagal disimpan. Coba lagi." };
  }
}
