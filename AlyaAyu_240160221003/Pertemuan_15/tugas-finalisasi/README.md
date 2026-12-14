# Sistem Informasi Perpustakaan — Tugas Finalisasi & Deployment (Pertemuan 15)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Kelas:** SI-VA
- **Mata Kuliah:** Praktikum Backend Web Framework

---

## 1. Tujuan Pengerjaan

Memfinalisasi mini project **Sistem Informasi Perpustakaan** (kelanjutan langsung dari `Pertemuan_14/tugas-dokumentasi-api/`) agar siap dijalankan pada lingkungan production:

1. Build TypeScript terpisah ke `dist/` (`tsconfig.build.json`) menghasilkan `dist/server.js` dan berjalan langsung lewat `npm start`.
2. Pembacaan dan validasi seluruh variabel environment (`KonfigurasiError` melaporkan seluruh masalah sekaligus) serta penyamaran kredensial pada `DATABASE_URL`.
3. Pemisahan endpoint **liveness** (`GET /health`) dan **readiness** (`GET /ready`, mengembalikan `200` atau `503` sesuai kesiapan konfigurasi dan koneksi SQLite Prisma).
4. Penanganan **graceful shutdown** (`SIGTERM` dan `SIGINT`) dengan batas waktu `10.000 ms` serta penutupan koneksi database (`prisma.$disconnect()`).
5. Penyediaan `.env.example`, `.gitignore`, `.dockerignore`, multi-stage `Dockerfile`, `compose.yaml`, dan skrip `scripts/preflight.ts`.

---

## 2. Daftar Variabel Environment

| Variabel | Wajib di Production | Nilai Bawaan (`development`/`test`) | Aturan Validasi |
|---|---|---|---|
| `NODE_ENV` | Tidak (disarankan `production`) | `development` | Harus `development`, `test`, atau `production` |
| `PORT` | Tidak | `3015` | Bilangan bulat `1..65535` |
| `APP_NAME` | Tidak | `"Sistem Informasi Perpustakaan"` | String tidak kosong |
| `APP_VERSION` | Tidak | `"1.0.0"` | String tidak kosong |
| `DATABASE_URL` | **Ya** | `"file:./prisma/dev.db"` | Wajib diisi dan tidak kosong saat `NODE_ENV=production` |
| `LOG_LEVEL` | Tidak | `info` | Harus `debug`, `info`, `warn`, atau `error` |
| `JWT_SECRET` | **Ya** | *(tidak ada bawaan)* | Wajib diisi minimal `32` byte |
| `JWT_EXPIRES_IN` | Tidak | `"15m"` | String tidak kosong |
| `CORS_ORIGIN` | Tidak | `"http://localhost:5173,http://localhost:3000"` | Daftar origin dipisah koma, minimal 1 entry |
| `RATE_LIMIT_WINDOW_MS` | Tidak | `15000` | Bilangan bulat `1..86400000` |
| `RATE_LIMIT_MAX` | Tidak | `20` | Bilangan bulat `1..1000000` |
| `AUTH_RATE_LIMIT_MAX` | Tidak | `10` | Bilangan bulat `1..1000000` |

Salin `.env.example` menjadi `.env` dan isi `JWT_SECRET` acak minimal 32 byte sebelum menjalankan server. Jangan pernah mengunggah `.env`, file `*.db`, `dist/`, `prisma/generated/`, maupun `node_modules/` ke Git.

---

## 3. Cara Instalasi, Build, dan Menjalankan Project

### A. Instalasi Dependency (Windows Node.js v24 tanpa C++ Build Tools)

```powershell
npm ci --ignore-scripts
Push-Location node_modules\@prisma\adapter-better-sqlite3\node_modules\better-sqlite3
..\..\..\..\.bin\prebuild-install.cmd --tag-prefix=v
Pop-Location
npx --no-install prisma generate
npx --no-install prisma migrate deploy
```

### B. Pemeriksaan Tipe, Pengujian, dan Build Production

```powershell
npm run typecheck
npm test
npm run build
```

`npm run build` mengompilasi `app.ts`, `server.ts`, `client.ts`, `client-api.ts`, `src/**/*.ts`, dan `prisma/generated/**/*.ts` menggunakan `tsconfig.build.json` (`rewriteRelativeImportExtensions: true`, `outDir: "dist"`, `rootDir: "."`) sehingga menghasilkan `dist/server.js`.

### C. Menjalankan Preflight dan Server Production

```powershell
npm run preflight
npm start
```

Untuk simulasi mode production penuh pada PowerShell:

```powershell
$env:NODE_ENV = "production"
$env:PORT = "3015"
$env:DATABASE_URL = "file:./prisma/dev.db"
$env:JWT_SECRET = "isi-dengan-secret-acak-minimal-32-byte"
npm run preflight
npm start
```

Mode pengembangan tetap tersedia via `npm run start:dev` atau `npm run dev`. Dokumentasi kontrak tetap dapat diakses pada `GET /openapi.json` dan `GET /docs`, serta client berbasis kontrak dapat dijalankan dengan `npm run client` saat server aktif.

---

## 4. Hasil Pengujian Aktual (Terverifikasi)

### A. Typecheck, Build, dan Full Test Suite
- **`npm run typecheck` (`tsc --noEmit`):** PASS (exit code `0`).
- **`npm run build` (`tsc -p tsconfig.build.json`):** PASS (exit code `0`), menghasilkan `dist/server.js`.
- **`npm test`:** PASS — **46/46 test** pada **15 suite** (`0 fail`, `0 skipped`, durasi `21244.2291 ms`), mencakup:
  - Unit P13 (`validasi.test.ts`, `security-errors.test.ts`): 14 test
  - Unit P14 (`dokumen.test.ts`): 5 test
  - Unit P15 (`konfigurasi.test.ts`, `kesiapan.test.ts`): 7 test
  - Integrasi P13 (`http-contract.test.ts`, `db-endpoints.test.ts`): 13 test
  - Integrasi P14 (`openapi-client.test.ts`): 3 test
  - Integrasi P15 (`deploy.test.ts`): 4 test

### B. Output `npm run preflight`

1. **Saat `JWT_SECRET` kosong (exit code `1`):**
   ```json
   {
     "siap": false,
     "nodeVersi": "24.21.0",
     "lingkungan": "(tidak valid)",
     "buildSiap": true,
     "masalah": [
       "JWT_SECRET wajib diisi minimal 32 byte"
     ]
   }
   ```
2. **Saat `NODE_ENV=production` tanpa `DATABASE_URL` (exit code `1`):**
   ```json
   {
     "siap": false,
     "nodeVersi": "24.21.0",
     "lingkungan": "(tidak valid)",
     "buildSiap": true,
     "masalah": [
       "DATABASE_URL wajib diisi ketika NODE_ENV=production"
     ]
   }
   ```
3. **Saat `PORT=70000` (exit code `1`):**
   ```json
   {
     "siap": false,
     "nodeVersi": "24.21.0",
     "lingkungan": "(tidak valid)",
     "buildSiap": true,
     "masalah": [
       "PORT harus berupa bilangan bulat antara 1 sampai 65535"
     ]
   }
   ```
4. **Saat `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, dan `dist/server.js` lengkap (exit code `0`):**
   ```json
   {
     "siap": true,
     "nodeVersi": "24.21.0",
     "lingkungan": "production",
     "port": 3015,
     "versiAplikasi": "1.0.0",
     "database": "file:./prisma/dev.db",
     "buildSiap": true,
     "masalah": []
   }
   ```

### C. Verifikasi Runtime Production (`node dist/server.js`), Client, dan `SIGTERM`

- `npm start` (`NODE_ENV=production`) berjalan tanpa `--experimental-strip-types`:
  - `GET /health` -> HTTP `200`: `{"success":true,"data":{"status":"up","versi":"1.0.0","lingkungan":"production","uptimeDetik":0},"requestId":"593835bb-f733-4d6f-b543-387cb7d91be4"}`
  - `GET /ready` -> HTTP `200`: `{"success":true,"data":{"status":"siap","uptimeDetik":0,"versi":"1.0.0","lingkungan":"production","pemeriksaan":{"konfigurasi":true,"database":true}},"requestId":"657afc03-1e20-4cc0-8e1c-ab1f0513b7ce"}`
  - `npm run client` terhadap `node dist/server.js` -> exit code `0`, `14` path OpenAPI 3.1 tervalidasi.
- Penanganan sinyal `SIGTERM` pada `dist/server.js`:
  ```json
  {"waktu":"2026-12-11T14:40:51.398Z","tingkat":"info","pesan":"server berjalan","port":3015,"lingkungan":"production","versi":"1.0.0","tingkatLog":"info","database":"file:./prisma/dev.db"}
  {"waktu":"2026-12-11T14:40:52.304Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM","batasMs":10000}
  {"waktu":"2026-12-11T14:40:52.308Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}
  ```

---

## 5. Docker, Compose, dan Catatan Keterbatasan Mesin Uji

Berkas `Dockerfile`, `.dockerignore`, dan `compose.yaml` telah disusun dan diaudit secara statis mengikuti praktik aman:
- **Multi-stage build (`node:22-alpine`):** memisahkan tahap `build` (`npm ci`, `npx --no-install prisma generate`, `npm run build`, menghapus `prisma/generated` mentah sebelum `npm prune --omit=dev`) dari tahap `runtime`.
- **Inisialisasi skema SQLite idempoten & sinyal PID 1:** perintah container menjalankan `node dist/scripts/init-db.js && exec node dist/server.js` agar tabel SQLite (`Buku`, `Anggota`, `pengguna`) otomatis dibuat bila volume `/app/data` masih kosong tanpa menghapus data yang tersimpan saat restart, sementara `exec` memastikan proses Node menjadi PID 1 yang menerima `SIGTERM`.
- **Non-root user & izin folder:** runtime berjalan sebagai `USER node`, menyalin `prisma/`, `prisma.config.ts`, `dist/`, `node_modules/` production, dan menyiapkan `/app/data` untuk volume persisten.
- **Healthcheck container:** menembak `GET /health` agar container tidak di-restart paksa hanya karena readiness sementara `503`.
- **Catatan kejujuran pengujian:** Perintah `docker build`, `docker run`, `docker compose config`, dan `docker compose up` berstatus **NOT RUN** karena pada audit sistem Windows ini biner `docker` tidak ditemukan di `PATH` maupun `C:\Program Files\Docker\Docker\`, tidak ada proses Docker Desktop yang berjalan, dan `wsl --list --quiet` melaporkan WSL belum terpasang. Untuk mengujinya di mesin Anda, pasang WSL 2 dan Docker Desktop terlebih dahulu, nyalakan Docker Desktop hingga Engine aktif, lalu jalankan:
  ```powershell
  docker build -t alya-p15-backend:test .
  docker compose config
  docker compose up --build -d
  ```

---

## 6. Transparansi Penggunaan AI sebagai Coding Assistant

AI digunakan untuk membantu merancang pemuatan konfigurasi malas (`ambilKonfigurasi`, `bacaKonfigurasi`), endpoint `/health` dan `/ready`, skrip `scripts/preflight.ts`, konfigurasi `tsconfig.build.json` untuk kompilasi Prisma 7 `.ts` ke `dist/`, penyesuaian `Dockerfile`/`compose.yaml`, serta test unit/integrasi Pertemuan 15. Seluruh hasil kompilasi, 46 kasus uji, skrip preflight, server `dist/server.js`, dan sinyal `SIGTERM` telah diverifikasi secara langsung pada lingkungan lokal.
