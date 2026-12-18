import { prisma } from "@/lib/prisma";
import type { Category, MenuItem } from "@/lib/types";
import { OrderClient } from "./order-client";

export default async function OrderPage() {
  const [menuDb, nomorDb] = await Promise.all([
    prisma.menu.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        category: true,
        price: true,
        isAvailable: true,
      },
    }),
    prisma.$queryRaw<{ nomor: number }[]>`
      select coalesce(max(order_no), 0) + 1 as nomor
      from public.orders
      where order_date = (now() at time zone 'Asia/Jakarta')::date
    `,
  ]);

  const menus: MenuItem[] = menuDb.map((m) => ({
    ...m,
    category: m.category as Category,
  }));
  const nextOrderNo = Number(nomorDb[0]?.nomor ?? 1);

  return <OrderClient menus={menus} nextOrderNo={nextOrderNo} />;
}
