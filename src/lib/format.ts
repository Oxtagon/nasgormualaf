export function formatRupiah(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
}

const tanggalPanjang = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const tanggalPendek = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});

const hariSingkat = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  timeZone: "Asia/Jakarta",
});

export function formatTanggal(date: Date) {
  return tanggalPanjang.format(date);
}

const jamSekarang = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
  hour12: false,
});

export function formatJam(date: Date) {
  return jamSekarang.format(date);
}

export function formatTanggalPendek(date: Date) {
  return tanggalPendek.format(date);
}

export function formatHari(date: Date) {
  return hariSingkat.format(date);
}

const bulanPanjang = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const bulanSingkat = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  timeZone: "Asia/Jakarta",
});

export function formatBulan(date: Date) {
  return bulanPanjang.format(date);
}

export function formatBulanPendek(date: Date) {
  return bulanSingkat.format(date);
}

export function formatBulanInput(iso: string) {
  const [tahun, bulan] = iso.split("-").map(Number);
  if (!tahun || !bulan) return iso;
  return formatBulan(new Date(Date.UTC(tahun, bulan - 1, 1)));
}

export function formatTanggalInput(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Jakarta",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function geserTanggal(iso: string, selisihHari: number) {
  const [tahun, bulan, hari] = iso.split("-").map(Number);
  if (!tahun || !bulan || !hari) return iso;
  return new Date(Date.UTC(tahun, bulan - 1, hari + selisihHari))
    .toISOString()
    .slice(0, 10);
}

const tanggalTeks = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatTanggalTeks(iso: string) {
  const [tahun, bulan, hari] = iso.split("-").map(Number);
  if (!tahun || !bulan || !hari) return iso;
  return tanggalTeks.format(new Date(Date.UTC(tahun, bulan - 1, hari)));
}
