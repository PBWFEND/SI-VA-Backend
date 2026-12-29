/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

const daftarReservasi = [
  { id: 1, peminjam: "Raka", ruang: "LAB-RPL", durasiJam: 2, disetujui: true },
  { id: 2, peminjam: "Nadia", ruang: "LAB-DB", durasiJam: 3, disetujui: false },
  { id: 3, peminjam: "Dimas", ruang: "R-302", durasiJam: 2, disetujui: true },
];

const totalJamDisetujui = daftarReservasi
  .filter(({ disetujui }) => disetujui)
  .reduce((total, { durasiJam }) => total + durasiJam, 0);

console.log(`Total jam reservasi disetujui: ${totalJamDisetujui} jam`);
