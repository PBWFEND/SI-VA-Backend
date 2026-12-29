/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

const ruang = {
  id: 1,
  kode: "LAB-NET",
  nama: "Lab Jaringan Komputer",
  kapasitas: 32,
  tersedia: true,
};

const buatRingkasan = ({ kode, nama, kapasitas, tersedia }) =>
  `[${kode}] ${nama} — kapasitas ${kapasitas} orang (${tersedia ? "Tersedia" : "Dipakai"})`;

console.log(buatRingkasan(ruang));
