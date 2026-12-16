import { NextResponse, type NextRequest } from "next/server";
import { gantiPassword } from "@/lib/server/kredensial";
import { NAMA_COOKIE, verifikasiToken } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(NAMA_COOKIE)?.value;
  if (!verifikasiToken(token)) {
    return NextResponse.json(
      { galat: "Sesi tidak valid. Silakan masuk lagi." },
      { status: 401 },
    );
  }

  let data: unknown;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ galat: "Permintaan tidak valid." }, { status: 400 });
  }

  const isi = data as { lama?: unknown; baru?: unknown } | null;
  if (
    !isi ||
    typeof isi.lama !== "string" ||
    typeof isi.baru !== "string" ||
    !isi.lama ||
    !isi.baru
  ) {
    return NextResponse.json(
      { galat: "Password sekarang dan password baru wajib diisi." },
      { status: 400 },
    );
  }

  const salah = await gantiPassword(isi.lama, isi.baru);
  if (salah) {
    return NextResponse.json({ galat: salah }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
