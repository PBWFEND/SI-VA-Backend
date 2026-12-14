import "dotenv/config";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pastikanDirektoriDatabase = (): void => {
  const url = process.env.DATABASE_URL?.trim() || "file:./prisma/dev.db";
  if (!url.startsWith("file:")) return;
  const jalurFile = url.slice("file:".length).split("?")[0];
  if (!jalurFile || jalurFile === ":memory:") return;
  mkdirSync(dirname(resolve(jalurFile)), { recursive: true });
};

const DDL_INISIAL: string[] = [
  `CREATE TABLE IF NOT EXISTS "Buku" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "judul" TEXT NOT NULL,
    "penulis" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "Anggota" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "nim" TEXT NOT NULL,
    "jurusan" TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS "pengguna" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'mahasiswa',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Anggota_nim_key" ON "Anggota"("nim");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "pengguna_email_key" ON "pengguna"("email");`,
];

export const inisialisasiDatabase = async (): Promise<void> => {
  pastikanDirektoriDatabase();
  const { prisma } = await import("../client.ts");
  try {
    for (const perintah of DDL_INISIAL) {
      await prisma.$executeRawUnsafe(perintah);
    }
  } finally {
    await prisma.$disconnect();
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    await inisialisasiDatabase();
    process.stdout.write('{"status":"db_ready"}\n');
  } catch (error) {
    process.stderr.write(
      `${JSON.stringify({ status: "db_init_error", pesan: error instanceof Error ? error.message : String(error) })}\n`,
    );
    process.exitCode = 1;
  }
}
