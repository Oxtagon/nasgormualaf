import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const masuk = request.cookies.get("nasgor-admin")?.value === "1";

  if (!masuk && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (masuk && pathname === "/login") {
    return NextResponse.redirect(new URL("/order", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/order",
    "/antrian",
    "/menu",
    "/keuangan",
    "/terlaris",
    "/bayar",
  ],
};
