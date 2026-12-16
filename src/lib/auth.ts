// shortcut: login masih admin/12345678 lewat cookie biasa, ganti ke Supabase Auth di Fase 3
const COOKIE = "nasgor-admin";
const USERNAME = "admin";
const PASSWORD = "12345678";

export function login(username: string, password: string) {
  if (username.trim().toLowerCase() !== USERNAME || password !== PASSWORD) {
    return false;
  }
  document.cookie = `${COOKIE}=1; path=/; max-age=43200; samesite=lax`;
  return true;
}

export function logout() {
  document.cookie = `${COOKIE}=; path=/; max-age=0; samesite=lax`;
}
