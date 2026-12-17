# Tugas Pertemuan 15 — Deployment dan Finalisasi Project

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (`SI-VA`)  
**Studi Kasus:** Sistem Informasi Perpustakaan  
**Port Default:** `3015`

---

## 1. Deskripsi Singkat

Proyek ini memfinalisasi **REST API Sistem Informasi Perpustakaan** agar siap dijalankan pada lingkungan produksi:
- **Build TypeScript Produksi (`tsconfig.build.json`):** Mengompilasi `app.ts`, `server.ts`, `src/**/*.ts`, dan `prisma/generated/**/*.ts` menjadi JavaScript di `dist/` dengan `rewriteRelativeImportExtensions: true`, lalu dijalankan melalui `npm start` (`node dist/server.js`).
- **Validasi Environment Terpusat (`src/config/env.ts`):** Memvalidasi seluruh variabel sekaligus (`KonfigurasiError`), membekukan konfigurasi (`Object.freeze`), mewajibkan `DATABASE_URL` dan `CORS_ORIGIN` saat `NODE_ENV=production`, serta menyamarkan kredensial melalui `samarkanDatabaseUrl()`.
- **Pemisahan Health & Readiness (`src/routes/health.routes.ts`):**
  - `GET /health`: *Liveness probe* (selalu `200` bila proses berjalan, tanpa kueri database).
  - `GET /ready`: *Readiness probe* (`200` bila database SQLite terhubung, `503` bila gagal).
- **Graceful Shutdown (`server.ts`):** Menangani `SIGTERM` dan `SIGINT` dengan batas waktu `10_000 ms`, menutup request aktif, dan memutus koneksi Prisma sebelum keluar.
- **Preflight Check (`scripts/preflight.ts`):** Memeriksa versi Node.js, `.env`, validitas konfigurasi, serta ketersediaan `dist/server.js` sebelum deploy.
- **Docker (`Dockerfile`, `compose.yaml`, `.dockerignore`):** Multi-stage build berbasis `node:22-alpine` yang menyertakan toolchain `python3 make g++` untuk kompilasi native addon `better-sqlite3`, menjalankan `npm run build && npm prune --omit=dev`, menyiapkan direktori `/app/data` milik user `node`, dan berjalan sebagai non-root (`USER node`).

---

## 2. Daftar Variabel Environment (`.env.example`)

| Variabel | Tujuan | Wajib | Default / Contoh |
| :--- | :--- | :---: | :--- |
| `NODE_ENV` | Lingkungan aplikasi (`development`, `test`, `production`) | Tidak | `development` |
| `PORT` | Port HTTP server (`1`–`65535`) | Tidak | `3015` |
| `APP_VERSION` | Versi aplikasi pada `/health` dan log | Tidak | `1.5.0` |
| `LOG_LEVEL` | Tingkat log (`debug`, `info`, `warn`, `error`) | Tidak | `info` |
| `DATABASE_URL` | Koneksi database SQLite Prisma (wajib saat `production`) | Ya (prod) | `file:./prisma/dev.db` |
| `JWT_SECRET` | Secret HS256 minimal 32 byte | Ya | Diisi lokal |
| `JWT_EXPIRES_IN` | Masa berlaku JWT access token | Tidak | `15m` |
| `CORS_ORIGIN` | Daftar origin diizinkan dipisah koma | Ya (prod) | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limit (ms) | Tidak | `15000` |
| `RATE_LIMIT_MAX` | Batas request umum | Tidak | `100` |
| `RATE_LIMIT_WRITE_MAX` | Batas request endpoint `/auth` dan operasi tulis | Tidak | `20` |
| `BASE_URL` | Alamat dasar untuk `npm run client` | Tidak | `http://localhost:3015` |

---

## 3. Cara Menyiapkan, Menguji, Membangun, dan Menjalankan

```bash
npm ci
cp .env.example .env    # PowerShell: Copy-Item .env.example .env (isi JWT_SECRET lokal >= 32 byte)
npx prisma migrate deploy
npx prisma generate
npm run typecheck
npm test
npm run build
npm run preflight
npm start
```

---

## 4. Hasil Pemeriksaan dan Pengujian Aktual

- `npx prisma migrate dev --name init`: **Berhasil** (`20261217073520_init`).
- `npx prisma generate`: **Berhasil** (Prisma Client 7.10.1).
- `npm run typecheck`: **Lulus (exit code 0)**.
- `npm run build`: **Lulus (exit code 0)**, menghasilkan `dist/server.js`.
- `npm test`: **8 tests, 3 suites, 8 pass, 0 fail** (`duration_ms 4479.5844`).

### 4.1 Keluaran `npm run preflight`

- **Mode `development` (exit code `0`):**
```json
{
  "node": "24.15.0",
  "envLokal": true,
  "lingkungan": "development",
  "port": 3015,
  "versi": "1.5.0",
  "logLevel": "info",
  "corsOrigins": [
    "http://localhost:5173"
  ],
  "databaseUrl": "file:./prisma/dev.db",
  "buildSiap": true,
  "masalah": []
}
```

- **Mode `production` dengan build siap (exit code `0`):** `lingkungan: "production"`, `buildSiap: true`, `masalah: []`.
- **Uji `PORT=70000` (exit code `1`):** `"masalah": ["PORT harus bilangan bulat positif (1-65535), diterima \"70000\""]`.
- **Uji `NODE_ENV=production` saat `dist/` dihapus (exit code `1`):** `"buildSiap": false`, `"masalah": ["Hasil build dist/server.js tidak ditemukan saat NODE_ENV=production"]`.

### 4.2 Verifikasi Server Kompilasi (`node dist/server.js`) dan `SIGTERM`

```text
HEALTH:200 {"success":true,"data":{"status":"up","aplikasi":"Sistem Informasi Perpustakaan","versi":"1.5.0","uptimeDetik":2.64,"waktu":"2026-12-17T07:38:56.652Z"},"requestId":"8bb7d267-11d0-4eb9-895d-e60e8240e7e9"}
READY:200 {"success":true,"data":{"status":"siap","lingkungan":"development","database":"terhubung","uptimeDetik":2.89,"waktu":"2026-12-17T07:38:56.904Z"},"requestId":"433ab748-5c94-4cee-a0b0-4726a6081ec0"}
{"waktu":"2026-12-17T07:39:18.878Z","tingkat":"info","pesan":"server berjalan","aplikasi":"Sistem Informasi Perpustakaan","versi":"1.5.0","port":3015,"nodeEnv":"development","logLevel":"info"}
{"waktu":"2026-12-17T07:39:19.401Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM"}
{"waktu":"2026-12-17T07:39:19.403Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}
SHUTDOWN_EXIT:0
```

### 4.3 Status Docker

`Dockerfile`, `compose.yaml`, dan `.dockerignore` telah disiapkan dan diverifikasi secara statis. Pengujian `docker build` / `docker compose config` **belum dijalankan** karena Docker Desktop dan WSL2 belum terpasang pada komputer pengembang saat ini.

---

## 5. Penggunaan AI sebagai Coding Assistant

AI membantu menyusun `tsconfig.build.json`, `scripts/preflight.ts`, `src/health/kesiapan.ts`, penyesuaian `Dockerfile` untuk native addon `better-sqlite3`, serta skrip pengujian. Seluruh hasil kompilasi `dist/server.js`, `npm test`, `npm run preflight`, probe `/health` & `/ready`, dan penanganan `SIGTERM` telah dijalankan dan diverifikasi secara langsung.
