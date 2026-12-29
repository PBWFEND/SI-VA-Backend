/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { prisma } from "./prisma/client.ts";

const pengguna = await prisma.pengguna.upsert({
  where: { email: "imam@kampus.ac.id" },
  update: {},
  create: { nama: "Imam Abdillah Aulia", email: "imam@kampus.ac.id", peran: "MAHASISWA" },
});
console.log("Pengguna tersimpan:", pengguna);
await prisma.$disconnect();
