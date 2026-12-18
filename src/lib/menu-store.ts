import { MOCK_MENUS } from "./mock";
import type { MenuItem } from "./types";

// shortcut: menu masih di memori, hilang saat halaman dimuat ulang; pindah ke database (Prisma) di Fase 4
let menus: MenuItem[] = MOCK_MENUS;
const listener = new Set<() => void>();

function beriTahu() {
  listener.forEach((l) => l());
}

export function subscribeMenus(callback: () => void) {
  listener.add(callback);
  return () => {
    listener.delete(callback);
  };
}

export function getMenus() {
  return menus;
}

export function getMenusServer() {
  return MOCK_MENUS;
}

export function tambahMenu(menu: MenuItem) {
  menus = [...menus, menu];
  beriTahu();
}

export function hapusMenu(id: string) {
  menus = menus.filter((m) => m.id !== id);
  beriTahu();
}
