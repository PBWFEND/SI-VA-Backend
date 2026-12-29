/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

const daftarRuang = [
  { id: 1, kode: "LAB-RPL", nama: "Lab RPL", kapasitas: 40, kategori: "LAB", tersedia: true },
  { id: 2, kode: "LAB-DB", nama: "Lab Basis Data", kapasitas: 36, kategori: "LAB", tersedia: true },
  { id: 3, kode: "R-302", nama: "Ruang Kelas 302", kapasitas: 45, kategori: "KELAS", tersedia: false },
];

export const ambilSemuaRuang = async () =>
  new Promise((resolve) => setTimeout(() => resolve([...daftarRuang]), 120));

export const cariRuangTersedia = async (minimalKapasitas = 0) => {
  const semua = await ambilSemuaRuang();
  return semua.filter((r) => r.tersedia && r.kapasitas >= minimalKapasitas);
};

export const ringkasKapasitas = async () => {
  const semua = await ambilSemuaRuang();
  return semua.reduce(
    (acc, r) => ({
      jumlahRuang: acc.jumlahRuang + 1,
      totalKapasitas: acc.totalKapasitas + r.kapasitas,
    }),
    { jumlahRuang: 0, totalKapasitas: 0 }
  );
};
