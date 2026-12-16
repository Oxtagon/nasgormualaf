"use client";

import { useState, type FormEvent } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Field, Input } from "@/components/form";
import { gantiPassword, logout } from "@/lib/auth";

export default function PengaturanPage() {
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [keluar, setKeluar] = useState(false);

  async function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (menyimpan) return;
    setMenyimpan(true);
    setGalat("");
    setPesan("");
    const salah = await gantiPassword(lama, baru);
    setMenyimpan(false);
    if (salah) {
      setGalat(salah);
      return;
    }
    setPesan("Password berhasil diganti.");
    setLama("");
    setBaru("");
  }

  async function tombolKeluar() {
    if (keluar) return;
    setKeluar(true);
    await logout();
    window.location.replace("/login");
  }

  return (
    <>
      <AppHeader title="Pengaturan" />

      <div className="px-6 pt-4 pb-8 md:mx-auto md:max-w-[560px]">
        <Card className="p-4">
          <h2 className="text-[22px] leading-tight">Ganti password</h2>
          <p className="mt-1 text-sm text-muted">
            Masukkan password sekarang, lalu password baru minimal 8 karakter.
          </p>

          <form onSubmit={simpan} noValidate className="mt-4">
            <Field label="Password sekarang" htmlFor="password-lama">
              <Input
                id="password-lama"
                type="password"
                autoComplete="current-password"
                value={lama}
                onChange={(e) => setLama(e.target.value)}
              />
            </Field>

            <Field label="Password baru" htmlFor="password-baru" className="mt-3.5">
              <Input
                id="password-baru"
                type="password"
                autoComplete="new-password"
                value={baru}
                onChange={(e) => setBaru(e.target.value)}
              />
            </Field>

            {galat && (
              <p role="alert" className="mt-3 text-[15px] font-bold text-out">
                {galat}
              </p>
            )}
            {pesan && (
              <p role="status" className="mt-3 text-[15px] font-bold text-in">
                {pesan}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={menyimpan}
              className="mt-5 w-full"
            >
              {menyimpan ? "Menyimpan..." : "Simpan password"}
            </Button>
          </form>
        </Card>

        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={keluar}
          onClick={tombolKeluar}
          className="mt-4 w-full"
        >
          {keluar ? "Keluar..." : "Keluar"}
        </Button>

        <p className="mt-3 text-center text-sm text-muted">
          Password tidak disimpan di browser; sementara disimpan aman di server
          aplikasi sampai login tersambung ke database.
        </p>
      </div>
    </>
  );
}
