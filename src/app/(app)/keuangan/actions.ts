"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { GALAT_SESI, adaSesi } from "@/lib/server/aksi";
import type { HasilAksi } from "@/lib/types";

const KATEGORI_MASUK = ["Penjualan", "Lainnya"];
const KATEGORI_KELUAR = ["Bahan", "Gas", "Gaji", "Lainnya"];

type InputKas = {
  type: "in" | "out";
  category: string;
  amount: number;
  date: string;
  note: string;
};

export async function catatUang(input: InputKas): Promise<HasilAksi> {
  if (!(await adaSesi())) return { ok: false, galat: GALAT_SESI };

  if (input?.type !== "in" && input?.type !== "out") {
    return { ok: false, galat: "Jenis uang tidak valid." };
  }
  const kategori = input.type === "in" ? KATEGORI_MASUK : KATEGORI_KELUAR;
  if (!kategori.includes(input.category)) {
    return { ok: false, galat: "Kategori tidak valid." };
  }
  if (
    !Number.isInteger(input.amount) ||
    input.amount <= 0 ||
    input.amount > 2_000_000_000
  ) {
    return { ok: false, galat: "Nominal harus angka bulat lebih dari 0." };
  }
  if (
    typeof input.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(input.date)
  ) {
    return { ok: false, galat: "Tanggal tidak valid." };
  }
  const tanggal = new Date(`${input.date}T00:00:00.000Z`);
  if (
    Number.isNaN(tanggal.getTime()) ||
    tanggal.toISOString().slice(0, 10) !== input.date
  ) {
    return { ok: false, galat: "Tanggal tidak valid." };
  }
  const catatan = typeof input.note === "string" ? input.note.trim() : "";
  if (catatan.length > 200) {
    return { ok: false, galat: "Catatan terlalu panjang." };
  }

  try {
    await prisma.cashFlow.create({
      data: {
        type: input.type,
        category: input.category,
        amount: input.amount,
        note: catatan || null,
        entryDate: tanggal,
      },
    });
    revalidatePath("/keuangan");
    return { ok: true };
  } catch (galat) {
    console.error("Gagal mencatat uang:", galat);
    return { ok: false, galat: "Catatan uang gagal disimpan. Coba lagi." };
  }
}
