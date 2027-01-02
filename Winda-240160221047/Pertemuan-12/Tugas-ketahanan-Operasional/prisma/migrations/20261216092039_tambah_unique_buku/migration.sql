/*
  Warnings:

  - A unique constraint covering the columns `[judul,penulis]` on the table `buku` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "buku_judul_penulis_key" ON "buku"("judul", "penulis");
