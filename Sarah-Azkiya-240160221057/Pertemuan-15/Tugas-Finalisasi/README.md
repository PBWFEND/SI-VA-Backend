# Tugas Finalisasi & Deployment — Sistem Informasi Perpustakaan (Pertemuan 15)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Kelas:** SI-VA
- **Kelompok:** 6 (Raihan Anugrah Pratama, Yosep Adipura Herdi, Sarah Azkiya)
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Arsitektur Production Readiness (§22)

1. **Build TypeScript (`tsconfig.build.json`):** Mengompilasi `app.ts`, `server.ts`, `db.ts`, `src/**/*.ts`, dan `prisma/generated/**/*.ts` ke `dist/` dengan `rewriteRelativeImportExtensions: true`. `npm start` menjalankan `node dist/server.js`.
2. **Validasi Environment (`src/config/env.ts`):** Memvalidasi `NODE_ENV`, `PORT`, `APP_VERSION`, `LOG_LEVEL`, `DATABASE_URL` (wajib pada `production`), `CORS_ORIGIN`, `JWT_SECRET` (min 32 karakter), dan `JWT_EXPIRES_IN`, mengumpulkan semua error sekaligus ke `KonfigurasiError`, membekukan konfigurasi dengan `Object.freeze`, serta menyamarkan kredensial DB melalui `samarkanDatabaseUrl()`.
3. **Endpoint Kesehatan (`src/routes/health.routes.ts`):**
   - `GET /health` (liveness, `200`, independen dari database).
   - `GET /ready` (readiness, `200 siap` jika DB terhubung; `503 belum_siap` jika konfigurasi/DB bermasalah).
4. **Graceful Shutdown (`server.ts`):** Menangani `SIGTERM` & `SIGINT` dengan batas waktu `10_000` ms (`BATAS_TUTUP_MS`), `server.close()`, dan `prisma.$disconnect()`.
5. **Preflight & Kontainer:** Tersedia `scripts/preflight.ts`, `.env.example`, `.gitignore`, `.dockerignore`, multi-stage `Dockerfile`, dan `compose.yaml`.

---

## Daftar Variabel Environment (`.env.example`)

| Variabel | Tujuan | Default |
| :--- | :--- | :--- |
| `NODE_ENV` | Mode lingkungan (`development`, `test`, `production`) | `development` |
| `PORT` | Port HTTP server (`1–65535`) | `3015` |
| `APP_VERSION` | Versi aplikasi pada `/health` dan `/ready` | `1.0.0` |
| `LOG_LEVEL` | Tingkat log JSON (`debug`, `info`, `warn`, `error`) | `info` |
| `DATABASE_URL` | Koneksi SQLite/Prisma (wajib saat `production`) | `file:./prisma/dev.db` |
| `CORS_ORIGIN` | Daftar whitelist origin CORS dipisah koma | `http://localhost:5173` |
| `JWT_SECRET` | Kunci penandatanganan JWT (wajib >= 32 karakter) | — *(isi di `.env`)* |
| `JWT_EXPIRES_IN` | Masa berlaku access token | `15m` |

---

## Cara Install, Build, dan Menjalankan

```powershell
Copy-Item .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm test
npm run build
npm run preflight
npm start
```

---

## Hasil Pengujian Aktual

- **`npm run typecheck`:** Lulus (`0` error).
- **`npm test`:** `tests 8`, `suites 3`, `pass 8`, `fail 0` (termasuk uji `GET /ready` mengembalikan `503` saat DB gagal sementara `GET /health` tetap `200`).
- **`npm run build`:** Berhasil menghasilkan `dist/server.js`.
- **`npm run preflight` (development, pre-build):** Exit code `0`, `buildSiap: false`, `masalah: []`.
- **`NODE_ENV=production npm run preflight` (pre-build):** Exit code `1`, `masalah: ["Hasil build dist/server.js belum tersedia (jalankan npm run build)"]`.
- **`NODE_ENV=production npm run preflight` (post-build):** Exit code `0`, `buildSiap: true`, `masalah: []`.
- **`PORT=70000 npm run preflight`:** Exit code `1`, `masalah: ["PORT harus bilangan bulat positif 1-65535 (diterima \"70000\")"]`.
- **`node dist/server.js` (`npm start`):** Berhasil melayani `GET /health` (`200`), `GET /ready` (`200`), dan `GET /api/buku` (`200`).
- **Docker:** `Dockerfile` (multi-stage) dan `compose.yaml` telah disiapkan dan diverifikasi strukturnya secara statis; eksekusi `docker build` / `docker run` belum dilakukan karena binary `docker` tidak tersedia di lingkungan mesin ini.
