import type { PaymentMethod } from "@/lib/types";

export function PaymentBadge({ method }: { method: PaymentMethod }) {
  if (method === "qris") {
    return (
      <span className="rounded-full bg-qris px-4 py-1 text-base font-bold text-in">
        Lunas QRIS
      </span>
    );
  }
  return (
    <span className="rounded-full bg-cash px-4 py-1 text-base font-bold text-cashtext">
      Lunas Tunai
    </span>
  );
}
