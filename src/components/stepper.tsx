"use client";

import { Minus, Plus } from "lucide-react";

type Props = {
  qty: number;
  onChange: (next: number) => void;
};

export function Stepper({ qty, onChange }: Props) {
  return (
    <div className="flex items-center">
      <button
        type="button"
        aria-label="Kurangi"
        disabled={qty === 0}
        onClick={() => onChange(qty - 1)}
        className="-mx-0.5 flex size-11 shrink-0 items-center justify-center"
      >
        <span className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-white">
          <Minus className="size-5" strokeWidth={3} />
        </span>
      </button>
      <span className="w-6 text-center text-lg font-extrabold">{qty}</span>
      <button
        type="button"
        aria-label="Tambah"
        onClick={() => onChange(qty + 1)}
        className="-mx-0.5 flex size-11 shrink-0 items-center justify-center"
      >
        <span className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-brand">
          <Plus className="size-5" strokeWidth={3} />
        </span>
      </button>
    </div>
  );
}
