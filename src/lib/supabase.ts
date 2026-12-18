import { createClient } from "@supabase/supabase-js";

// Kunci anon / publishable memang boleh ada di browser. Kunci secret / service_role tidak boleh.
function kunciBolehDiBrowser(kunci: string) {
  if (kunci.startsWith("sb_secret_")) return false;
  if (!kunci.startsWith("eyJ")) return true;
  try {
    const bagian = kunci.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/") ?? "";
    const isi: unknown = JSON.parse(atob(bagian));
    if (typeof isi !== "object" || isi === null) return false;
    return (isi as { role?: unknown }).role !== "service_role";
  } catch {
    return false;
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

if (!url || !anonKey) {
  throw new Error(
    "Supabase belum diatur. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.",
  );
}
if (!kunciBolehDiBrowser(anonKey)) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY berisi kunci rahasia (secret / service_role). Ganti dengan kunci anon / publishable.",
  );
}

export const supabase = createClient(url, anonKey);
