import { NextResponse, type NextRequest } from "next/server";
import { NAMA_COOKIE, verifikasiToken } from "@/lib/server/session";

const RUTE_API_PUBLIK = new Set(["/api/auth/login", "/api/auth/logout"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(NAMA_COOKIE)?.value;
  const masuk = verifikasiToken(token) !== null;

  if (pathname.startsWith("/api/")) {
    if (RUTE_API_PUBLIK.has(pathname)) return NextResponse.next();
    if (!masuk) {
      return NextResponse.json(
        { galat: "Sesi tidak valid. Silakan masuk lagi." },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  if (pathname === "/login") {
    const respons = NextResponse.next();
    respons.headers.set("Cache-Control", "no-store");
    return respons;
  }

  if (!masuk) {
    const respons = NextResponse.redirect(new URL("/login", request.url));
    respons.headers.set("Cache-Control", "no-store");
    return respons;
  }

  const respons = NextResponse.next();
  respons.headers.set("Cache-Control", "no-store, max-age=0");
  return respons;
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/order",
    "/antrian",
    "/keuangan",
    "/terlaris",
    "/pengaturan",
    "/api/:path*",
  ],
};
