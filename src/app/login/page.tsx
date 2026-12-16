"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/button";
import { Field, Input } from "@/components/form";
import { login } from "@/lib/auth";

export default function LoginPage() {
  const [nama, setNama] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mengirim, setMengirim] = useState(false);

  useEffect(() => {
    window.localStorage.removeItem("nasgor-password");
  }, []);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mengirim) return;
    setError("");
    setMengirim(true);
    const salah = await login(nama, password);
    if (salah) {
      setError(salah);
      setMengirim(false);
      return;
    }
    sessionStorage.setItem("nasgor-loading", "1");
    window.location.replace("/order");
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[390px] flex-col bg-brand">
      <div className="flex justify-center pt-12">
        <Image
          src="/brand/Logo.png"
          alt="Nasgor Mualaf"
          width={280}
          height={247}
          priority
          className="h-auto w-[280px]"
        />
      </div>

      <div className="mt-[49px] flex-1 rounded-t-[32px] bg-cream px-6 pt-8 pb-10">
        <h1 className="text-[30px] leading-none">Login Admin</h1>
        <p className="mt-2.5 text-base text-muted">
          Kelola order, menu, dan keuangan warung
        </p>

        <form onSubmit={kirim} noValidate>
          <Field label="Nama Ordal" htmlFor="ordal" className="mt-7">
            <Input
              id="ordal"
              name="ordal"
              autoComplete="username"
              placeholder="Contoh: 0812xxxxxxxx"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </Field>

          <Field label="Password" htmlFor="password" className="mt-3.5">
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>

          {error && (
            <p role="alert" className="mt-3 text-[15px] font-bold text-out">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={mengirim}
            className="mt-[22px] w-full"
          >
            {mengirim ? "Memeriksa..." : "Masuk"}
          </Button>
        </form>
      </div>
    </main>
  );
}
