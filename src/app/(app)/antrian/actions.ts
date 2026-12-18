"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { GALAT_SESI, adaSesi, uuidValid } from "@/lib/server/aksi";
import type { HasilAksi } from "@/lib/types";

export async function ubahStatusPesanan(
  id: string,
  status: "waiting" | "done",
): Promise<HasilAksi> {
  if (!(await adaSesi())) return { ok: false, galat: GALAT_SESI };
  if (typeof id !== "string" || !uuidValid(id)) {
    return { ok: false, galat: "Pesanan tidak ditemukan." };
  }
  if (status !== "waiting" && status !== "done") {
    return { ok: false, galat: "Status pesanan tidak valid." };
  }

  try {
    const hasil = await prisma.order.updateMany({
      where: { id },
      data: {
        status,
        doneAt: status === "done" ? new Date() : null,
      },
    });
    if (hasil.count === 0) {
      return { ok: false, galat: "Pesanan tidak ditemukan." };
    }
    revalidatePath("/antrian");
    revalidatePath("/terlaris");
    return { ok: true };
  } catch (galat) {
    console.error("Gagal mengubah status pesanan:", galat);
    return { ok: false, galat: "Status pesanan gagal disimpan. Coba lagi." };
  }
}
