/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { prisma } from "./prisma/client.ts";

const tambahPengguna = async () => {
  const pengguna = await prisma.pengguna.upsert({
    where: { email: "khotim@kampus.ac.id" },
    update: {},
    create: { nama: "Muhamad Khotim Mubarok", email: "khotim@kampus.ac.id", peran: "MAHASISWA" },
  });
  console.log("Pengguna tersimpan:", pengguna);
};

await tambahPengguna();
await prisma.$disconnect();
