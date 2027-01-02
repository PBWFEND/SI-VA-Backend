import "dotenv/config";
import * as bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const wajibPassword = (namaEnv: string, cadanganDev: string): string => {
  const nilai = (process.env[namaEnv] ?? "").trim();
  if (nilai.length >= 8) return nilai;
  if (process.env.NODE_ENV === "production") {
    throw new Error(`${namaEnv} minimal 8 karakter wajib diisi saat NODE_ENV=production`);
  }
  return cadanganDev;
};

const bukuAwal = [
  { judul: "Clean Code", penulis: "Robert C. Martin", tahun: 2008, stok: 5 },
  { judul: "The Pragmatic Programmer", penulis: "Andrew Hunt & David Thomas", tahun: 1999, stok: 3 },
  { judul: "Designing Data-Intensive Applications", penulis: "Martin Kleppmann", tahun: 2017, stok: 2 },
  { judul: "Refactoring", penulis: "Martin Fowler", tahun: 2018, stok: 0 },
];

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@example.com").trim().toLowerCase();
  const mhsEmail = (process.env.SEED_MHS_EMAIL ?? "mhs@example.com").trim().toLowerCase();

  const adminHash = await bcrypt.hash(wajibPassword("SEED_ADMIN_PASSWORD", "PasswordAdmin123!"), 10);
  const mhsHash = await bcrypt.hash(wajibPassword("SEED_MHS_PASSWORD", "PasswordMhs123!"), 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminHash, role: "admin" },
    create: { email: adminEmail, passwordHash: adminHash, role: "admin" },
  });

  await prisma.user.upsert({
    where: { email: mhsEmail },
    update: { passwordHash: mhsHash, role: "mahasiswa" },
    create: { email: mhsEmail, passwordHash: mhsHash, role: "mahasiswa" },
  });

  for (const buku of bukuAwal) {
    await prisma.buku.upsert({
      where: {
        judul_penulis: {
          judul: buku.judul,
          penulis: buku.penulis,
        },
      },
      update: { tahun: buku.tahun, stok: buku.stok },
      create: buku,
    });
  }

  console.log(
    JSON.stringify({
      pesan: "seed selesai (idempoten)",
      users: [adminEmail, mhsEmail],
      jumlahBuku: bukuAwal.length,
    }),
  );
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
