"use client";

import { Trash2 } from "lucide-react";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { Field, Input } from "@/components/form";
import { formatRupiah } from "@/lib/format";
import {
  getMenus,
  getMenusServer,
  hapusMenu,
  subscribeMenus,
  tambahMenu,
} from "@/lib/menu-store";
import type { Category, MenuItem } from "@/lib/types";

const KATEGORI: { value: Category; label: string }[] = [
  { value: "nasi", label: "Nasi" },
  { value: "mie", label: "Mie" },
  { value: "kwetiau", label: "Kwetiau" },
  { value: "minuman", label: "Minuman" },
  { value: "tambahan", label: "Tambahan" },
];

function labelKategori(category: Category) {
  return KATEGORI.find((k) => k.value === category)?.label ?? category;
}

export default function MenuPage() {
  const menus = useSyncExternalStore(subscribeMenus, getMenus, getMenusServer);
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState<Category>("nasi");
  const [harga, setHarga] = useState("");
  const [tersedia, setTersedia] = useState(true);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");

  function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!nama.trim()) {
      setGalat("Nama menu wajib diisi.");
      setPesan("");
      return;
    }
    const baru: MenuItem = {
      id: `m-${Date.now()}`,
      name: nama.trim(),
      category: kategori,
      price: Number(harga || 0),
      isAvailable: tersedia,
    };
    tambahMenu(baru);
    setGalat("");
    setPesan(`Menu "${baru.name}" ditambahkan (sementara, belum ke database).`);
    setNama("");
    setKategori("nasi");
    setHarga("");
    setTersedia(true);
  }

  function hapus(menu: MenuItem) {
    if (!window.confirm(`Hapus menu "${menu.name}"?`)) return;
    hapusMenu(menu.id);
    setGalat("");
    setPesan(`Menu "${menu.name}" dihapus.`);
  }

  return (
    <>
      <AppHeader title="Tambah menu" back="/order" />

      <div className="px-6 pt-4 pb-8 md:mx-auto md:max-w-[640px] lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-2 lg:items-start lg:gap-8">
        <form onSubmit={simpan} noValidate>
          <Field label="Nama menu" htmlFor="nama">
            <Input
              id="nama"
              placeholder="Contoh: Nasi goreng"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </Field>

          <p className="mt-6 mb-3.5 text-[15px] font-bold">Kategori</p>
          <div className="flex flex-wrap gap-2">
            {KATEGORI.map((k) => (
              <Chip
                key={k.value}
                active={kategori === k.value}
                onClick={() => setKategori(k.value)}
              >
                {k.label}
              </Chip>
            ))}
          </div>

          <Field label="Harga" htmlFor="harga" className="mt-6">
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-lg font-extrabold">
                Rp
              </span>
              <Input
                id="harga"
                inputMode="numeric"
                placeholder="0"
                value={harga}
                onChange={(e) => setHarga(e.target.value.replace(/\D/g, ""))}
                className="pl-14"
              />
            </div>
          </Field>

          <label className="mt-6 flex h-11 items-center justify-between">
            <span className="text-[15px] font-bold">Tersedia hari ini</span>
            <input
              type="checkbox"
              checked={tersedia}
              onChange={(e) => setTersedia(e.target.checked)}
              className="size-7 accent-ink"
            />
          </label>

          <Button type="submit" size="lg" className="mt-5 w-full">
            Simpan menu
          </Button>

          {galat && (
            <p role="alert" className="mt-4 text-[15px] font-bold text-out">
              {galat}
            </p>
          )}
          {pesan && (
            <p role="status" className="mt-4 text-[15px] font-bold text-in">
              {pesan}
            </p>
          )}
        </form>

        <section className="mt-10 lg:mt-0">
          <h2 className="text-[22px] leading-tight">
            Daftar menu ({menus.length})
          </h2>
          <p className="mt-1 text-sm text-muted">
            Hapus menu yang sudah tidak dijual. Perubahan masih sementara, belum
            masuk database.
          </p>

          <div className="mt-3 space-y-2">
            {menus.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 rounded-[18px] border-2 border-line bg-white px-3 py-2"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-avatar text-lg font-extrabold">
                  {m.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base leading-tight font-extrabold">
                    {m.name}
                  </p>
                  <p className="text-sm leading-tight text-muted">
                    {formatRupiah(m.price)} · {labelKategori(m.category)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Hapus ${m.name}`}
                  onClick={() => hapus(m)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-out hover:bg-out/10 active:bg-out/10"
                >
                  <Trash2 className="size-5" strokeWidth={2.5} />
                </button>
              </div>
            ))}

            {menus.length === 0 && (
              <p className="py-10 text-center text-base text-muted">
                Belum ada menu.
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
