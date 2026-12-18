import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

// Koneksi database hanya untuk server. Jangan diimpor dari komponen klien.
function buatKlien() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("Database belum diatur. Isi DATABASE_URL (Neon) di file .env.");
  }
  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

const simpanGlobal = globalThis as unknown as {
  prisma?: ReturnType<typeof buatKlien>;
};

export const prisma = simpanGlobal.prisma ?? buatKlien();

if (process.env.NODE_ENV !== "production") {
  simpanGlobal.prisma = prisma;
}
