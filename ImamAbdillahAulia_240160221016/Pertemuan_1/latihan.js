/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

const alat = {
  id: 1,
  kode: "KBL-HDMI",
  nama: "Kabel HDMI 10 Meter",
  jumlahTersedia: 8,
  kondisi: "BAIK",
};

const buatLabel = ({ kode, nama, jumlahTersedia, kondisi }) =>
  `[${kode}] ${nama} — tersedia ${jumlahTersedia} unit (Kondisi: ${kondisi})`;

console.log(buatLabel(alat));
