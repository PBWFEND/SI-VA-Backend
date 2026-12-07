-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_pengguna" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "nim" TEXT,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'mahasiswa',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_pengguna" ("createdAt", "email", "id", "nama", "nim", "passwordHash") SELECT "createdAt", "email", "id", "nama", "nim", "passwordHash" FROM "pengguna";
DROP TABLE "pengguna";
ALTER TABLE "new_pengguna" RENAME TO "pengguna";
CREATE UNIQUE INDEX "pengguna_nim_key" ON "pengguna"("nim");
CREATE UNIQUE INDEX "pengguna_email_key" ON "pengguna"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
