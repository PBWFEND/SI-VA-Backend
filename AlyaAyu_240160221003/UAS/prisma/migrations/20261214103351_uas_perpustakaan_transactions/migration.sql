/*
  Warnings:

  - Added the required column `isbn` to the `Buku` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "peminjaman" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kodeTransaksi" TEXT NOT NULL,
    "anggotaId" INTEGER NOT NULL,
    "penggunaId" INTEGER NOT NULL,
    "tanggalPinjam" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tanggalJatuhTempo" DATETIME NOT NULL,
    "tanggalSelesai" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'DIPINJAM',
    "catatan" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "peminjaman_anggotaId_fkey" FOREIGN KEY ("anggotaId") REFERENCES "Anggota" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "peminjaman_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "pengguna" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "detail_peminjaman" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "peminjamanId" INTEGER NOT NULL,
    "bukuId" INTEGER NOT NULL,
    "judulBuku" TEXT NOT NULL,
    "isbnBuku" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "jumlahDikembalikan" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "detail_peminjaman_peminjamanId_fkey" FOREIGN KEY ("peminjamanId") REFERENCES "peminjaman" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "detail_peminjaman_bukuId_fkey" FOREIGN KEY ("bukuId") REFERENCES "Buku" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pengembalian" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "peminjamanId" INTEGER NOT NULL,
    "penggunaId" INTEGER NOT NULL,
    "tanggalKembali" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "catatan" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pengembalian_peminjamanId_fkey" FOREIGN KEY ("peminjamanId") REFERENCES "peminjaman" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pengembalian_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "pengguna" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "detail_pengembalian" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "pengembalianId" INTEGER NOT NULL,
    "detailPeminjamanId" INTEGER NOT NULL,
    "bukuId" INTEGER NOT NULL,
    "jumlahDikembalikan" INTEGER NOT NULL,
    CONSTRAINT "detail_pengembalian_pengembalianId_fkey" FOREIGN KEY ("pengembalianId") REFERENCES "pengembalian" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "detail_pengembalian_detailPeminjamanId_fkey" FOREIGN KEY ("detailPeminjamanId") REFERENCES "detail_peminjaman" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Anggota" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "nim" TEXT NOT NULL,
    "jurusan" TEXT NOT NULL,
    "penggunaId" INTEGER,
    CONSTRAINT "Anggota_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "pengguna" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Anggota" ("id", "jurusan", "nama", "nim") SELECT "id", "jurusan", "nama", "nim" FROM "Anggota";
DROP TABLE "Anggota";
ALTER TABLE "new_Anggota" RENAME TO "Anggota";
CREATE UNIQUE INDEX "Anggota_nim_key" ON "Anggota"("nim");
CREATE UNIQUE INDEX "Anggota_penggunaId_key" ON "Anggota"("penggunaId");
CREATE TABLE "new_Buku" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "isbn" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "penulis" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL
);
INSERT INTO "new_Buku" ("id", "judul", "penulis", "stok", "tahun") SELECT "id", "judul", "penulis", "stok", "tahun" FROM "Buku";
DROP TABLE "Buku";
ALTER TABLE "new_Buku" RENAME TO "Buku";
CREATE UNIQUE INDEX "Buku_isbn_key" ON "Buku"("isbn");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "peminjaman_kodeTransaksi_key" ON "peminjaman"("kodeTransaksi");

-- CreateIndex
CREATE UNIQUE INDEX "detail_peminjaman_peminjamanId_bukuId_key" ON "detail_peminjaman"("peminjamanId", "bukuId");

-- CreateIndex
CREATE UNIQUE INDEX "detail_pengembalian_pengembalianId_detailPeminjamanId_key" ON "detail_pengembalian"("pengembalianId", "detailPeminjamanId");
