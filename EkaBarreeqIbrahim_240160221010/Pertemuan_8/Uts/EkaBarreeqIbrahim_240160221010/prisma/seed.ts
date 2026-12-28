/**
 * Seed data awal E-Warung Kampus (idempoten dengan upsert).
 * Identitas: Eka Barreeq Ibrahim - 240160221010 - SI-VA
 * Jalankan: npm run seed
 */

import { prisma } from "../client.ts";

const menuAwal = [
  { nama: "Nasi Goreng Kampus", kategori: "makanan", harga: 15000, stok: 25, tersedia: true },
  { nama: "Mie Ayam Bakso", kategori: "makanan", harga: 14000, stok: 20, tersedia: true },
  { nama: "Es Teh Manis", kategori: "minuman", harga: 5000, stok: 50, tersedia: true },
  { nama: "Kopi Susu Gula Aren", kategori: "minuman", harga: 12000, stok: 30, tersedia: true },
  { nama: "Risol Mayo", kategori: "snack", harga: 4000, stok: 40, tersedia: true },
];

async function main() {
  for (const item of menuAwal) {
    await prisma.menu.upsert({
      where: { nama: item.nama },
      update: {},
      create: item,
    });
  }
  console.log(`Seed selesai: ${menuAwal.length} menu E-Warung Kampus siap.`);
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });