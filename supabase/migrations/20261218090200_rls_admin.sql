-- Fase 2: RLS aktif di semua tabel. Hanya pengguna yang sudah login (role authenticated)
-- yang boleh membaca dan menulis. Pengunjung tanpa login (anon) ditolak.

alter table public.menu enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.cash_flow enable row level security;

revoke all on table public.menu, public.orders, public.order_items, public.payments, public.cash_flow from anon;
grant select, insert, update, delete on table public.menu, public.orders, public.order_items, public.payments, public.cash_flow to authenticated;

drop policy if exists "admin menu" on public.menu;
create policy "admin menu" on public.menu
  for all to authenticated using (true) with check (true);

drop policy if exists "admin orders" on public.orders;
create policy "admin orders" on public.orders
  for all to authenticated using (true) with check (true);

drop policy if exists "admin order_items" on public.order_items;
create policy "admin order_items" on public.order_items
  for all to authenticated using (true) with check (true);

drop policy if exists "admin payments" on public.payments;
create policy "admin payments" on public.payments
  for all to authenticated using (true) with check (true);

drop policy if exists "admin cash_flow" on public.cash_flow;
create policy "admin cash_flow" on public.cash_flow
  for all to authenticated using (true) with check (true);
