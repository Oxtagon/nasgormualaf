import {
  formatBulanInput,
  formatRupiah,
  formatTanggal,
  formatTanggalTeks,
} from "./format";
import type { CashEntry } from "./types";

function aman(teks: string) {
  const ganti: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return teks.replace(/[&<>"']/g, (c) => ganti[c] ?? c);
}

export function cetakLaporanBulanan(entri: CashEntry[], bulan: string) {
  const data = entri
    .filter((e) => e.date.startsWith(bulan))
    .sort((a, b) => a.date.localeCompare(b.date));

  const masuk = data
    .filter((e) => e.type === "in")
    .reduce((jumlah, e) => jumlah + e.amount, 0);
  const keluar = data
    .filter((e) => e.type === "out")
    .reduce((jumlah, e) => jumlah + e.amount, 0);
  const judul = aman(formatBulanInput(bulan));

  const baris = data.length
    ? data
        .map(
          (e) => `<tr>
        <td>${aman(formatTanggalTeks(e.date))}</td>
        <td>${aman(e.note)}</td>
        <td>${aman(e.category)}</td>
        <td class="angka masuk">${e.type === "in" ? formatRupiah(e.amount) : "—"}</td>
        <td class="angka keluar">${e.type === "out" ? formatRupiah(e.amount) : "—"}</td>
      </tr>`,
        )
        .join("")
    : `<tr><td colspan="5" class="kosong">Belum ada transaksi pada bulan ini.</td></tr>`;

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Laporan Keuangan ${judul}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #2a1408; font-family: "Segoe UI", Arial, sans-serif; font-size: 12px; }
  header { border-bottom: 3px solid #f79123; padding-bottom: 12px; margin-bottom: 18px; }
  h1 { margin: 0; font-size: 26px; }
  .sub { color: #5e4637; margin-top: 4px; }
  .ringkas { display: flex; gap: 10px; margin-bottom: 18px; }
  .kartu { flex: 1; border: 1.5px solid #efd9b8; border-radius: 10px; padding: 10px 12px; }
  .kartu p { margin: 0; }
  .kartu .label { color: #5e4637; font-size: 11px; }
  .kartu .nilai { font-size: 18px; font-weight: 700; margin-top: 2px; }
  .kartu.masuk .nilai { color: #1d5fa8; }
  .kartu.keluar .nilai { color: #b3380b; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 7px 6px; border-bottom: 1px solid #efd9b8; text-align: left; vertical-align: top; }
  th { background: #fff4dc; font-size: 11px; text-transform: uppercase; letter-spacing: .03em; }
  .angka { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .masuk { color: #1d5fa8; }
  .keluar { color: #b3380b; }
  tfoot td { font-weight: 700; border-top: 2px solid #2a1408; border-bottom: none; }
  .kosong { text-align: center; color: #5e4637; padding: 24px; }
  footer { margin-top: 18px; color: #5e4637; font-size: 10px; }
</style>
</head>
<body>
  <header>
    <h1>Laporan Keuangan</h1>
    <div class="sub">Nasgor Mualaf · ${judul}</div>
  </header>
  <div class="ringkas">
    <div class="kartu masuk"><p class="label">Uang masuk</p><p class="nilai">${formatRupiah(masuk)}</p></div>
    <div class="kartu keluar"><p class="label">Uang keluar</p><p class="nilai">${formatRupiah(keluar)}</p></div>
    <div class="kartu"><p class="label">Saldo</p><p class="nilai">${formatRupiah(masuk - keluar)}</p></div>
  </div>
  <table>
    <thead>
      <tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="angka">Masuk</th><th class="angka">Keluar</th></tr>
    </thead>
    <tbody>${baris}</tbody>
    <tfoot>
      <tr><td colspan="3">Total</td><td class="angka masuk">${formatRupiah(masuk)}</td><td class="angka keluar">${formatRupiah(keluar)}</td></tr>
    </tfoot>
  </table>
  <footer>Dicetak ${aman(formatTanggal(new Date()))} dari aplikasi kasir Nasgor Mualaf.</footer>
  <script>window.onafterprint = () => window.close();</script>
</body>
</html>`;

  const jendela = window.open("", "_blank", "width=900,height=700");
  if (!jendela) return false;
  jendela.opener = null;
  jendela.document.write(html);
  jendela.document.close();
  jendela.focus();
  jendela.setTimeout(() => jendela.print(), 250);
  return true;
}
