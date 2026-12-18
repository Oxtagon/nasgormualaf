# PRD: Aplikasi Kasir Nasgor Mualaf

> Dokumen ini adalah sumber kebenaran untuk apa yang dibangun dan sudah sampai mana.
> **Penanda:** `[x]` = selesai, `[ ]` = belum. Agent wajib mengubah `[ ]` jadi `[x]` setelah tugas selesai dan teruji, lalu menulis satu baris di bagian **Log Pengerjaan** paling bawah.

**Status keseluruhan:** Fase 0 sampai 7 dari 9 selesai (repo GitHub, akun Neon & Vercel, kerangka UI, animasi GSAP, laporan PDF, sesi login aman di server, database Neon + Prisma, dan semua layar Order, Menu, Pembayaran, Antrian, Keuangan, Terlaris memakai database langsung tanpa data tiruan; menu seed sudah dikosongkan lewat migrasi). Berikutnya Fase 8: poles dan uji | Terakhir diperbarui: 2026-12-18

---

## 1. Ringkasan

Aplikasi web mobile-first (PWA) untuk **satu admin** warung Nasgor Mualaf. Admin memasukkan pesanan, menerima pembayaran (QRIS atau tunai), pesanan masuk antrian, lalu admin mencentang **Selesai**. Aplikasi juga mencatat uang masuk dan keluar, menampilkan grafik, dan menampilkan top 3 menu terlaris per hari atau per bulan.

**Pengguna:** hanya admin (belum ada akun pembeli, belum ada multi-role).
**Perangkat:** HP atau tablet admin, lebar acuan 390 px.
**Bahasa antarmuka:** Indonesia. Mata uang Rupiah, format `Rp 49.000` (locale `id-ID`). Zona waktu `Asia/Jakarta`.

## 2. Ruang lingkup

**Termasuk (v1)**
- Login admin
- Order dengan pencarian menu
- Pembayaran QRIS (konfirmasi manual) dan Tunai (tanpa hitung kembalian)
- Antrian dengan centang Selesai
- Tambah menu dan hapus menu
- Keuangan: saldo, uang masuk/keluar, line chart, transaksi terbaru, catat uang lewat drawer
- Terlaris: top 3 per hari dan per bulan
- Pengaturan: ganti password dan keluar

**Belum termasuk (jangan dikerjakan kecuali diminta)**
- Edit menu, foto menu (sengaja dihapus dari desain)
- Integrasi QRIS otomatis lewat payment gateway
- Mode offline penuh
- Cetak struk, multi-cabang, banyak akun staf

## 3. Referensi desain

- Canvas desain (privat, hanya bisa dibuka pemilik): https://claude.ai/artifact/E5XYKZPph4oc9tUtbYSK3o
- **Export tiap artboard ke PNG dan simpan di folder `/design`** supaya agent bisa melihatnya. Nama file yang disarankan: `01-login.png`, `02-order.png`, `03-bayar.png`, `04-antrian.png`, `05-tambah-menu.png`, `06-keuangan.png`, `07-keuangan-drawer.png`, `08-terlaris.png`. Yang tersedia saat ini: `Login.png`, `Order.png`, `Pembayaran QRIS Tunai.png`, `Antrian (centang selesai).png`, `Tambah menu.png`, `Keuangan.png`, `Catat Keuangan.png`, `Top 3 terlaris per tanggal.png`. Detail tokens ada di `agent.md`.
- Angka, nama pembeli, dan harga di desain hanya **data contoh**.

## 4. Tech stack (rekomendasi, bisa diganti sebelum Fase 0 selesai)

| Bagian | Pilihan |
|---|---|
| Frontend | React + Next.js + TypeScript (App Router) |
| Styling | Tailwind CSS |
| Routing | Next.js App Router (menggantikan rencana awal Vite + React Router) |
| Data & auth | Neon (PostgreSQL) + Prisma; login memakai sesi server sendiri |
| Grafik | Recharts (line chart) |
| Hosting | Vercel atau Netlify |
| Bentuk | PWA (bisa dipasang di layar utama HP) |

## 5. Alur utama

1. Admin login.
2. **Order:** cari/pilih menu, atur jumlah, tekan **Bayar**. Ikon menu di header membuka drawer kelola menu (tambah/hapus).
3. **Pembayaran (drawer di Order, latar buram):** isi nama pemesan, centang **QRIS** atau **Tunai**, konfirmasi **Sudah dibayar, masuk antrian**. Tidak ada halaman Bayar terpisah dan tidak ada gambar QR di aplikasi (QRIS ditaruh di luar, misalnya dicetak di meja).
4. Pesanan muncul di **Antrian** dengan label Lunas QRIS/Tunai.
5. Setelah selesai dimasak dan diserahkan, admin mencentang **Selesai**. Pesanan pindah ke bagian Selesai (bisa dibatalkan).
6. Pembayaran otomatis tercatat sebagai uang masuk (kategori Penjualan) di **Keuangan**.
7. **Terlaris** menghitung dari pesanan berstatus selesai.

## 6. Kebutuhan per layar

### 6.1 Login
- [x] Kolom "No. HP atau username" dan "Password", tombol Masuk, tautan "Lupa password?"
- [x] Login lewat sesi server sendiri; gagal login menampilkan pesan jelas
- [x] Rute selain Login hanya bisa dibuka setelah login; sesi bertahan saat halaman dimuat ulang
- [x] Tombol keluar (logout) tersedia (letakkan di tempat yang wajar, desain belum menentukannya)

### 6.2 Order
- [x] Tanggal dan jam sekarang (WIB) di kanan atas header, diperbarui tiap menit
- [x] Search bar "Cari menu", daftar tersaring saat mengetik; kosong menampilkan "Menu tidak ditemukan"
- [x] Chip kategori: Semua, Makanan, Minuman (Makanan = nasi, mie, kwetiau, tambahan)
- [x] Baris menu: inisial, nama, harga, stepper `-` jumlah `+`
- [x] Hanya menu `is_available = true` yang tampil
- [x] Bar total di bawah (jumlah item, total, tombol Bayar), muncul bila ada item
- [x] Ikon menu di kanan atas header membuka drawer kelola menu (tambah/hapus)
- [x] Tombol Bayar membuka **drawer Pembayaran** (latar buram), bukan halaman baru
- [x] Layout menyesuaikan HP (1 kolom), tablet (2 kolom), laptop (3 kolom)

### 6.3 Pembayaran (drawer di Order)
- [x] Drawer dari bawah dengan latar buram, bisa ditutup lewat X atau ketuk area buram
- [x] Ringkasan pesanan dan total
- [x] Kolom "Nama pemesan" (contoh: Budi atau Meja 3)
- [x] Ceklist metode: QRIS atau Tunai (hanya satu yang aktif)
- [x] Gambar QR tidak ditampilkan di aplikasi; QRIS ditaruh di luar (cetak/tempel di meja). Aplikasi hanya mencatat metodenya
- [x] Tidak menghitung kembalian; admin memastikan uang tunai sudah diterima
- [x] Tombol "Sudah dibayar, masuk antrian" menyimpan pesanan dan pembayaran dalam satu transaksi, lalu membuka Antrian

### 6.4 Antrian
- [x] Badge jumlah "N menunggu" di header
- [x] Kartu menunggu (urut terlama dulu): nomor, nama, daftar item, total, label Lunas QRIS/Tunai, tombol **Selesai**
- [x] Centang Selesai memindahkan ke bagian "Selesai (N)" dan mengisi `done_at`
- [x] Kartu pesanan selesai menampilkan label Lunas QRIS/Tunai setelah nama
- [x] Tombol Batal di bagian Selesai mengembalikan ke menunggu
- [ ] Data tersinkron realtime bila dibuka di lebih dari satu perangkat (opsional, nilai tambah)

### 6.5 Kelola menu (drawer dari Order)
- [x] Ikon menu di header Order membuka drawer "Menu" (bukan halaman/tab terpisah)
- [x] Form: nama menu, kategori (Nasi, Mie, Kwetiau, Minuman, Tambahan), harga, sakelar "Tersedia hari ini"
- [x] Validasi: nama wajib, harga angka >= 0
- [x] Simpan menu, menu baru langsung muncul di Order
- [x] Daftar menu di bawah form dengan tombol hapus per menu (minta konfirmasi dulu)
- [x] Menu yang dihapus langsung hilang dari Order
- [x] Tidak ada upload foto

### 6.6 Keuangan
- [x] Kartu saldo, uang masuk, uang keluar (rentang minggu ini)
- [x] **Line chart** dua garis: Masuk (biru, garis solid) dan Keluar (oranye tua, putus-putus), pilihan 7 hari dan 30 hari
- [x] Daftar transaksi terbaru (+ biru untuk masuk, - merah untuk keluar)
- [x] Tombol "+ Catat uang" membuka **drawer dari bawah dengan latar buram** (bukan halaman baru)
- [x] Drawer: pilih Uang masuk/keluar, nominal, kategori (masuk: Penjualan, Lainnya; keluar: Bahan, Gas, Gaji, Lainnya), tanggal, catatan, Simpan; tutup lewat X, ketuk area buram, atau Simpan
- [x] Pembayaran order otomatis membuat baris uang masuk kategori Penjualan
- [x] Tombol "Cetak PDF" di daftar transaksi: pilih bulan laporan lalu cetak/simpan PDF berisi uang masuk, uang keluar, saldo, dan rincian transaksi bulan itu (menggantikan Impor CSV)

### 6.7 Terlaris
- [x] Sakelar **Per hari / Per bulan**
- [x] Per hari: deretan tanggal untuk dipilih; per bulan: deretan bulan
- [x] Ringkasan: jumlah pesanan selesai dan total penjualan untuk periode terpilih
- [x] Top 3 menu dengan peringkat, jumlah porsi, dan batang perbandingan
- [x] Hanya menghitung pesanan berstatus `done`

### 6.8 Navigasi
- [x] Tab bawah 5 item: Order, Antrian, Uang, Terlaris, Setelan (tab aktif berlatar oranye)
- [x] Layout menyesuaikan lebar layar: HP (390 px), tablet (720 px), laptop (1040 px)

### 6.9 Pengaturan
- [x] Tab Setelan berisi form "Ganti password": password sekarang dan password baru (minimal 8 karakter)
- [x] Password sekarang salah menampilkan pesan jelas; berhasil menampilkan pesan sukses
- [x] Tombol Keluar (logout)
- [x] Password tidak disimpan di browser; disimpan ter-hash (scrypt) di server aplikasi

### 6.10 Animasi dan layar loading (permintaan pemilik)
- [x] Animasi GSAP: transisi antarhalaman, pil aktif dock bergeser, kartu muncul saat di-scroll, drawer naik/turun dengan latar buram
- [x] Layar loading beruang (`public/brand/bera.png`) setelah login sebelum Order tampil

### 6.11 Keamanan sesi login (permintaan pemilik)
- [x] Login diverifikasi di server; cookie sesi `HttpOnly`, `SameSite=Lax`, ditandatangani (`AUTH_SECRET`), dan tidak bisa dipalsukan dari browser
- [x] Semua rute aplikasi hanya bisa dibuka setelah login; tautan langsung tanpa sesi dan tab baru diarahkan ke `/login`
- [x] Menekan Keluar menghapus cookie sesi dan penanda tab; halaman terproteksi tidak di-cache sehingga tombol Kembali tidak membuka data
- [x] Password tidak disimpan di browser; perubahan password disimpan ter-hash (scrypt) di server
- [x] Percobaan login dibatasi (5 kali gagal per 5 menit per IP) dan header keamanan dasar (CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) dipasang

## 7. Model data (PostgreSQL / Neon lewat Prisma)

Skema Prisma ada di `prisma/schema.prisma`; aturan check dan fungsi `create_order` ditulis di migrasi `prisma/migrations`. Bentuk tabel di bawah adalah acuan awalnya.

```sql
create table menu (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('nasi','mie','kwetiau','minuman','tambahan')),
  price integer not null check (price >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no integer not null,
  order_date date not null default ((now() at time zone 'Asia/Jakarta')::date),
  customer_name text,
  status text not null default 'waiting' check (status in ('waiting','done')),
  total integer not null default 0,
  created_at timestamptz not null default now(),
  done_at timestamptz,
  unique (order_date, order_no)
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  menu_id uuid references menu(id) on delete set null,
  name text not null,          -- salinan nama saat order
  price integer not null,      -- salinan harga saat order
  qty integer not null check (qty > 0)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references orders(id) on delete cascade,
  method text not null check (method in ('qris','cash')),
  amount integer not null,
  cash_received integer,
  change_amount integer,
  paid_at timestamptz not null default now()
);

create table cash_flow (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('in','out')),
  category text not null,
  amount integer not null check (amount > 0),
  note text,
  entry_date date not null default ((now() at time zone 'Asia/Jakarta')::date),
  order_id uuid references orders(id) on delete set null,
  created_at timestamptz not null default now()
);
```

Query top 3 (parameter `from` dan `to`):

```sql
select oi.name, sum(oi.qty) as qty
from order_items oi
join orders o on o.id = oi.order_id
where o.status = 'done' and o.order_date between :from and :to
group by oi.name
order by qty desc
limit 3;
```

Keamanan: koneksi database hanya dipakai di server lewat Prisma. `DATABASE_URL` dan `DIRECT_URL` bersifat rahasia dan tidak boleh berawalan `NEXT_PUBLIC_`. Tidak ada akses langsung dari browser, jadi RLS tidak dipakai.

## 8. Aturan bisnis

- Nomor pesanan (`order_no`) naik per hari dan kembali ke 1 tiap hari (zona Asia/Jakarta).
- Pesanan baru **selalu sudah dibayar** saat masuk antrian (alur bayar dulu).
- Membuat pesanan = satu fungsi database atomik (`create_order`): isi `orders`, `order_items`, `payments`, dan `cash_flow` (masuk/Penjualan) sekaligus. Gagal satu, batal semua.
- Harga di `order_items` adalah salinan saat order; mengubah harga menu tidak mengubah riwayat.
- Membatalkan Selesai mengosongkan `done_at`, uang masuk tetap tercatat.
- Saldo = total masuk - total keluar pada periode.

## 9. Fase pengerjaan (step by step)

### Fase 0: Persiapan
- [x] Desain layout selesai (canvas Nasgor Mualaf)
- [x] Keputusan database: Neon + Prisma (awalnya Supabase, diganti 2026-12-18)
- [x] Buat repo GitHub, akun Neon, akun Vercel/Netlify
- [x] Export artboard desain ke folder `/design`
- [x] Taruh `prd.md` dan `agent.md` di akar repo

### Fase 1: Fondasi proyek
- [x] Inisialisasi Next.js + React + TypeScript + Tailwind (App Router)
- [x] Atur token desain (warna, font Lilita One dan Baloo 2) di CSS global
- [x] Komponen dasar: tombol, input, chip, kartu, header, tab bawah, drawer
- [x] Kerangka rute untuk layar utama dengan data tiruan
- [x] File `.env.example`, `.env` masuk `.gitignore`

### Fase 2: Database dan auth
- [x] Pindah database dari Supabase ke Neon memakai Prisma: skema di `prisma/schema.prisma` dan migrasi awal di `prisma/migrations`
- [x] Buat tabel di bagian 7, aturan check, fungsi `create_order` (atomik), dan seed menu dalam migrasi awal; uji SQL lulus
- [x] Keamanan: koneksi database hanya di server (`DATABASE_URL` dan `DIRECT_URL` rahasia), tanpa RLS
- [x] Buat akun admin pertama (login memakai sesi server sendiri)
- [x] Data awal (seed): beberapa menu contoh (kemudian dikosongkan lewat migrasi `20261218130000_kosongkan_menu`)
- [x] Jalankan migrasi awal ke database Neon (6 menu seed ada, fungsi `create_order` ada, uji SQL lulus)

### Fase 3: Login
- [x] Layar Login memakai sesi server sendiri (cookie HttpOnly bertanda tangan)
- [x] Ganti password memakai hash scrypt di server (bukan disimpan di browser)
- [x] Penjaga rute (guard) dan logout

### Fase 4: Menu dan Order
- [x] Tambah dan hapus menu (drawer di Order) tersimpan ke database
- [x] Order membaca menu dari database, search bar, stepper, bar total
- [x] Keranjang terbawa ke drawer Pembayaran

### Fase 5: Bayar dan Antrian
- [x] Drawer Pembayaran (QRIS dan Tunai) memanggil `create_order`
- [x] Antrian membaca pesanan, centang Selesai dan Batal
- [ ] (Opsional) Sinkron realtime antrian

### Fase 6: Keuangan
- [x] Ringkasan saldo, masuk, keluar dari database
- [x] Line chart 7 hari dan 30 hari
- [x] Daftar transaksi terbaru
- [x] Drawer Catat uang menyimpan ke `cash_flow`

### Fase 7: Terlaris
- [x] Top 3 per hari
- [x] Top 3 per bulan
- [x] Ringkasan pesanan dan penjualan periode

### Fase 8: Poles dan uji
- [ ] Cocokkan tampilan dengan `/design` di layar 390 px
- [ ] Kondisi kosong, memuat, dan galat di tiap layar
- [ ] Uji alur lengkap di HP: login, order, bayar tunai, bayar QRIS, antrian, selesai, cek Keuangan dan Terlaris
- [ ] Aksesibilitas dasar: target sentuh >= 44 px, label pada tombol ikon

### Fase 9: Rilis
- [ ] Deploy ke Vercel/Netlify, isi variabel lingkungan
- [ ] Jadikan PWA (ikon, manifest) dan pasang di HP admin
- [ ] Aktifkan backup database Neon dan periksa koneksi database hanya di server
- [ ] Catat cara pemakaian singkat untuk admin

## 10. Definisi selesai (per tugas)

Sebuah tugas baru boleh dicentang bila: berjalan tanpa galat di konsol, tampilannya cocok dengan desain, datanya benar di database, dan sudah dicoba lewat alur nyata. Tidak boleh ada kunci rahasia di kode.

## 11. Keputusan terbuka

- Edit menu: belum didesain; tambahkan setelah v1 bila perlu.

## 12. Log Pengerjaan

| Tanggal | Fase | Yang dikerjakan |
|---|---|---|
| 2026-12-16 | 0 | PRD dan desain layout dibuat |
| 2026-12-16 | 1 | Kerangka Next.js + Tailwind, token desain, 7 layar UI dengan data tiruan, login sementara admin/12345678, cocokkan tampilan dengan `/design` di 390 px |
| 2026-12-16 | 1 | Pembayaran dipindah ke drawer ber-blur di Order (halaman Bayar dihapus), hapus menu, tanggal + jam WIB berjalan di header Order, layout responsif HP/tablet/laptop |
| 2026-12-16 | 1 | Kelola menu pindah ke ikon di header Order (tab Menu dihapus), tab Setelan dengan ganti password + keluar, pembayaran cukup ceklist QRIS/Tunai tanpa gambar QR dan kembalian |
| 2026-12-16 | 1 | Impor CSV di Keuangan (kolom: tanggal, tipe masuk/keluar, kategori, catatan, nominal) dengan validasi tanggal dan nominal serta pesan galat |
| 2026-12-16 | 1 | Animasi GSAP (transisi halaman, pil dock, reveal saat scroll, drawer), layar loading beruang setelah login, Cetak PDF laporan bulanan menggantikan Impor CSV, middleware dipindah ke proxy |
| 2026-12-16 | 1 | Tombol kelola menu di header Order diberi lingkaran gelap dan border agar jelas terlihat sebagai tombol |
| 2026-12-16 | 1 | Keamanan sesi: login diverifikasi di server dengan cookie HttpOnly bertanda tangan, rute terlindungi diarahkan ke /login termasuk tautan langsung/tab baru, logout menghapus sesi, password tidak lagi di localStorage (hash scrypt di server), batas percobaan login, header keamanan |
| 2026-12-18 | 2 | File migrasi tabel, RLS khusus `authenticated`, fungsi `create_order` atomik, seed 6 menu, uji SQL `create_order`, dan klien Supabase (menolak kunci secret/service_role) dibuat; uji SQL, tsc, lint, dan build lulus |
| 2026-12-18 | 2 | Migrasi dijalankan di Supabase (5 tabel ada, anon ditolak, fungsi `create_order` ada), `.env` diisi Project URL + anon key (URL dirapikan dari `/rest/v1`), akun admin pertama dan akun Vercel dibuat; Fase 2 selesai |
| 2026-12-18 | 2 | Database dipindah dari Supabase ke Neon memakai Prisma 7: skema `prisma/schema.prisma`, migrasi awal (tabel + check + `create_order` + seed), klien `@prisma/adapter-neon`, `.env.example` diisi `DATABASE_URL`/`DIRECT_URL`; RLS dan paket Supabase dihapus. Uji SQL `create_order` lulus di Postgres lokal (PGlite), `prisma validate`, `generate`, `tsc`, lint, build lulus. `.env` diisi koneksi Neon lalu `npm run db:migrate` dijalankan: migrasi selesai, 6 menu seed ada, fungsi `create_order` ada, uji SQL `create_order` lulus di Neon |
| 2026-12-18 | 4-7 | Data tiruan (`src/lib/mock.ts`, `menu-store.ts`) dihapus; menu seed dikosongkan lewat migrasi `20261218130000_kosongkan_menu`. Order, kelola menu, Pembayaran (`create_order`), Antrian (Selesai/Batal), Keuangan (ringkasan, grafik 7/30 hari, catat uang), dan Terlaris kini membaca/menulis langsung ke Neon lewat Prisma + Server Actions; ditambah keadaan memuat dan galat. Uji alur nyata 390 px: login, tambah menu, bayar tunai, antrian Selesai/Batal, catat uang masuk/keluar, saldo, top 3 per hari/bulan lulus; `tsc`, lint, build lulus |
| 2026-12-18 | 4-7 | Kartu pesanan Selesai di Antrian menampilkan label Lunas Tunai/QRIS setelah nama; seluruh data di database (menu, order, item, pembayaran, kas) direset kosong atas permintaan pemilik. Uji tampilan 390 px (label Tunai dan QRIS sebaris dengan nama) dan semua layar kosong tanpa galat |
