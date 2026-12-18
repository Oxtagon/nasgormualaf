import type { PaymentMethod } from "@/lib/types";

type Props = {
  method: PaymentMethod;
  kecil?: boolean;
};

export function PaymentBadge({ method, kecil = false }: Props) {
  const ukuran = kecil ? "px-2.5 py-0.5 text-sm" : "px-4 py-1 text-base";
  if (method === "qris") {
    return (
      <span className={`rounded-full bg-qris font-bold text-in ${ukuran}`}>
        Lunas QRIS
      </span>
    );
  }
  return (
    <span className={`rounded-full bg-cash font-bold text-cashtext ${ukuran}`}>
      Lunas Tunai
    </span>
  );
}
