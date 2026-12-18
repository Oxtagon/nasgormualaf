import { cookies } from "next/headers";
import { NAMA_COOKIE, verifikasiToken } from "./session";

export const GALAT_SESI = "Sesi tidak valid. Silakan masuk lagi.";

export async function adaSesi() {
  const token = (await cookies()).get(NAMA_COOKIE)?.value;
  return verifikasiToken(token) !== null;
}

const POLA_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function uuidValid(nilai: string) {
  return POLA_UUID.test(nilai);
}
