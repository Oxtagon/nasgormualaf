"use client";

import { useEffect } from "react";
import { Button } from "@/components/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="px-6 pt-24 text-center">
      <h2 className="text-[22px]">Data gagal dimuat</h2>
      <p className="mt-2 text-base text-muted">
        Periksa koneksi internet, lalu coba lagi.
      </p>
      <Button type="button" size="lg" onClick={reset} className="mt-5">
        Coba lagi
      </Button>
    </div>
  );
}
