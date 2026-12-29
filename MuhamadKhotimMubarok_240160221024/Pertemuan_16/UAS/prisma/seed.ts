/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { prisma } from "./client.ts";

const daftarRuang = [
  { kode: "LAB-RPL", nama: "Lab Rekayasa Perangkat Lunak", gedung: "Gedung A", kapasitas: 40, kategori: "LAB", deskripsi: "Dilengkapi proyektor dan 40 PC." },
  { kode: "LAB-AI", nama: "Lab Kecerdasan Buatan", gedung: "Gedung A", kapasitas: 30, kategori: "LAB", deskripsi: "Workstation GPU untuk riset ML." },
  { kode: "SEM-1", nama: "Ruang Seminar 1", gedung: "Gedung Rektorat", kapasitas: 80, kategori: "SEMINAR", deskripsi: "Cocok untuk seminar & sidang." },
];

for (const r of daftarRuang) {
  await prisma.ruang.upsert({ where: { kode: r.kode }, update: {}, create: r });
}

await prisma.pengguna.upsert({
  where: { email: "khotim@kampus.ac.id" },
  update: {},
  create: { nama: "Muhamad Khotim Mubarok", email: "khotim@kampus.ac.id", passwordHash: "seed-hash", role: "MAHASISWA" },
});

console.log("Seed UAS RuangLab Kampus selesai.");
await prisma.$disconnect();
