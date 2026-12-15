# Aktivitas Kelompok — Kesiapan Production Sistem Informasi Perpustakaan (Pertemuan 15)

## Identitas Kelompok 6
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA)
- **Studi Kasus:** Sistem Informasi Perpustakaan
- **Anggota Kelompok:**
  1. Raihan Anugrah Pratama — 240160221036
  2. Yosep Adipura Herdi — 240160221048
  3. Sarah Azkiya — 240160221057

---

## Checklist Kesiapan Production (§18)

1. **Build TypeScript ke JavaScript (`tsconfig.build.json`):**
   - `tsconfig.json` menjaga `noEmit: true` untuk `npm run typecheck`.
   - `tsconfig.build.json` mengaktifkan `rewriteRelativeImportExtensions: true` sehingga `npm run build` mengompilasi sumber dan `prisma/generated/` ke `dist/server.js` yang dapat dijalankan langsung oleh `node dist/server.js` (`npm start`).
2. **Validasi Environment Terpusat (`src/config/env.ts`):**
   - Membaca `NODE_ENV`, `PORT`, `APP_VERSION`, `LOG_LEVEL`, `DATABASE_URL`, `CORS_ORIGIN`, `JWT_SECRET`, dan `JWT_EXPIRES_IN`.
   - Mengumpulkan seluruh error ke dalam `KonfigurasiError` sekaligus sebelum server membuka port, lalu membekukan objek dengan `Object.freeze`.
3. **Pemisahan Liveness & Readiness (`src/routes/health.routes.ts`):**
   - `GET /health`: liveness check (`200`, tidak bergantung database).
   - `GET /ready`: readiness check (`200 siap` jika konfigurasi valid & Prisma `SELECT 1` berhasil; `503 belum_siap` jika gagal).
4. **Graceful Shutdown (`server.ts`):**
   - Menangani `SIGTERM` dan `SIGINT` dengan batas waktu `BATAS_TUTUP_MS` (`10000` ms), menyelesaikan request aktif via `server.close()`, menutup koneksi Prisma via `prisma.$disconnect()`, lalu keluar dengan exit code `0`.
5. **Kebersihan Artefak & Kontainerisasi:**
   - Menyertakan `.env.example`, `.gitignore`, `.dockerignore`, multi-stage `Dockerfile` (menjalankan `npm ci`, `npm run build`, `npm prune --omit=dev`, `USER node`, `HEALTHCHECK`), dan `compose.yaml`.
6. **Skrip Preflight (`scripts/preflight.ts`):**
   - Memeriksa versi Node.js, validitas konfigurasi, menyamarkan `DATABASE_URL`, serta memverifikasi keberadaan `dist/server.js` pada mode `production` (exit code `0` jika siap, `1` jika bermasalah).
