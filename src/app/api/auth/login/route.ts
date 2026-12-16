import { NextResponse, type NextRequest } from "next/server";
import { periksaLogin } from "@/lib/server/kredensial";
import {
  NAMA_COOKIE,
  buatToken,
  koneksiAman,
  opsiCookie,
} from "@/lib/server/session";

export const runtime = "nodejs";

const MAKS_GAGAL = 5;
const JENDELA_MS = 5 * 60 * 1000;
const percobaan = new Map<string, { jumlah: number; mulai: number }>();

function kunciKlien(request: NextRequest) {
  const diteruskan = request.headers.get("x-forwarded-for");
  const ip =
    diteruskan?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "lokal";
  return ip.slice(0, 100);
}

function sisaBlokir(kunci: string) {
  const sekarang = Date.now();
  const data = percobaan.get(kunci);
  if (!data) return 0;
  const lewat = sekarang - data.mulai;
  if (lewat > JENDELA_MS) {
    percobaan.delete(kunci);
    return 0;
  }
  if (data.jumlah < MAKS_GAGAL) return 0;
  return Math.max(1, Math.ceil((JENDELA_MS - lewat) / 1000));
}

function catatGagal(kunci: string) {
  const sekarang = Date.now();
  const data = percobaan.get(kunci);
  if (!data || sekarang - data.mulai > JENDELA_MS) {
    percobaan.set(kunci, { jumlah: 1, mulai: sekarang });
  } else {
    data.jumlah += 1;
  }

  if (percobaan.size > 1000) {
    for (const [k, v] of percobaan) {
      if (sekarang - v.mulai > JENDELA_MS) percobaan.delete(k);
    }
  }
}

export async function POST(request: NextRequest) {
  const kunci = kunciKlien(request);
  const tunggu = sisaBlokir(kunci);
  if (tunggu > 0) {
    return NextResponse.json(
      { galat: "Terlalu banyak percobaan masuk. Coba lagi beberapa menit lagi." },
      { status: 429, headers: { "Retry-After": String(tunggu) } },
    );
  }

  let data: unknown;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ galat: "Permintaan tidak valid." }, { status: 400 });
  }

  const masuk = data as { username?: unknown; password?: unknown } | null;
  if (
    !masuk ||
    typeof masuk.username !== "string" ||
    typeof masuk.password !== "string" ||
    !masuk.username.trim() ||
    !masuk.password
  ) {
    return NextResponse.json(
      { galat: "Nama Ordal dan password wajib diisi." },
      { status: 400 },
    );
  }
  if (masuk.username.length > 100 || masuk.password.length > 200) {
    return NextResponse.json(
      { galat: "Nama Ordal atau password salah." },
      { status: 401 },
    );
  }

  let cocok = false;
  try {
    cocok = await periksaLogin(masuk.username, masuk.password);
  } catch (galat) {
    console.error("Gagal memeriksa login:", galat);
    return NextResponse.json(
      { galat: "Server sedang bermasalah. Coba lagi nanti." },
      { status: 500 },
    );
  }

  if (!cocok) {
    catatGagal(kunci);
    return NextResponse.json(
      { galat: "Nama Ordal atau password salah." },
      { status: 401 },
    );
  }

  percobaan.delete(kunci);
  const aman = koneksiAman(request);
  const respons = NextResponse.json({ ok: true });
  try {
    respons.cookies.set(NAMA_COOKIE, buatToken(masuk.username.trim()), opsiCookie(aman));
  } catch (galat) {
    console.error("Gagal membuat sesi:", galat);
    return NextResponse.json(
      { galat: "Server belum dikonfigurasi dengan benar." },
      { status: 500 },
    );
  }
  respons.cookies.set("nasgor-admin", "", { path: "/", maxAge: 0 });
  return respons;
}
