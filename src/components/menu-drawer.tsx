"use client";

import { Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { hapusMenu, tambahMenu } from "@/app/(app)/order/actions";
import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { Drawer } from "@/components/drawer";
import { Field, Input } from "@/components/form";
import { formatRupiah } from "@/lib/format";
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

type Props = {
  open: boolean;
  onClose: () => void;
  menus: MenuItem[];
};

export function MenuDrawer({ open, onClose, menus }: Props) {
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState<Category>("nasi");
  const [harga, setHarga] = useState("");
  const [tersedia, setTersedia] = useState(true);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sibuk) return;
    const namaBersih = nama.trim();
    if (!namaBersih) {
      setGalat("Nama menu wajib diisi.");
      setPesan("");
      return;
    }
    const hargaAngka = Number(harga || 0);
    if (!Number.isInteger(hargaAngka) || hargaAngka < 0) {
      setGalat("Harga harus angka bulat 0 atau lebih.");
      setPesan("");
      return;
    }

    setSibuk(true);
    setGalat("");
    setPesan("");
    try {
      const hasil = await tambahMenu({
        name: namaBersih,
        category: kategori,
        price: hargaAngka,
        isAvailable: tersedia,
      });
      if (!hasil.ok) {
        setGalat(hasil.galat);
        return;
      }
      setPesan(`Menu "${namaBersih}" ditambahkan.`);
      setNama("");
      setKategori("nasi");
      setHarga("");
      setTersedia(true);
    } catch {
      setGalat("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSibuk(false);
    }
  }

  async function hapus(menu: MenuItem) {
    if (sibuk) return;
    if (!window.confirm(`Hapus menu "${menu.name}"?`)) return;

    setSibuk(true);
    setGalat("");
    setPesan("");
    try {
      const hasil = await hapusMenu(menu.id);
      if (!hasil.ok) {
        setGalat(hasil.galat);
        return;
      }
      setPesan(`Menu "${menu.name}" dihapus.`);
    } catch {
      setGalat("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <Drawer open={open} title="Menu" onClose={onClose}>
      <form onSubmit={simpan} noValidate>
        <Field label="Nama menu" htmlFor="menu-nama">
          <Input
            id="menu-nama"
            placeholder="Contoh: Nasi goreng"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
        </Field>

        <p className="mt-5 mb-3 text-[15px] font-bold">Kategori</p>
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

        <Field label="Harga" htmlFor="menu-harga" className="mt-5">
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-lg font-extrabold">
              Rp
            </span>
            <Input
              id="menu-harga"
              inputMode="numeric"
              placeholder="0"
              value={harga}
              onChange={(e) => setHarga(e.target.value.replace(/\D/g, ""))}
              className="pl-14"
            />
          </div>
        </Field>

        <label className="mt-5 flex h-11 items-center justify-between">
          <span className="text-[15px] font-bold">Tersedia hari ini</span>
          <input
            type="checkbox"
            checked={tersedia}
            onChange={(e) => setTersedia(e.target.checked)}
            className="size-7 accent-ink"
          />
        </label>

        <Button
          type="submit"
          size="lg"
          disabled={sibuk}
          className="mt-4 w-full"
        >
          {sibuk ? "Menyimpan..." : "Simpan menu"}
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

      <h2 className="mt-8 text-[22px] leading-tight">
        Daftar menu ({menus.length})
      </h2>
      <p className="mt-1 text-sm text-muted">
        Hapus menu yang sudah tidak dijual.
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
              disabled={sibuk}
              onClick={() => hapus(m)}
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-out hover:bg-out/10 active:bg-out/10 disabled:opacity-50"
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
    </Drawer>
  );
}
