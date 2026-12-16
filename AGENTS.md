# agent.md: Panduan untuk AI Coding Agent

Kamu membangun **Aplikasi Kasir Nasgor Mualaf**: aplikasi web mobile-first untuk satu admin warung. Kerjakan sesuai `prd.md`. Jawab dan beri komentar kepada pemilik dalam **bahasa Indonesia** yang sederhana (pemilik bukan programmer).

## 1. Urutan membaca (selalu)

1. `prd.md`: apa yang dibangun, fase, dan ceklist.
2. Folder `/design`: PNG tiap layar. **Lihat gambar yang relevan sebelum membuat atau mengubah UI.** Jika folder kosong, berhenti dan minta pemilik mengisinya; jangan menebak tampilan.
3. Bagian "Tokens desain" di bawah.

## 2. Cara kerja

- Kerjakan **satu fase** dalam satu waktu, sesuai urutan di `prd.md`. Jangan loncat fase.
- Sebelum menulis kode, ringkas rencana dalam 3 sampai 6 baris dan tunggu persetujuan bila perubahannya besar.
- Setelah tugas selesai **dan diuji**:
  1. ubah `[ ]` jadi `[x]` di `prd.md`,
  2. tambah satu baris di tabel **Log Pengerjaan**,
  3. perbarui baris "Status keseluruhan",
  4. buat commit kecil dengan pesan jelas (contoh: `feat: layar antrian dengan centang selesai`).
- Jangan menambah fitur di luar `prd.md` (lihat "Belum termasuk"). Kalau ada ide bagus, tulis di akhir jawaban sebagai saran, jangan langsung dikerjakan.
- Kalau ada yang ambigu, **tanya satu pertanyaan singkat** daripada menebak.
- Kalau sesuatu gagal, jelaskan penyebabnya dengan bahasa sederhana dan tawarkan langkah perbaikan.

## 3. Stack dan struktur

React + Next.js (App Router) + TypeScript, Tailwind CSS, Supabase (Postgres + Auth), Recharts, PWA.

```
/design                 PNG acuan desain
/supabase/migrations    file SQL berurutan (satu perubahan, satu file)
/src
  /app                  rute layar (Login, Order, Antrian, Keuangan, Terlaris, Pengaturan)
  /components           komponen UI bersama (Button, Chip, Card, Drawer, TabBar)
  /lib                  klien Supabase, format rupiah dan tanggal, tipe data
  /hooks                pengambilan data (useMenu, useOrders, useCashFlow, ...)
prd.md
AGENTS.md
```

Aturan kode:
- TypeScript ketat, hindari `any`.
- Komponen kecil dan bisa dipakai ulang; jangan menyalin markup yang sama di banyak layar.
- Semua uang disimpan sebagai **integer rupiah** (bukan desimal). Format tampilan lewat satu fungsi `formatRupiah` (`Rp 49.000`, locale `id-ID`).
- Tanggal memakai zona `Asia/Jakarta`.
- Teks antarmuka berbahasa Indonesia, tetap persis seperti di desain.

## 4. Aturan Supabase dan keamanan

- Skema hanya diubah lewat file migrasi di `/supabase/migrations`, bukan klik manual di dashboard.
- **RLS wajib aktif** di semua tabel. Hanya `authenticated` yang boleh akses.
- Kunci `anon` boleh ada di aplikasi web. Kunci `service_role` **tidak boleh** muncul di kode klien, repo, atau chat.
- Simpan rahasia di `.env` (masuk `.gitignore`) dan sediakan `.env.example` tanpa nilai asli.
- Membuat pesanan harus lewat fungsi database atomik `create_order` (order, item, pembayaran, dan catatan uang masuk sekaligus).
- Jangan menghapus atau menimpa data tanpa konfirmasi pemilik.

## 5. Tokens desain

**Warna**

| Nama | Hex | Pemakaian |
|---|---|---|
| Oranye merek | `#F79123` | header, tombol utama, tab aktif |
| Coklat tua | `#2A1408` | teks utama, border, tombol gelap |
| Krem | `#FFF4DC` | panel, drawer, tab bar |
| Latar aplikasi | `#FFF8EA` | latar layar |
| Garis lembut | `#EFD9B8` | border kartu |
| Teks sekunder | `#5E4637` | keterangan |
| Uang masuk | `#1D5FA8` | biru, tanda `+` |
| Uang keluar | `#B3380B` | oranye tua/merah, tanda `-`, garis putus-putus |
| Chip aktif | `#2A1408` bg + `#FFF4DC` teks | pilihan terpilih |

**Font:** judul (`h1`, `h2`) memakai **Lilita One** (bobot 400), teks lain **Baloo 2** (500, 700, 800). Keduanya dari Google Fonts.

**Bentuk dan ukuran**
- Lebar acuan layar 390 px, padding samping 24 px, konten lebar 342 px. Di tablet melebar sampai 720 px (grid 2 kolom), di laptop sampai 1040 px (grid 3 kolom).
- Header oranye tinggi 72 px. Tab bawah tinggi 82 px, 5 tab.
- Kartu radius 18 sampai 22 px, border 2 px `#EFD9B8`. Tombol pil radius penuh, border 2 px `#2A1408`.
- **Target sentuh minimal 44 px.** Teks minimal 14 px, input 18 px.
- Drawer Catat uang: muncul dari bawah, sudut atas membulat 28 px, latar belakang diburamkan (`backdrop-filter: blur(8px)` + lapisan `rgba(42,20,8,0.38)`).
- Line chart: garis Masuk biru solid, garis Keluar oranye tua putus-putus dengan titik berongga, supaya tidak hanya dibedakan lewat warna.

## 6. Peta layar dan perilaku

| Layar | File desain | Perilaku inti |
|---|---|---|
| Login | `01-login.png` | masuk lewat Supabase Auth |
| Order | `02-order.png` | cari menu, stepper, bar total, Bayar; tanggal + jam WIB di header; ikon menu membuka drawer kelola menu |
| Pembayaran | `03-bayar.png` | drawer dari Order: ceklist QRIS atau Tunai (QR di luar aplikasi), masuk antrian (bukan halaman baru) |
| Antrian | `04-antrian.png` | centang Selesai, Batal |
| Menu | `05-tambah-menu.png` | drawer dari ikon di Order: tambah dan hapus menu, tanpa foto |
| Keuangan | `06-keuangan.png`, `07-keuangan-drawer.png` | ringkasan, line chart, drawer Catat uang |
| Terlaris | `08-terlaris.png` | top 3 per hari dan per bulan |
| Pengaturan | belum ada desain | tab Setelan: ganti password, keluar |

Data di desain (nama pembeli, harga, angka grafik) hanya contoh; jangan dimasukkan ke aplikasi nyata kecuali sebagai data seed.

## 7. Definisi selesai

- Berjalan tanpa galat di konsol dan lolos pengecekan tipe.
- Tampilannya cocok dengan gambar di `/design` pada lebar 390 px.
- Data tersimpan dan terbaca benar di Supabase.
- Ada keadaan memuat, kosong, dan galat yang ramah.
- Ceklist `prd.md` dan Log sudah diperbarui.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
