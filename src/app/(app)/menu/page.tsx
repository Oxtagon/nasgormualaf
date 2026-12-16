"use client";

import { useState, type FormEvent } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { Field, Input } from "@/components/form";
import type { Category } from "@/lib/types";

const KATEGORI: { value: Category; label: string }[] = [
  { value: "nasi", label: "Nasi" },
  { value: "mie", label: "Mie" },
  { value: "kwetiau", label: "Kwetiau" },
  { value: "minuman", label: "Minuman" },
  { value: "tambahan", label: "Tambahan" },
];

export default function MenuPage() {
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
    setGalat("");
    setPesan(`Menu "${nama.trim()}" tersimpan. Belum masuk database.`);
    setNama("");
    setKategori("nasi");
    setHarga("");
    setTersedia(true);
  }

  return (
    <>
      <AppHeader title="Tambah menu" back="/order" />

      <form onSubmit={simpan} className="px-6 pt-4" noValidate>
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
    </>
  );
}
