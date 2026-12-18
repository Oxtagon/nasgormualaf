import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Perintah Prisma (migrasi) memakai koneksi langsung tanpa "-pooler" bila ada.
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
