-- Fase 2: tabel utama aplikasi kasir sesuai prd.md bagian 7.
-- Semua uang disimpan sebagai integer rupiah. Tanggal memakai zona Asia/Jakarta.

create table if not exists public.menu (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('nasi', 'mie', 'kwetiau', 'minuman', 'tambahan')),
  price integer not null check (price >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no integer not null,
  order_date date not null default ((now() at time zone 'Asia/Jakarta')::date),
  customer_name text,
  status text not null default 'waiting' check (status in ('waiting', 'done')),
  total integer not null default 0,
  created_at timestamptz not null default now(),
  done_at timestamptz,
  unique (order_date, order_no)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_id uuid references public.menu(id) on delete set null,
  name text not null,       -- salinan nama menu saat order
  price integer not null,   -- salinan harga menu saat order
  qty integer not null check (qty > 0)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  method text not null check (method in ('qris', 'cash')),
  amount integer not null,
  cash_received integer,
  change_amount integer,
  paid_at timestamptz not null default now()
);

create table if not exists public.cash_flow (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('in', 'out')),
  category text not null,
  amount integer not null check (amount > 0),
  note text,
  entry_date date not null default ((now() at time zone 'Asia/Jakarta')::date),
  order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now()
);
