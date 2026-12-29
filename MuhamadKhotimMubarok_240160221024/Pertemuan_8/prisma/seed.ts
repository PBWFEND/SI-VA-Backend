/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { prisma } from "./client.ts";

const dataRuang = [
  { kode: "LAB-RPL", nama: "Lab Rekayasa Perangkat Lunak", gedung: "Gedung A", kapasitas: 40, kategori: "LAB" },
  { kode: "LAB-NET", nama: "Lab Jaringan Komputer", gedung: "Gedung A", kapasitas: 32, kategori: "LAB" },
  { kode: "SEM-1", nama: "Ruang Seminar 1", gedung: "Gedung Rektorat", kapasitas: 80, kategori: "SEMINAR" },
];

for (const r of dataRuang) {
  await prisma.ruang.upsert({
    where: { kode: r.kode },
    update: {},
    create: r,
  });
}

await prisma.pengguna.upsert({
  where: { email: "khotim@kampus.ac.id" },
  update: {},
  create: {
    nama: "Muhamad Khotim Mubarok",
    email: "khotim@kampus.ac.id",
    passwordHash: "seeded-hash-ganti-saat-login",
    role: "MAHASISWA",
  },
});

console.log("Seed RuangLab Kampus selesai (idempotent).");
await prisma.$disconnect();
