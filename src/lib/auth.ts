// shortcut: login masih admin/12345678 lewat cookie biasa, ganti ke Supabase Auth di Fase 3
const COOKIE = "nasgor-admin";
const USERNAME = "admin";
const PASSWORD_AWAL = "12345678";
// shortcut: password baru disimpan di browser, pindah ke Supabase Auth di Fase 3
const KUNCI_PASSWORD = "nasgor-password";

function passwordSekarang() {
  return window.localStorage.getItem(KUNCI_PASSWORD) ?? PASSWORD_AWAL;
}

export function login(username: string, password: string) {
  if (
    username.trim().toLowerCase() !== USERNAME ||
    password !== passwordSekarang()
  ) {
    return false;
  }
  document.cookie = `${COOKIE}=1; path=/; max-age=43200; samesite=lax`;
  return true;
}

export function gantiPassword(lama: string, baru: string) {
  if (lama !== passwordSekarang()) return "Password sekarang salah.";
  if (baru.length < 8) return "Password baru minimal 8 karakter.";
  window.localStorage.setItem(KUNCI_PASSWORD, baru);
  return "";
}

export function logout() {
  document.cookie = `${COOKIE}=; path=/; max-age=0; samesite=lax`;
}
