-- Fase 2: data awal (seed) beberapa menu contoh.
-- Hanya mengisi bila tabel menu masih kosong, jadi aman bila file dijalankan ulang.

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
