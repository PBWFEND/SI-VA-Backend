import "dotenv/config";
import { prisma } from "../db.ts";
import { hashPassword } from "../src/service/auth.service.ts";

async function seedPenggunaJikaBelumAda(data: {
  nim: string;
  nama: string;
  email: string;
  passwordHash: string;
  role: string;
}) {
  const ada = await prisma.pengguna.findFirst({
    where: { OR: [{ email: data.email }, { nim: data.nim }] },
  });
  if (!ada) {
    await prisma.pengguna.create({ data });
  }
}

async function seedAnggotaJikaBelumAda(data: {
  nim: string;
  nama: string;
  jurusan: string;
  email: string;
}) {
  const ada = await prisma.anggota.findFirst({
    where: { OR: [{ email: data.email }, { nim: data.nim }] },
  });
  if (!ada) {
    await prisma.anggota.create({ data });
  }
}

async function main() {
  const demoPasswordHash = await hashPassword("DemoPerpus2026!");

  // 1. Akun demo idempotent (staf, dosen, mahasiswa) — aman dijalankan berulang tanpa merusak data pengguna lain
  await seedPenggunaJikaBelumAda({
    nim: "240160220001",
    nama: "Petugas Perpustakaan",
    email: "staf@perpustakaan.demo",
    passwordHash: demoPasswordHash,
    role: "staf",
  });

  await seedPenggunaJikaBelumAda({
    nim: "240160220002",
    nama: "Dosen Pengampu",
    email: "dosen@perpustakaan.demo",
    passwordHash: demoPasswordHash,
    role: "dosen",
  });

  await seedPenggunaJikaBelumAda({
    nim: "240160221057",
    nama: "Sarah Azkiya",
    email: "sarah@perpustakaan.demo",
    passwordHash: demoPasswordHash,
    role: "mahasiswa",
  });

  // 2. Katalog buku awal
  await prisma.buku.upsert({
    where: { isbn: "978-0132350884" },
    update: {},
    create: {
      isbn: "978-0132350884",
      judul: "Clean Code",
      penulis: "Robert C. Martin",
      penerbit: "Prentice Hall",
      tahun: 2008,
      stok: 5,
    },
  });

  await prisma.buku.upsert({
    where: { isbn: "978-0134757599" },
    update: {},
    create: {
      isbn: "978-0134757599",
      judul: "Refactoring",
      penulis: "Martin Fowler",
      penerbit: "Addison-Wesley",
      tahun: 2018,
      stok: 3,
    },
  });

  // 3. Data anggota perpustakaan awal
  await seedAnggotaJikaBelumAda({
    nim: "240160221057",
    nama: "Sarah Azkiya",
    jurusan: "Sistem Informasi",
    email: "sarah@perpustakaan.demo",
  });

  await seedAnggotaJikaBelumAda({
    nim: "240160221036",
    nama: "Raihan Anugrah Pratama",
    jurusan: "Sistem Informasi",
    email: "raihan@perpustakaan.demo",
  });

  console.log("Seed data demo perpustakaan selesai (idempotent).");
}

main()
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
