import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/client.ts";
import { hashPassword } from "../src/utils/password.ts";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "anggota" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nim" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "prodi" TEXT NOT NULL
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "anggota_nim_key" ON "anggota"("nim");`,
  `CREATE TABLE IF NOT EXISTS "absensi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "anggotaId" INTEGER NOT NULL,
    "tanggal" DATETIME NOT NULL,
    "waktuMasuk" TEXT,
    "status" TEXT NOT NULL,
    "keterangan" TEXT,
    CONSTRAINT "absensi_anggotaId_fkey" FOREIGN KEY ("anggotaId") REFERENCES "anggota" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  );`,
  `CREATE TABLE IF NOT EXISTS "pengguna" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nim" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MAHASISWA',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "pengguna_nim_key" ON "pengguna"("nim");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "pengguna_email_key" ON "pengguna"("email");`,
];

async function initDatabase(dbUrl: string) {
  const adapter = new PrismaLibSql({ url: dbUrl });
  const db = new PrismaClient({ adapter });

  try {
    for (const sql of SCHEMA_STATEMENTS) {
      await db.$executeRawUnsafe(sql);
    }

    await db.anggota.upsert({
      where: { nim: "240160221008" },
      update: {},
      create: {
        id: 1,
        nim: "240160221008",
        nama: "Della Kartika",
        prodi: "Sistem Informasi",
      },
    });

    await db.anggota.upsert({
      where: { nim: "240160221022" },
      update: {},
      create: {
        id: 2,
        nim: "240160221022",
        nama: "Marsya Nurdrianti",
        prodi: "Sistem Informasi",
      },
    });

    const adminPasswordHash = await hashPassword("AdminAbsensi123!");
    const mhsPasswordHash = await hashPassword("Mahasiswa123!");

    await db.pengguna.upsert({
      where: { email: "admin@si-va.local" },
      update: {},
      create: {
        nim: "0000000001",
        nama: "Administrator SI-VA",
        email: "admin@si-va.local",
        passwordHash: adminPasswordHash,
        role: "ADMIN",
      },
    });

    await db.pengguna.upsert({
      where: { email: "della@si-va.local" },
      update: {},
      create: {
        nim: "240160221008",
        nama: "Della Kartika",
        email: "della@si-va.local",
        passwordHash: mhsPasswordHash,
        role: "MAHASISWA",
      },
    });

    const count = await db.absensi.count();
    if (count === 0) {
      await db.absensi.createMany({
        data: [
          {
            id: 1,
            anggotaId: 1,
            tanggal: new Date("2026-12-14T00:00:00.000Z"),
            waktuMasuk: "08:00",
            status: "Hadir",
            keterangan: "Hadir tepat waktu pada praktikum pagi",
          },
          {
            id: 2,
            anggotaId: 2,
            tanggal: new Date("2026-12-15T00:00:00.000Z"),
            waktuMasuk: "08:15",
            status: "Izin",
            keterangan: "Izin kegiatan organisasi kampus",
          },
        ],
      });
    }
  } finally {
    await db.$disconnect();
  }
}

await initDatabase("file:./prisma/dev.db");
await initDatabase("file:./prisma/test.db");
process.stdout.write("Database dev.db dan test.db berhasil diinisialisasi dan di-seed.\n");
