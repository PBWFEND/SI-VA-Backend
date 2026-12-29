/**
 * Pertemuan 11 — Prisma Client.
 * Tujuan: menyediakan satu instance Prisma untuk operasi resource buku pada service.
 * Cara menjalankan: konfigurasi .env, lalu jalankan server.ts.
 * Contoh pengujian: GET /api/buku mengembalikan daftar buku dari SQLite.
 */

import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export { prisma };