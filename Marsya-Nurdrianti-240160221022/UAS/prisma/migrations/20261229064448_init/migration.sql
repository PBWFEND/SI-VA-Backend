-- CreateTable
CREATE TABLE "users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nim" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MAHASISWA',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "sesi_absensi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT,
    "tanggal" DATETIME NOT NULL,
    "waktuMulai" DATETIME NOT NULL,
    "waktuSelesai" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdByUserId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "sesi_absensi_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "absensi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "sesiAbsensiId" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'HADIR',
    "keterangan" TEXT,
    "waktuPencatatan" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "absensi_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "absensi_sesiAbsensiId_fkey" FOREIGN KEY ("sesiAbsensiId") REFERENCES "sesi_absensi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_nim_key" ON "users"("nim");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "sesi_absensi_createdByUserId_idx" ON "sesi_absensi"("createdByUserId");

-- CreateIndex
CREATE INDEX "sesi_absensi_status_tanggal_idx" ON "sesi_absensi"("status", "tanggal");

-- CreateIndex
CREATE INDEX "absensi_sesiAbsensiId_idx" ON "absensi"("sesiAbsensiId");

-- CreateIndex
CREATE INDEX "absensi_status_idx" ON "absensi"("status");

-- CreateIndex
CREATE UNIQUE INDEX "absensi_userId_sesiAbsensiId_key" ON "absensi"("userId", "sesiAbsensiId");
