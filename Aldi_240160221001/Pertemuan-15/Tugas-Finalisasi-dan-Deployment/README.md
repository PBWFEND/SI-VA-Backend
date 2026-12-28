# FINALISASI & DEPLOYMENT — PERTEMUAN 15
## SISTEM INFORMASI AKADEMIK / MANAJEMEN DATA MAHASISWA

---

## 1. Identitas
- **Nama Mahasiswa:** Aldi Restu
- **NIM:** 240160221001
- **Kelas:** SI-VA
- **Kelompok:** 7
- **Anggota Kelompok:**
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3. Khoirunnisa sholeha ( 240160221018 )
- **Studi Kasus:** Sistem Informasi Akademik / Manajemen Data Mahasiswa

---

## 2. Persyaratan Sistem
- **Node.js:** `>= 22.12.0` (diuji pada `v24.15.0`)
- **npm:** `11.x`
- **Database:** SQLite (`better-sqlite3` + Prisma 7.10.1) — lihat bagian Keterbatasan untuk produksi multi-instance.
- **Docker:** Opsional untuk containerisasi (`Dockerfile` multi-stage + `compose.yaml` tersedia; belum diuji runtime pada komputer ini karena Docker CLI tidak terpasang).

---

## 3. Variabel Environment

| Variabel | Wajib | Default (`development`) | Keterangan |
|---|---|---|---|
| `NODE_ENV` | Tidak | `development` | Pilihan: `development`, `test`, `production` |
| `PORT` | Tidak | `3015` | Integer TCP `1–65535` |
| `APP_NAME` | Tidak | `Sistem Informasi Akademik - Mahasiswa API` | Nama layanan |
| `APP_VERSION` | Tidak | `1.0.0` | Versi layanan |
| `LOG_LEVEL` | Tidak | `info` | Pilihan: `debug`, `info`, `warn`, `error` |
| `DATABASE_URL` | **Wajib di `production`** | `file:./prisma/dev.db` | Connection string database (disamarkan pada output preflight) |
| `CORS_ORIGIN` | Tidak | localhost + akademik.unsap.ac.id (dev), `[]` (prod) | Daftar URL `http/https` dipisah koma (wildcard `*` ditolak) |
| `JWT_SECRET` | **Wajib ≥ 32 karakter di `production`** | dev-only secret | Kunci signing JWT |
| `JWT_EXPIRES_IN` | Tidak | `15m` | Masa berlaku access token |
| `BATAS_TUTUP_MS` | Tidak | `10000` | Batas waktu graceful shutdown (ms) |

---

## 4. Instalasi, Build, Test, & Menjalankan

```powershell
# 1. Install dependency & generate Prisma Client
npm ci
copy .env.example .env
npx prisma generate
npx prisma migrate deploy

# 2. Typecheck, test, build, dan preflight
npm run typecheck
npm test
npm run build
npm run preflight

# 3. Development (watch mode)
npm run start:dev

# 4. Production (menjalankan hasil build dist/server.js tanpa --experimental-strip-types)
$env:NODE_ENV = "production"
$env:DATABASE_URL = "file:./prisma/prod.db"
$env:JWT_SECRET = "ganti_dengan_secret_kuat_minimal_32_karakter"
npm run preflight
npm start

# 5. Demo client berbasis kontrak OpenAPI 3.1.0 (terminal terpisah)
npm run client
```

---

## 5. Endpoint Utama & Dokumentasi
- **Liveness:** `GET /health` → `200` (`{ success, status: "hidup", uptimeDetik, requestId }`, tidak bergantung pada DB).
- **Readiness:** `GET /ready` → `200` (`siap`) / `503` (`belum`), benar-benar menjalankan ping SQLite `SELECT 1` via Prisma.
- **OpenAPI JSON:** `GET /openapi.json` (`OpenAPI 3.1.0`, `8` path template).
- **Docs HTML:** `GET /docs` (penampil HTML sederhana, bukan Swagger UI resmi).
- **Auth:** `POST /auth/register`, `POST /auth/login`, `GET /auth/me`.
- **Mahasiswa (JWT + RBAC):** `GET/POST /api/mahasiswa`, `GET/PUT/DELETE /api/mahasiswa/{id}` *(alias `/mahasiswa`)*.

---

## 6. Docker & Compose
```powershell
docker build -t mahasiswa-api-p15 .
docker compose config
docker compose up --build
```
- `Dockerfile` multi-stage memakai `node:24-bookworm-slim` agar native addon `better-sqlite3` dan Prisma 7 kompatibel dengan glibc.
- Tahap build menjalankan `npm ci`, `npx prisma generate`, `npm run build`, lalu `npm prune --omit=dev`.
- Tahap runtime berjalan sebagai non-root `USER node`, memiliki `HEALTHCHECK` ke `/health`, dan menjalankan `CMD ["node", "dist/server.js"]`.

---

## 7. Bukti Pengujian Aktual

| Pemeriksaan | Hasil Aktual | Exit Code |
|---|---|---:|
| `npm run typecheck` | 0 error | `0` |
| `npm run build` | `dist/server.js` tersedia | `0` |
| `npm test` Run 1 | `11 tests, 3 suites, 11 pass, 0 fail` (`6212.98 ms`) | `0` |
| `npm test` Run 2 | `11 tests, 3 suites, 11 pass, 0 fail` (`4282.65 ms`) | `0` |
| `npm run preflight` (dev valid) | `masalah: []`, `buildSiap: true` | `0` |
| `npm run preflight` (prod valid) | `masalah: []`, `buildSiap: true` | `0` |
| `npm run preflight` (prod tanpa `DATABASE_URL`) | Error `DATABASE_URL wajib diisi` | `1` |
| `npm run preflight` (`PORT=70000`) | Error `PORT harus bilangan bulat 1 sampai 65535` | `1` |
| `npm run preflight` (prod tanpa `dist/server.js`) | Error `dist/server.js belum ada` | `1` |
| `node dist/server.js` + `npm run client` | 8/8 langkah lulus (OpenAPI 3.1.0, `/health`, `/ready`, Auth, CRUD, 404 error schema) | `0` |
| `prisma/dev.db` P12 SHA-256 | Identik sebelum & sesudah (`05F0DA5C6C0F10DAC06683A5B158D95E9822871D38A59D9E7320E27BB0444A02`) | `True` |

---

## 8. Keterbatasan & Penggunaan AI
- **Docker runtime:** belum diuji karena **Docker CLI tidak tersedia** di lingkungan ini.
- **`npm ci` di Windows lokal:** gagal pada `node-gyp rebuild` `better-sqlite3` karena Visual Studio C++ Build Tools tidak terpasang; untuk verifikasi lokal `node_modules` disalin dari proyek P12 yang sudah memiliki binary kompatibel. Pada Linux Docker (`node:24-bookworm-slim`), `npm ci` menggunakan prebuilt glibc.
- **SQLite production:** cocok untuk demo satu instance; untuk produksi multi-instance direkomendasikan migrasi ke PostgreSQL terkelola.
- **Graceful shutdown Windows:** `child.kill('SIGTERM')` di Windows menjalankan terminasi paksa OS (`TerminateProcess`); perilaku handler `SIGTERM` telah dibuktikan pada proyek latihan P15 menggunakan `process.emit('SIGTERM', 'SIGTERM')` dengan hasil `BATAS_TUTUP_MS=10000` (`exit=0`, request selesai `200`) vs `BATAS_TUTUP_MS=1` (`exit=1`, timeout).
- **Penggunaan AI:** AI membantu menyusun konfigurasi build, `env.ts`, `kesiapan.ts`, `preflight.ts`, `Dockerfile`, `compose.yaml`, test, dan menemukan ketidaksesuaian kontrak `/health` saat `npm run client` dijalankan pertama kali (yang langsung diperbaiki di salinan P15 `dokumentasi/openapi.mahasiswa.json`).
