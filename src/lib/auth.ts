export const KUNCI_SESI_TAB = "nasgor-masuk";

type Hasil = {
  ok: boolean;
  galat: string;
};

function ambilGalat(data: unknown) {
  if (typeof data === "object" && data !== null && "galat" in data) {
    const galat = (data as { galat?: unknown }).galat;
    if (typeof galat === "string") return galat;
  }
  return "";
}

async function kirim(alamat: string, isi: Record<string, string>): Promise<Hasil> {
  try {
    const respons = await fetch(alamat, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(isi),
      credentials: "same-origin",
      cache: "no-store",
    });
    let data: unknown = null;
    try {
      data = await respons.json();
    } catch {
      data = null;
    }
    return { ok: respons.ok, galat: ambilGalat(data) };
  } catch {
    return {
      ok: false,
      galat: "Tidak dapat terhubung ke server. Coba lagi.",
    };
  }
}

export async function login(username: string, password: string) {
  window.localStorage.removeItem("nasgor-password");
  const hasil = await kirim("/api/auth/login", { username, password });
  if (!hasil.ok) return hasil.galat || "Nama Ordal atau password salah.";
  sessionStorage.setItem(KUNCI_SESI_TAB, "1");
  return "";
}

export async function gantiPassword(lama: string, baru: string) {
  const hasil = await kirim("/api/auth/password", { lama, baru });
  if (hasil.ok) return "";
  return hasil.galat || "Password gagal diganti. Coba lagi.";
}

export async function logout() {
  sessionStorage.removeItem(KUNCI_SESI_TAB);
  sessionStorage.removeItem("nasgor-loading");
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    // Tetap arahkan ke login; tanpa cookie yang sah halaman aplikasi akan ditolak.
  }
}
