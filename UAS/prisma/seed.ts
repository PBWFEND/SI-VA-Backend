import { prisma } from "../client.ts";

const dataAwal = [
  { nama: "Nasi Goreng", kategori: "Makanan", harga: 15000, stok: 25 },
  { nama: "Mie Ayam", kategori: "Makanan", harga: 12000, stok: 20 },
  { nama: "Es Teh Manis", kategori: "Minuman", harga: 5000, stok: 40 },
];

async function main() {
  for (const item of dataAwal) {
    await prisma.menu.upsert({
      where: { nama_kategori: { nama: item.nama, kategori: item.kategori } },
      update: {},
      create: item,
    });
  }
  console.log("Seed E-Warung Kampus UAS selesai.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
