"use client";

import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { PaymentBadge } from "@/components/payment-badge";
import { formatRupiah } from "@/lib/format";
import { MOCK_ORDERS } from "@/lib/mock";
import type { Order } from "@/lib/types";

export default function AntrianPage() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);

  const menunggu = orders.filter((o) => o.status === "waiting");
  const selesai = orders.filter((o) => o.status === "done");

  function ubahStatus(id: string, status: Order["status"]) {
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));
  }

  const ringkas = (o: Order) =>
    o.lines.map((l) => `${l.qty}x ${l.name}`).join(", ");

  return (
    <>
      <AppHeader
        title="Antrian"
        right={
          <span className="rounded-full bg-ink px-4 py-2 text-base font-bold text-cream">
            {menunggu.length} menunggu
          </span>
        }
      />

      <div className="px-6 pt-3 pb-6">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {menunggu.length === 0 && (
            <p className="py-16 text-center text-lg text-muted md:col-span-2 lg:col-span-3">
              Belum ada pesanan masuk
            </p>
          )}

          {menunggu.map((o) => (
            <Card key={o.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xl font-extrabold">
                  #{o.orderNo} {o.customerName}
                </p>
                <PaymentBadge method={o.method} />
              </div>
              <p className="mt-1 text-[15px] text-muted">{ringkas(o)}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-2xl font-extrabold">
                  {formatRupiah(o.total)}
                </p>
                <Button
                  variant="orange"
                  onClick={() => ubahStatus(o.id, "done")}
                  className="w-[132px]"
                >
                  <span className="size-[26px] rounded-[8px] border-2 border-ink bg-white" />
                  Selesai
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {selesai.length > 0 && (
          <>
            <h2 className="mt-6 mb-3 text-[22px]">Selesai ({selesai.length})</h2>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {selesai.map((o) => (
                <div
                  data-reveal=""
                  key={o.id}
                  className="flex items-center gap-3 rounded-[18px] bg-done px-4 py-3"
                >
                  <CircleCheck
                    className="size-7 shrink-0 text-green-700"
                    strokeWidth={2.5}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-bold">
                      #{o.orderNo} {o.customerName}
                    </p>
                    <p className="text-base text-muted">{ringkas(o)}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => ubahStatus(o.id, "waiting")}
                  >
                    Batal
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
