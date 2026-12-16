import { NextResponse, type NextRequest } from "next/server";
import {
  NAMA_COOKIE,
  koneksiAman,
  opsiCookie,
} from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const aman = koneksiAman(request);
  const respons = NextResponse.json({ ok: true });
  respons.cookies.set(NAMA_COOKIE, "", {
    ...opsiCookie(aman),
    maxAge: 0,
  });
  respons.cookies.set("nasgor-admin", "", { path: "/", maxAge: 0 });
  return respons;
}
