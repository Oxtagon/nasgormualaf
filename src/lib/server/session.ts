import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const NAMA_COOKIE = "nasgor-sesi";
export const UMUR_SESI_DETIK = 12 * 60 * 60;

type IsiToken = {
  sub: string;
  iat: number;
  exp: number;
};

function ambilRahasia() {
  const rahasia = process.env.AUTH_SECRET;
  if (!rahasia || rahasia.length < 32) return null;
  return rahasia;
}

function tandaTangan(data: string, rahasia: string) {
  return createHmac("sha256", rahasia).update(data).digest("base64url");
}

export function buatToken(username: string) {
  const rahasia = ambilRahasia();
  if (!rahasia) throw new Error("AUTH_SECRET belum diisi atau kurang dari 32 karakter.");

  const sekarang = Math.floor(Date.now() / 1000);
  const isi: IsiToken = {
    sub: username,
    iat: sekarang,
    exp: sekarang + UMUR_SESI_DETIK,
  };
  const bagian = Buffer.from(JSON.stringify(isi), "utf8").toString("base64url");
  return `${bagian}.${tandaTangan(bagian, rahasia)}`;
}

export function verifikasiToken(token: string | undefined | null): IsiToken | null {
  if (!token) return null;
  const rahasia = ambilRahasia();
  if (!rahasia) return null;

  const potongan = token.split(".");
  if (potongan.length !== 2) return null;
  const [bagian, tanda] = potongan;
  if (!bagian || !tanda) return null;

  const harapan = Buffer.from(tandaTangan(bagian, rahasia), "base64url");
  const diterima = Buffer.from(tanda, "base64url");
  if (harapan.length !== diterima.length || !timingSafeEqual(harapan, diterima)) {
    return null;
  }

  try {
    const data: unknown = JSON.parse(Buffer.from(bagian, "base64url").toString("utf8"));
    if (typeof data !== "object" || data === null) return null;
    const isi = data as Partial<IsiToken>;
    if (
      typeof isi.sub !== "string" ||
      typeof isi.iat !== "number" ||
      typeof isi.exp !== "number"
    ) {
      return null;
    }
    if (isi.exp <= Math.floor(Date.now() / 1000)) return null;
    return { sub: isi.sub, iat: isi.iat, exp: isi.exp };
  } catch {
    return null;
  }
}

export function koneksiAman(request: NextRequest) {
  const diteruskan = request.headers.get("x-forwarded-proto");
  if (diteruskan) return diteruskan.split(",")[0]?.trim() === "https";
  return request.nextUrl.protocol === "https:";
}

export function opsiCookie(aman: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: aman,
    path: "/",
  };
}
