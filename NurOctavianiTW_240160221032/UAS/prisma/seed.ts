import "dotenv/config";
import { prisma } from "../src/db/prisma.ts";
import { hashPassword } from "../src/service/auth.service.ts";

const seed = async () => {
  const passwordUji = "PerpusUji123!";
  const passwordHash = await hashPassword(passwordUji);

  await prisma.pengguna.upsert({
    where: { email: "admin@perpus.test" },
    update: {},
    create: {
      nim: "240160221001",
      nama: "Administrator Perpustakaan",
      email: "admin@perpus.test",
      passwordHash,
      role: "admin",
    },
  });

  await prisma.pengguna.upsert({
    where: { email: "petugas@perpus.test" },
    update: {},
    create: {
      nim: "240160221002",
      nama: "Petugas Perpustakaan",
      email: "petugas@perpus.test",
      passwordHash,
      role: "petugas",
    },
  });

  await prisma.pengguna.upsert({
    where: { email: "octa@perpus.test" },
    update: {},
    create: {
      nim: "240160221032",
      nama: "Nur Octaviani Tri Wulandari",
      email: "octa@perpus.test",
      passwordHash,
      role: "anggota",
    },
  });

  const jumlahBuku = await prisma.buku.count();
  if (jumlahBuku === 0) {
    await prisma.buku.createMany({
      data: [
        {
          judul: "Clean Code",
          penulis: "Robert C. Martin",
          penerbit: "Prentice Hall",
          tahun: 2008,
          stok: 5,
        },
        {
          judul: "Designing Data-Intensive Applications",
          penulis: "Martin Kleppmann",
          penerbit: "O'Reilly Media",
          tahun: 2017,
          stok: 3,
        },
      ],
    });
  }

  await prisma.anggota.upsert({
    where: { nim: "240160221032" },
    update: {},
    create: {
      nama: "Nur Octaviani Tri Wulandari",
      nim: "240160221032",
      jurusan: "Sistem Informasi",
    },
  });

  console.log("Seed data awal Sistem Informasi Perpustakaan selesai.");
};

try {
  await seed();
} finally {
  await prisma.$disconnect();
}
