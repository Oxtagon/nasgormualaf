-- Uji otomatis fungsi create_order. Jalankan SELURUH file ini di SQL Editor Neon.
-- Semua data uji dibatalkan di akhir (rollback), jadi database tidak kotor.
-- Bila tidak ada tulisan merah dan muncul "Semua uji create_order lulus", semua uji lulus.

begin;

do $$
declare
  v_menu_1 public.menu;
  v_menu_2 public.menu;
  v_menu_tutup public.menu;
  v_order public.orders;
  v_order_2 public.orders;
  v_jumlah integer;
  v_bayar public.payments;
  v_kas public.cash_flow;
  v_gagal boolean;
  v_hari date := (now() at time zone 'Asia/Jakarta')::date;
  v_item_1 jsonb;
begin
  select * into v_menu_1 from public.menu where is_available order by price desc, name limit 1;
  select * into v_menu_2 from public.menu where is_available and id <> v_menu_1.id order by price asc, name limit 1;
  if v_menu_1.id is null or v_menu_2.id is null then
    raise exception 'Uji butuh minimal 2 menu tersedia. Jalankan migrasi seed menu dulu.';
  end if;
  v_item_1 := jsonb_build_object('menu_id', v_menu_1.id, 'qty', 1);

  -- 1) Pesanan normal: total dihitung dari harga menu di database, bukan dari aplikasi.
  v_order := public.create_order(
    'Uji Otomatis',
    'qris',
    jsonb_build_array(
      jsonb_build_object('menu_id', v_menu_1.id, 'qty', 2, 'price', 1),
      jsonb_build_object('menu_id', v_menu_2.id, 'qty', 1)
    )
  );
  if v_order.total <> (v_menu_1.price * 2 + v_menu_2.price) then
    raise exception 'Total salah: %', v_order.total;
  end if;
  if v_order.status <> 'waiting' or v_order.order_no < 1 or v_order.order_date <> v_hari then
    raise exception 'Data pesanan salah (status %, nomor %, tanggal %)', v_order.status, v_order.order_no, v_order.order_date;
  end if;
  if v_order.customer_name <> 'Uji Otomatis' then
    raise exception 'Nama pemesan salah: %', v_order.customer_name;
  end if;

  select count(*) into v_jumlah from public.order_items where order_id = v_order.id;
  if v_jumlah <> 2 then
    raise exception 'Jumlah baris item salah: %', v_jumlah;
  end if;

  select * into v_bayar from public.payments where order_id = v_order.id;
  if v_bayar.method <> 'qris' or v_bayar.amount <> v_order.total then
    raise exception 'Data pembayaran salah';
  end if;

  select * into v_kas from public.cash_flow where order_id = v_order.id;
  if v_kas.type <> 'in' or v_kas.category <> 'Penjualan' or v_kas.amount <> v_order.total or v_kas.entry_date <> v_hari then
    raise exception 'Catatan uang masuk salah';
  end if;

  -- 2) Pesanan berikutnya di hari yang sama: nomor naik satu, nama kosong jadi null.
  v_order_2 := public.create_order('   ', 'cash', jsonb_build_array(jsonb_build_object('menu_id', v_menu_2.id, 'qty', 1)));
  if v_order_2.order_no <> v_order.order_no + 1 then
    raise exception 'Nomor pesanan tidak naik satu: % lalu %', v_order.order_no, v_order_2.order_no;
  end if;
  if v_order_2.customer_name is not null then
    raise exception 'Nama kosong seharusnya jadi null';
  end if;

  -- 3) Menu tidak ada: harus gagal dan tidak meninggalkan data apa pun (atomik).
  v_gagal := false;
  begin
    perform public.create_order('Uji Gagal', 'cash', jsonb_build_array(
      v_item_1,
      jsonb_build_object('menu_id', gen_random_uuid(), 'qty', 1)
    ));
  exception when others then
    v_gagal := true;
  end;
  if not v_gagal then
    raise exception 'Pesanan dengan menu tidak ada seharusnya ditolak';
  end if;
  select count(*) into v_jumlah from public.orders where customer_name = 'Uji Gagal';
  if v_jumlah <> 0 then
    raise exception 'Pesanan gagal meninggalkan sisa data';
  end if;

  -- 4) Menu tidak tersedia: harus ditolak.
  insert into public.menu (name, category, price, is_available)
  values ('Uji Menu Habis', 'minuman', 5000, false)
  returning * into v_menu_tutup;
  v_gagal := false;
  begin
    perform public.create_order('Uji Gagal', 'qris', jsonb_build_array(jsonb_build_object('menu_id', v_menu_tutup.id, 'qty', 1)));
  exception when others then
    v_gagal := true;
  end;
  if not v_gagal then
    raise exception 'Menu tidak tersedia seharusnya ditolak';
  end if;

  -- 5) Masukan tidak valid: metode asing, daftar kosong, jumlah 0 atau bukan angka.
  v_gagal := false;
  begin
    perform public.create_order('Uji Gagal', 'transfer', jsonb_build_array(v_item_1));
  exception when others then
    v_gagal := true;
  end;
  if not v_gagal then
    raise exception 'Metode selain qris/cash seharusnya ditolak';
  end if;

  v_gagal := false;
  begin
    perform public.create_order('Uji Gagal', 'qris', '[]'::jsonb);
  exception when others then
    v_gagal := true;
  end;
  if not v_gagal then
    raise exception 'Pesanan tanpa item seharusnya ditolak';
  end if;

  v_gagal := false;
  begin
    perform public.create_order('Uji Gagal', 'qris', jsonb_build_array(jsonb_build_object('menu_id', v_menu_1.id, 'qty', 0)));
  exception when others then
    v_gagal := true;
  end;
  if not v_gagal then
    raise exception 'Jumlah 0 seharusnya ditolak';
  end if;

  v_gagal := false;
  begin
    perform public.create_order('Uji Gagal', 'qris', jsonb_build_array(jsonb_build_object('menu_id', v_menu_1.id, 'qty', 'dua')));
  exception when others then
    v_gagal := true;
  end;
  if not v_gagal then
    raise exception 'Jumlah bukan angka seharusnya ditolak';
  end if;

  select count(*) into v_jumlah from public.orders where customer_name = 'Uji Gagal';
  if v_jumlah <> 0 then
    raise exception 'Masukan tidak valid meninggalkan sisa data';
  end if;

  raise log 'Semua uji create_order lulus';
end;
$$;

rollback;
