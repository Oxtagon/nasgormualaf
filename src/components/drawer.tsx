"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Drawer({ open, title, onClose, children }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-[8px]"
      />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[90dvh] w-full max-w-[390px] overflow-y-auto overscroll-contain rounded-t-[28px] bg-cream px-6 pt-3 pb-8 md:max-w-[560px] md:px-8">
        <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-[#c9b08a]" />
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[26px] leading-none">{title}</h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="flex size-12 items-center justify-center rounded-full bg-line"
          >
            <X className="size-6" strokeWidth={3} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
