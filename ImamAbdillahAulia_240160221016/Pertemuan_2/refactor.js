/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

const daftarPeminjaman = [
  { id: 1, peminjam: "Fajar", alat: "PRJ-01", jumlah: 1, dikembalikan: true },
  { id: 2, peminjam: "Salsa", alat: "MIC-02", jumlah: 2, dikembalikan: false },
  { id: 3, peminjam: "Rendra", alat: "PRJ-01", jumlah: 1, dikembalikan: false },
];

const unitMasihDipinjam = daftarPeminjaman
  .filter(({ dikembalikan }) => !dikembalikan)
  .reduce((total, { jumlah }) => total + jumlah, 0);

console.log(`Total unit yang masih dipinjam: ${unitMasihDipinjam} unit`);
