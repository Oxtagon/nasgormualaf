import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

// shortcut: password admin masih disimpan sebagai hash di berkas server (.data/admin.json), pindah ke auth terkelola bila perlu
const BERKAS = path.join(process.cwd(), ".data", "admin.json");
const USERNAME_BAWAAN = "admin";
const PASSWORD_BAWAAN = "12345678";
const PANJANG_KUNCI = 64;
const PANJANG_MAKS_PASSWORD = 200;

type DataPassword = {
  versi: 1;
  salt: string;
  hash: string;
};

function turunkan(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, PANJANG_KUNCI, (galat, kunci) => {
      if (galat) reject(galat);
      else resolve(kunci);
    });
  });
}

function samaAman(a: string, b: string) {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function dataValid(nilai: unknown): nilai is DataPassword {
  if (typeof nilai !== "object" || nilai === null) return false;
  const data = nilai as Record<string, unknown>;
  return (
    data.versi === 1 &&
    typeof data.salt === "string" &&
    data.salt.length > 0 &&
    typeof data.hash === "string" &&
    data.hash.length > 0
  );
}

async function bacaTersimpan(): Promise<DataPassword | null> {
  try {
    const teks = await readFile(BERKAS, "utf8");
    const data: unknown = JSON.parse(teks);
    if (!dataValid(data)) throw new Error("Format kredensial tidak dikenal.");
    return data;
  } catch (galat) {
    if ((galat as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw galat;
  }
}

function usernameBenar() {
  return (
    process.env.ADMIN_USERNAME?.trim().toLowerCase() || USERNAME_BAWAAN
  );
}

async function passwordCocok(password: string) {
  const tersimpan = await bacaTersimpan();
  if (!tersimpan) {
    return samaAman(password, process.env.ADMIN_PASSWORD ?? PASSWORD_BAWAAN);
  }

  const salt = Buffer.from(tersimpan.salt, "base64");
  const hash = Buffer.from(tersimpan.hash, "base64");
  const kunci = await turunkan(password, salt);
  return kunci.length === hash.length && timingSafeEqual(kunci, hash);
}

export async function periksaLogin(username: string, password: string) {
  if (username.trim().toLowerCase() !== usernameBenar()) return false;
  return passwordCocok(password);
}

export async function gantiPassword(lama: string, baru: string) {
  if (baru.length < 8) return "Password baru minimal 8 karakter.";
  if (baru.length > PANJANG_MAKS_PASSWORD) return "Password baru terlalu panjang.";

  let cocok = false;
  try {
    cocok = await passwordCocok(lama);
  } catch (galat) {
    console.error("Gagal membaca kredensial:", galat);
    return "Data password di server tidak dapat dibaca.";
  }
  if (!cocok) return "Password sekarang salah.";

  const salt = randomBytes(16);
  const hash = await turunkan(baru, salt);
  const data: DataPassword = {
    versi: 1,
    salt: salt.toString("base64"),
    hash: hash.toString("base64"),
  };

  try {
    await mkdir(path.dirname(BERKAS), { recursive: true });
    const sementara = `${BERKAS}.${process.pid}.tmp`;
    await writeFile(sementara, JSON.stringify(data), {
      encoding: "utf8",
      mode: 0o600,
    });
    await rename(sementara, BERKAS);
  } catch (galat) {
    console.error("Gagal menyimpan password:", galat);
    return "Password gagal disimpan di server.";
  }
  return "";
}
