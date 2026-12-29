/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

const daftarAlat = [
  { id: 1, kode: "PRJ-01", nama: "Proyektor Epson", jumlahTersedia: 4, kategori: "PROYEKTOR", kondisi: "BAIK" },
  { id: 2, kode: "MIC-02", nama: "Mikrofon Wireless", jumlahTersedia: 6, kategori: "AUDIO", kondisi: "BAIK" },
  { id: 3, kode: "RTR-01", nama: "Router Mikrotik", jumlahTersedia: 0, kategori: "JARINGAN", kondisi: "PERBAIKAN" },
];

export const ambilSemuaAlat = async () =>
  new Promise((resolve) => setTimeout(() => resolve([...daftarAlat]), 100));

export const cariAlatSiapPinjam = async (kategori) => {
  const semua = await ambilSemuaAlat();
  return semua.filter(
    (a) => a.jumlahTersedia > 0 && a.kondisi === "BAIK" && (!kategori || a.kategori === kategori)
  );
};

export const totalUnitTersedia = async () => {
  const semua = await ambilSemuaAlat();
  return semua.reduce((total, a) => total + a.jumlahTersedia, 0);
};
