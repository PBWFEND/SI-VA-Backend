/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

const jeda = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const cekJadwalLab = async (kodeLab) => {
  await jeda(80);
  if (!kodeLab) throw new Error("Kode lab wajib diisi");
  return { kodeLab, status: "Kosong", slot: "13:00-15:00" };
};

try {
  console.log(await cekJadwalLab("LAB-RPL"));
} catch (err) {
  console.error("Gagal:", err.message);
}
