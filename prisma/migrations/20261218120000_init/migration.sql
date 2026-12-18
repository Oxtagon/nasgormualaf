-- Fase 2 (Neon + Prisma): tabel, aturan check, fungsi create_order, dan seed menu.
-- Dibuat sebagai satu migrasi awal karena database Neon masih kosong.

-- CreateTable
CREATE TABLE "menu" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "menu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "order_no" INTEGER NOT NULL,
    "order_date" DATE NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Jakarta')::date),
    "customer_name" TEXT,
    "status" TEXT NOT NULL DEFAULT 'waiting',
    "total" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "done_at" TIMESTAMPTZ(6),

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL,
    "menu_id" UUID,
    "name" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "qty" INTEGER NOT NULL,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL,
    "method" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "cash_received" INTEGER,
    "change_amount" INTEGER,
    "paid_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cash_flow" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "note" TEXT,
    "entry_date" DATE NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Jakarta')::date),
    "order_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cash_flow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_date_order_no_key" ON "orders"("order_date", "order_no");

-- CreateIndex
CREATE UNIQUE INDEX "payments_order_id_key" ON "payments"("order_id");

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_flow" ADD CONSTRAINT "cash_flow_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Aturan check (tidak diwakili Prisma, jadi ditulis di sini)
ALTER TABLE "menu" ADD CONSTRAINT "menu_category_check" CHECK ("category" IN ('nasi', 'mie', 'kwetiau', 'minuman', 'tambahan'));
ALTER TABLE "menu" ADD CONSTRAINT "menu_price_check" CHECK ("price" >= 0);
ALTER TABLE "orders" ADD CONSTRAINT "orders_status_check" CHECK ("status" IN ('waiting', 'done'));
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_qty_check" CHECK ("qty" > 0);
ALTER TABLE "payments" ADD CONSTRAINT "payments_method_check" CHECK ("method" IN ('qris', 'cash'));
ALTER TABLE "cash_flow" ADD CONSTRAINT "cash_flow_type_check" CHECK ("type" IN ('in', 'out'));
ALTER TABLE "cash_flow" ADD CONSTRAINT "cash_flow_amount_check" CHECK ("amount" > 0);

-- Fungsi atomik create_order.
-- Satu panggilan membuat orders, order_items, payments, dan cash_flow (masuk/Penjualan)
-- sekaligus. Gagal satu langkah = semua dibatalkan.
-- Harga diambil dari tabel menu (bukan dari aplikasi), nomor pesanan naik per hari WIB.
-- Contoh panggilan dari aplikasi (Prisma):
--   prisma.$queryRaw`select * from public.create_order(${nama}, ${metode}, ${JSON.stringify(items)}::jsonb)`

create or replace function public.create_order(
  p_customer_name text,
  p_method text,
  p_items jsonb
)
returns public.orders
language plpgsql
set search_path = public
as $$
declare
  v_tanggal date := (now() at time zone 'Asia/Jakarta')::date;
  v_nama text := nullif(btrim(coalesce(p_customer_name, '')), '');
  v_order public.orders;
  v_item jsonb;
  v_menu public.menu;
  v_menu_id uuid;
  v_qty integer;
  v_total integer := 0;
  v_baris jsonb := '[]'::jsonb;
begin
  if p_method is null or p_method not in ('qris', 'cash') then
    raise exception 'Metode pembayaran harus qris atau cash';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Pesanan harus berisi minimal satu item';
  end if;

  -- Periksa semua item dan hitung total dari harga menu di database.
  for v_item in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item) <> 'object' or (v_item->>'menu_id') is null then
      raise exception 'Item pesanan tidak valid';
    end if;

    begin
      v_menu_id := (v_item->>'menu_id')::uuid;
      v_qty := (v_item->>'qty')::integer;
    exception when invalid_text_representation or numeric_value_out_of_range then
      raise exception 'Item pesanan tidak valid';
    end;

    if v_qty is null or v_qty <= 0 then
      raise exception 'Jumlah item harus lebih dari 0';
    end if;

    select * into v_menu from public.menu where id = v_menu_id;
    if not found then
      raise exception 'Menu tidak ditemukan';
    end if;
    if not v_menu.is_available then
      raise exception 'Menu % sedang tidak tersedia', v_menu.name;
    end if;

    v_total := v_total + (v_menu.price * v_qty);
    v_baris := v_baris || jsonb_build_object(
      'menu_id', v_menu.id,
      'name', v_menu.name,
      'price', v_menu.price,
      'qty', v_qty
    );
  end loop;

  -- Kunci singkat per tanggal supaya dua pesanan bersamaan tidak dapat nomor sama.
  perform pg_advisory_xact_lock(hashtextextended('orders:' || v_tanggal::text, 0));

  insert into public.orders (order_no, order_date, customer_name, total)
  values (
    (select coalesce(max(order_no), 0) + 1 from public.orders where order_date = v_tanggal),
    v_tanggal,
    v_nama,
    v_total
  )
  returning * into v_order;

  insert into public.order_items (order_id, menu_id, name, price, qty)
  select v_order.id, (item->>'menu_id')::uuid, item->>'name', (item->>'price')::integer, (item->>'qty')::integer
  from jsonb_array_elements(v_baris) as item;

  insert into public.payments (order_id, method, amount)
  values (v_order.id, p_method, v_total);

  -- Menu gratis (total 0) tidak membuat catatan uang masuk karena cash_flow.amount harus > 0.
  if v_total > 0 then
    insert into public.cash_flow (type, category, amount, note, entry_date, order_id)
    values ('in', 'Penjualan', v_total, 'Pesanan #' || v_order.order_no, v_tanggal, v_order.id);
  end if;

  return v_order;
end;
$$;

revoke all on function public.create_order(text, text, jsonb) from public;

-- Seed menu contoh. Hanya mengisi bila tabel menu masih kosong.
insert into public.menu (name, category, price, is_available)
select v.name, v.category, v.price, true
from (values
  ('Nasi goreng', 'nasi', 15000),
  ('Mie goreng', 'mie', 15000),
  ('Kwetiau goreng', 'kwetiau', 17000),
  ('Telur ceplok', 'tambahan', 4000),
  ('Es teh manis', 'minuman', 5000),
  ('Air mineral', 'minuman', 4000)
) as v(name, category, price)
where not exists (select 1 from public.menu);
