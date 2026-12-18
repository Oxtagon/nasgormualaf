# Langkah membangun aplikasi Nasgor Mualaf dengan vibe coding

Panduan untuk kamu (pemilik), bukan untuk agent. Setiap langkah punya **prompt siap salin**. Kerjakan berurutan, satu fase per sesi, dan coba hasilnya di HP sebelum lanjut.

## Sebelum mulai (30 menit)

1. **Pilih alat vibe coding.** Contoh: Claude Code, Cursor, Lovable, Bolt, atau Replit. Semua langkah di bawah berlaku untuk alat apa pun yang bisa membaca file proyek. Alat yang jalan di komputer (Claude Code, Cursor) paling mudah untuk proyek berfase seperti ini.
2. **Buat akun** (gratis untuk mulai): GitHub, Neon, dan Vercel atau Netlify.
3. **Siapkan folder proyek** dan taruh `prd.md` dan `agent.md` di akarnya.
4. **Export desain ke gambar.** Di canvas desain, ekspor tiap layar sebagai PNG dan simpan ke folder `design/` dengan nama:
   `01-login.png`, `02-order.png`, `03-bayar.png`, `04-antrian.png`, `05-tambah-menu.png`, `06-keuangan.png`, `07-keuangan-drawer.png`, `08-terlaris.png`.
   Link canvas bersifat privat, jadi alat lain tidak bisa membukanya. Gambar di folder `design/` itulah yang akan dilihat agent.
5. Untuk drawer Catat uang (`07-keuangan-drawer.png`): di artboard Keuangan, nyalakan sakelar *drawerOpen* di Tweaks lalu ekspor.

## Aturan emas

- **Satu fase per sesi.** Jangan minta "buatkan semua".
- Setelah tiap fase: coba di HP, lalu commit ke GitHub.
- Jangan pernah menempelkan kunci rahasia database (`DATABASE_URL`, `DIRECT_URL`) ke chat atau kode.
- Kalau hasilnya salah, tempel pesan galatnya apa adanya dan tulis apa yang kamu lihat di layar.

## Langkah 0: Perkenalkan proyek ke agent

> Baca `agent.md` dan `prd.md`, lalu lihat semua gambar di folder `design/`. Ringkas dengan bahasamu sendiri apa yang akan dibangun, urutan fasenya, dan pertanyaan yang kamu butuhkan dariku sebelum mulai. Jangan menulis kode dulu.

Jawab pertanyaan agent. Putuskan juga dua hal terbuka di `prd.md` bagian 11 bila agent menanyakannya.

## Langkah 1: Fondasi proyek (Fase 1)

> Kerjakan **Fase 1** di `prd.md`. Cocokkan gaya dengan gambar di `design/` dan tokens di `agent.md`. Gunakan data tiruan dulu, jangan sambungkan database. Setelah selesai, centang tugasnya di `prd.md`, isi Log, dan beri tahu cara menjalankannya di komputerku.

Cek: semua layar bisa dibuka lewat tab bawah dan tampilannya mirip desain di lebar 390 px.

## Langkah 2: Database dan akun admin (Fase 2)

Di Neon: buat project baru di https://neon.tech, buka menu **Connect**, lalu salin connection string ber-`-pooler` ke `DATABASE_URL` dan yang tanpa `-pooler` ke `DIRECT_URL` di `.env` (bukan ke chat).

> Kerjakan **Fase 2**. Tulis skema di `prisma/schema.prisma` dan migrasi awal Prisma berisi tabel, aturan check, fungsi `create_order` yang atomik, dan data seed beberapa menu. Jelaskan langkah menjalankan migrasi ke Neon dengan bahasa sederhana.

Cek: jalankan `npm run db:migrate`, lalu lihat di dashboard Neon tabel `menu` berisi data seed dan fungsi `create_order` ada.

## Langkah 3: Login (Fase 3)

> Kerjakan **Fase 3**. Pastikan layar Login, ganti password, penjaga rute, dan logout memakai sesi server sendiri (tanpa layanan auth tambahan) dan sudah teruji.

Cek: tanpa login tidak bisa membuka layar lain; setelah login dan muat ulang halaman, tetap masuk.

## Langkah 4: Menu dan Order (Fase 4)

> Kerjakan **Fase 4**. Tambah menu harus tersimpan ke database dan langsung muncul di Order. Search bar menyaring daftar. Bar total muncul bila ada item.

Cek: tambah menu baru, cari namanya di Order, ubah jumlah, lihat total.

## Langkah 5: Bayar dan Antrian (Fase 5)

> Kerjakan **Fase 5**. Tombol "Sudah dibayar, masuk antrian" harus memanggil fungsi `create_order`. Tunai: tambahkan input nominal bebas selain tiga tombol cepat, dan blokir bila uang kurang. Antrian: centang Selesai dan Batal sesuai `prd.md`.

Cek: buat 2 pesanan (satu QRIS, satu tunai), lihat di Antrian, centang Selesai, buka ulang aplikasi dan pastikan status tersimpan.

## Langkah 6: Keuangan (Fase 6)

> Kerjakan **Fase 6**. Ambil ringkasan, line chart (7 dan 30 hari), dan transaksi terbaru dari tabel `cash_flow`. Drawer Catat uang harus berupa lembar dari bawah dengan latar buram, bukan halaman baru. Cocokkan dengan `06-keuangan.png` dan `07-keuangan-drawer.png`.

Cek: pesanan yang sudah dibayar otomatis menambah uang masuk; catat satu uang keluar dan lihat grafik berubah.

## Langkah 7: Terlaris (Fase 7)

> Kerjakan **Fase 7**. Hitung top 3 menu dari pesanan berstatus selesai, per hari dan per bulan, dengan query di `prd.md` bagian 7. Tampilkan juga jumlah pesanan dan total penjualan periode itu.

Cek: pesanan yang belum dicentang Selesai tidak ikut dihitung.

## Langkah 8: Poles dan uji (Fase 8)

> Kerjakan **Fase 8**. Bandingkan setiap layar dengan gambar di `design/` dan perbaiki perbedaannya. Tambahkan keadaan memuat, kosong, dan galat. Lalu buatkan daftar uji manual untuk alur lengkap (login sampai Terlaris) yang bisa kucoba di HP.

Jalankan daftar uji itu sendiri di HP, bukan hanya di komputer.

## Langkah 9: Rilis (Fase 9)

> Kerjakan **Fase 9**. Bantu deploy ke Vercel (atau Netlify), isi variabel lingkungan, jadikan PWA, dan tulis panduan pakai satu halaman untuk admin. Ingatkan aku langkah backup database Neon dan cek koneksi database hanya di server.

Cek: buka alamat aplikasi di HP, pilih "Tambahkan ke layar utama", dan coba satu transaksi nyata kecil.

## Kalau macet

- Salin pesan galat lengkap, sebutkan layar dan langkah yang kamu lakukan, dan minta agent menjelaskan penyebabnya sebelum memperbaiki.
- Kalau hasil UI melenceng dari desain, tempel PNG desain dan screenshot hasilmu berdampingan, lalu minta agent mencocokkan.
- Kalau agent mulai menambah fitur di luar rencana, ingatkan: "Ikuti `prd.md`. Fitur baru cukup dicatat sebagai saran."
- Setelah v1 jalan, fitur lanjutan yang masuk akal: edit/hapus menu, rincian QRIS vs tunai di Keuangan, mode offline, dan QRIS otomatis lewat payment gateway.