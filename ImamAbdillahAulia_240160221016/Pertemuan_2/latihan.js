/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

const jeda = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const cekStokAlat = async (kodeAlat) => {
  await jeda(80);
  if (!kodeAlat) throw new Error("Kode alat wajib diisi");
  return { kodeAlat, status: "Tersedia", lokasi: "Gudang Utama" };
};

try {
  console.log(await cekStokAlat("PRJ-01"));
} catch (err) {
  console.error("Gagal:", err.message);
}
