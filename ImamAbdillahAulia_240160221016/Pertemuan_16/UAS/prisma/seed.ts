/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { prisma } from "./client.ts";

const daftarAlat = [
  { kode: "PRJ-01", nama: "Proyektor Epson EB-X51", lokasi: "Gudang Utama", jumlahTotal: 5, jumlahTersedia: 5, kategori: "PROYEKTOR", deskripsi: "Resolusi XGA 3800 lumens." },
  { kode: "MIC-01", nama: "Mikrofon Wireless Shure", lokasi: "Ruang Audio", jumlahTotal: 8, jumlahTersedia: 8, kategori: "AUDIO", deskripsi: "Jangkauan hingga 50 meter." },
  { kode: "SWT-01", nama: "Switch Cisco 24 Port", lokasi: "Lab Jaringan", jumlahTotal: 3, jumlahTersedia: 3, kategori: "JARINGAN", deskripsi: "Gigabit managed switch." },
];

for (const a of daftarAlat) {
  await prisma.alat.upsert({ where: { kode: a.kode }, update: {}, create: a });
}

await prisma.pengguna.upsert({
  where: { email: "imam@kampus.ac.id" },
  update: {},
  create: { nama: "Imam Abdillah Aulia", email: "imam@kampus.ac.id", passwordHash: "seed-hash", role: "MAHASISWA" },
});

console.log("Seed UAS SaranaKampus selesai.");
await prisma.$disconnect();
