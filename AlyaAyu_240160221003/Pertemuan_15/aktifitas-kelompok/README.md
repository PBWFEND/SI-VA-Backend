# Aktivitas Kelompok — Pertemuan 15: Kesiapan Production dan Deployment

## Identitas Kelompok 2

- **Kelas:** SI-VA
- **Mata Kuliah:** Praktikum Backend Web Framework
- **Anggota Kelompok 2:**
  1. Muhammad Zaky
  2. Alya Ayu Meysha
  3. Sandika Yusuf Permana
  4. Imam Abdillah Aulia

---

## Checklist Persiapan Production Mini Project (Modul Bab 18)

| No | Kebutuhan Production | Implementasi pada `Pertemuan_15/tugas-finalisasi/` | Status |
|---|---|---|---|
| 1 | `tsconfig.build.json` dan hasil `dist/server.js` | `tsconfig.build.json` (`rewriteRelativeImportExtensions: true`, `outDir: "dist"`, `rootDir: "."`), `npm run build` mengompilasi `app.ts`, `server.ts`, `client.ts`, `client-api.ts`, `src/**/*.ts`, dan `prisma/generated/**/*.ts` ke `dist/`; `npm start` menjalankan `node dist/server.js`. | Terpenuhi |
| 2 | Konfigurasi environment & laporan kesalahan sekaligus | `src/config/env.ts` + `src/config/jenis.ts`: `bacaKonfigurasi(env)` mengumpulkan semua pelanggaran (`NODE_ENV`, `PORT`, `LOG_LEVEL`, `JWT_SECRET`, rate limit, `DATABASE_URL` wajib pada `production`) ke dalam satu `KonfigurasiError` berisi daftar `masalah`. | Terpenuhi |
| 3 | Pemisahan `/health` dan `/ready` | `src/health/kesiapan.ts` & `src/routes/health.routes.ts`: `GET /health` memeriksa liveness proses tanpa DB (`200`), sedangkan `GET /ready` memvalidasi konfigurasi dan menjalankan `prisma.$queryRaw` (`200` bila `"siap"`, `503` bila tidak siap). | Terpenuhi |
| 4 | Graceful shutdown `SIGTERM` dengan batas waktu | `server.ts`: menangkap `SIGTERM` dan `SIGINT`, mencatat log JSON, menghentikan penerimaan koneksi baru dengan `server.close()`, menutup koneksi Prisma (`prisma.$disconnect()`), dan memberi batas `BATAS_TUTUP_MS = 10_000`. | Terpenuhi |
| 5 | Konfigurasi pendukung & container | `.env.example`, `.gitignore`, `.dockerignore`, multi-stage `Dockerfile` (`node:22-alpine`, `npm prune --omit=dev`, `USER node`, `HEALTHCHECK`), dan `compose.yaml` satu layanan SQLite dengan volume persisten. | Terpenuhi |
| 6 | Skrip `preflight` otomatis | `scripts/preflight.ts`: memeriksa versi Node (`>= 22`), memvalidasi environment, menyamarkan `DATABASE_URL`, memeriksa keberadaan `dist/server.js` pada `production`, lalu keluar dengan exit code `0` atau `1`. | Terpenuhi |

---

## Catatan Uji Tukar Dokumentasi Antar Kelompok (Simulasi Clone Baru)

Saat project dijalankan hanya berbekal `README.md` dan `.env.example`, hal-hal berikut dipastikan tertulis eksplisit agar tidak menimbulkan pertanyaan:

1. **Nilai awal `JWT_SECRET` minimal 32 byte:** `.env.example` sengaja mengosongkan `JWT_SECRET=""` sehingga `preflight` dan startup memberi error yang jelas sebelum penguji mengisinya dengan secret acak >= 32 byte.
2. **Instalasi Prisma + SQLite di Windows Node.js v24:** `README.md` mencantumkan urutan `npm ci --ignore-scripts`, `prebuild-install` untuk `better-sqlite3@12.11.1` nested, `npx --no-install prisma generate`, dan `npx --no-install prisma migrate deploy` sebelum `npm run build`.
3. **Urutan `preflight` pada mode production:** `npm run build` harus dijalankan lebih dulu sebelum `NODE_ENV=production npm run preflight` karena `preflight` memverifikasi keberadaan `dist/server.js`.
