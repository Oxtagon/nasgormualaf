import { prisma } from "@/lib/prisma";
import type { Order, OrderLine } from "@/lib/types";
import { AntrianClient } from "./antrian-client";

export default async function AntrianPage() {
  const rows = await prisma.order.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      orderNo: true,
      customerName: true,
      status: true,
      total: true,
      items: { select: { menuId: true, name: true, price: true, qty: true } },
      payment: { select: { method: true } },
    },
  });

  const orders: Order[] = rows.map((o) => {
    const lines: OrderLine[] = o.items.map((i) => ({
      menuId: i.menuId ?? "",
      name: i.name,
      price: i.price,
      qty: i.qty,
    }));
    return {
      id: o.id,
      orderNo: o.orderNo,
      customerName: o.customerName ?? "",
      lines,
      total: o.total,
      method: o.payment?.method === "cash" ? "cash" : "qris",
      status: o.status === "done" ? "done" : "waiting",
    };
  });

  return <AntrianClient orders={orders} />;
}
