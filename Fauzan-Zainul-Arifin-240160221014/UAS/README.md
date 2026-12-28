# Sistem Informasi Akademik — Manajemen Data Mahasiswa (Final Project Backend UAS)

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Fauzan Zainul Arifin |
| NIM | 240160221014 |
| Kelas | SI-VA |
| Lokasi folder | `Fauzan-Zainul-Arifin-240160221014/UAS/` pada branch `240160221014` |

> **Catatan Administratif Lokasi Folder:** Template resmi pengumpulan UAS (`TEMPLATE-PENGUMPULAN-UAS.md`) meminta folder `UAS/` berada langsung di root repository. Atas keputusan mahasiswa, proyek ini ditempatkan di `Fauzan-Zainul-Arifin-240160221014/UAS/` agar tetap menyatu dengan seluruh pekerjaan Pertemuan 1–15 tanpa duplikasi folder.

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan data mahasiswa membutuhkan RESTful API yang aman, memiliki kontrol akses berbasis peran, validasi input ketat, penanganan error konsisten, pencatatan log yang dapat ditelusuri, serta persistensi database.
- **Pengguna atau pihak yang dilayani:** `ADMIN`, `DOSEN`, `STAF`, dan `MAHASISWA`.
- **Tujuan aplikasi:** Menyediakan backend API untuk registrasi/autentikasi JWT, otorisasi RBAC, serta operasi CRUD data mahasiswa dengan kontrak OpenAPI 3.1.0, pengujian otomatis, dan kesiapan build produksi.
- **Batasan project:** Belum mencakup refresh token, manajemen mata kuliah/KRS/nilai, deployment cloud publik, maupun pengujian runtime Docker pada perangkat Windows tanpa Docker Desktop.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Perancangan REST API, runtime Node.js, routing Express.js, dan integrasi awal Prisma ORM dengan SQLite.
- **Pertemuan 8 — Mini project (UTS):** Mini project REST API Manajemen Data Mahasiswa sebagai fondasi domain proyek ini.
- **Pertemuan 9–15 — Pengembangan:** Penambahan autentikasi `scrypt` (P9), JWT & RBAC 4 role (P10), keamanan API (`helmet`, `cors`, `express-rate-limit`, sanitasi/validasi) (P11), ketahanan operasional (`AppError`, centralized error handler, structured JSON logger + redaksi, `X-Request-Id`, validasi env, graceful shutdown) (P12), automated test suite & Newman (P13), dokumentasi OpenAPI 3.1.0 & client berbasis kontrak (P14), serta build produksi `dist/server.js`, `/health`, `/ready`, preflight, dan artefak Docker opsional (P15).

## Fitur dan Teknologi

- **Fitur utama:** Registrasi & login JWT, profil `/auth/me`, RBAC 4 role, CRUD `/api/mahasiswa` *(alias `/mahasiswa`)* dengan pencarian terparameter, error handler terpusat, logging JSON dengan redaksi, `X-Request-Id`, liveness `/health`, readiness `/ready` (ping DB), dokumentasi `/openapi.json` & `/docs`, serta graceful shutdown `SIGINT`/`SIGTERM`.
- **Teknologi:** Node.js `v24.15.0`, Express.js `^5.2.1`, TypeScript `^5.9.3`, Prisma ORM `^7.10.1`, `@prisma/adapter-better-sqlite3` `^7.10.1`, `better-sqlite3` `^13.0.0` (SQLite), `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`, `dotenv`.
- **Prasyarat:** Node.js `>= 22.12.0` dan npm. *(Catatan Windows: instalasi `better-sqlite3` dari source melalui `npm ci` membutuhkan Visual Studio C++ Build Tools bila prebuilt binary tidak tersedia.)*

## Menyiapkan dan Menjalankan Project

1. Masuk ke folder `Fauzan-Zainul-Arifin-240160221014/UAS/`.
2. Pasang dependency (pada lingkungan Linux/Windows dengan Build Tools):
   ```bash
   npm ci
   ```
3. Salin `.env.example` menjadi `.env` lalu isi nilai lokal yang diperlukan. Jangan commit `.env`.
   - PowerShell: `Copy-Item .env.example .env`
   - Bash: `cp .env.example .env`
4. Generate Prisma Client dan terapkan migration:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```
5. Jalankan pemeriksaan tipe, pengujian, preflight, dan build:
   ```bash
   npm run typecheck
   npm test
   npm run build
   npm run preflight
   ```
6. Jalankan aplikasi dari hasil build (`dist/server.js`):
   ```bash
   npm start
   ```
   *(Mode development: `npm run start:dev`.)*

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `NODE_ENV` | Mode aplikasi (`development`, `test`, `production`) | Tidak |
| `PORT` | Port TCP server (`1–65535`, default `3015`) | Tidak |
| `APP_NAME` | Nama layanan | Tidak |
| `APP_VERSION` | Versi layanan (`1.0.0`) | Tidak |
| `LOG_LEVEL` | Tingkat log JSON (`debug`, `info`, `warn`, `error`) | Tidak |
| `DATABASE_URL` | Lokasi database SQLite (contoh nonrahasia: `file:./prisma/dev.db`) | Ya di `production` |
| `CORS_ORIGIN` | Daftar origin `http/https` dipisah koma (wildcard `*` ditolak) | Tidak |
| `JWT_SECRET` | Kunci penandatanganan JWT (wajib ≥ 32 karakter di `production`) | Ya di `production` |
| `JWT_EXPIRES_IN` | Masa berlaku access token (`15m`) | Tidak |
| `BATAS_TUTUP_MS` | Batas waktu graceful shutdown dalam milidetik (`10000`) | Tidak |

Nilai rahasia hanya disimpan pada `.env` lokal atau secret manager deployment. `.env.example` hanya berisi placeholder nonrahasia.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| `GET` | `/health` | Publik | Liveness probe (tanpa DB) | `200` |
| `GET` | `/ready` | Publik | Readiness probe (ping SQLite `SELECT 1`) | `200`, `503` |
| `GET` | `/openapi.json` | Publik | Dokumen OpenAPI 3.1.0 | `200` |
| `GET` | `/docs` | Publik | Penampil HTML sederhana (bukan Swagger UI resmi) | `200` |
| `POST` | `/auth/register` | Publik (`authLimiter`) | Registrasi pengguna baru | `201`, `400`, `409`, `413`, `429` |
| `POST` | `/auth/login` | Publik (`authLimiter`) | Login dan penerbitan JWT | `200`, `400`, `401`, `413`, `429` |
| `GET` | `/auth/me` | JWT (semua role) | Profil pengguna dari token aktif | `200`, `401` |
| `GET` | `/api/mahasiswa` *(alias `/mahasiswa`)* | JWT (semua role) | Daftar mahasiswa & filter `search` | `200`, `400`, `401` |
| `POST` | `/api/mahasiswa` *(alias `/mahasiswa`)* | `ADMIN`, `DOSEN`, `STAF` | Tambah data mahasiswa | `201`, `400`, `401`, `403`, `409` |
| `GET` | `/api/mahasiswa/:id` *(alias `/mahasiswa/:id`)* | JWT (semua role) | Detail satu mahasiswa | `200`, `400`, `401`, `404` |
| `PUT` | `/api/mahasiswa/:id` *(alias `/mahasiswa/:id`)* | `ADMIN`, `DOSEN`, `STAF` | Perbarui data mahasiswa | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE` | `/api/mahasiswa/:id` *(alias `/mahasiswa/:id`)* | `ADMIN` | Hapus data mahasiswa | `200`, `400`, `401`, `403`, `404` |

Dokumentasi API: [`docs/openapi.mahasiswa.json`](./docs/openapi.mahasiswa.json).

## Struktur dan Arsitektur

```mermaid
flowchart LR
    Client["Client"] --> RequestLog["Helmet, Request ID<br/>& Access Log"]
    RequestLog --> Router["Express Router"]
    Router --> Middleware["JWT / RBAC /<br/>Validation Middleware"]
    Middleware --> Controller["Controller"]
    Controller --> Service["Service"]
    Service --> Prisma["Prisma ORM 7"]
    Prisma --> Database[("SQLite")]
    Controller --> Success["Success response"]
    Middleware -. error .-> ErrorHandler["Central error handler"]
    Controller -. error .-> ErrorHandler
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error JSON + requestId"]
```

## Pengujian

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm run typecheck` | Lulus (`0` error, exit code `0`) |
| `npm run build` | Lulus (`dist/server.js` tersedia, exit code `0`) |
| `npm test` (Run 1) | `21 tests, 7 suites, 21 pass, 0 fail` (`7240.37 ms`, exit code `0`) |
| `npm test` (Run 2) | `21 tests, 7 suites, 21 pass, 0 fail` (`4950.74 ms`, exit code `0`) |
| Persistensi setelah restart `dist/server.js` | Lulus — data tetap ada setelah server dihentikan dan dinyalakan ulang |
| `npm run preflight` (dev & prod valid) | Lulus (`masalah: []`, `buildSiap: true`, exit code `0`) |
| `npm run preflight` (prod tanpa `DATABASE_URL`) | Gagal terkendali (exit code `1`, melaporkan `DATABASE_URL wajib diisi`) |
| `npm run client` terhadap `node dist/server.js` | `8/8` langkah lulus (OpenAPI 3.1.0, `/health`, `/ready`, Auth, CRUD, 404 error schema; exit code `0`) |

## Keamanan dan Keandalan

- **Validasi:** tipe data, panjang string, format NIM/email, rentang angkatan (`2000–2100`), ID integer positif, JSON rusak (`400`), dan batas ukuran payload `10kb` (`413`).
- **Authentication & Authorization:** password di-hash dengan `scrypt` + salt acak dan diverifikasi dengan `timingSafeEqual`; JWT diverifikasi middleware `authenticateToken`; RBAC 4 role (`ADMIN`, `DOSEN`, `STAF`, `MAHASISWA`) diterapkan oleh `authorizeRoles`.
- **Error handling & logging:** seluruh error melewati `error-handler.ts` dengan pemetaan Prisma `P2002` → `409 CONFLICT` dan `P2025` → `404 NOT_FOUND`; logger JSON mereduksi `password`, `token`, `authorization`, `secret`, dan `cookie` menjadi `[REDACTED]`; `X-Request-Id` dicocokkan antara header dan body error.
- **Health check:** `GET /health` (liveness tanpa DB) dan `GET /ready` (readiness dengan ping SQLite `SELECT 1`).
- **Rahasia:** tidak ada secret produksi hardcoded; `production` menolak start tanpa `DATABASE_URL` dan `JWT_SECRET` minimal 32 karakter.

## Deployment (Opsional)

Deployment online tidak dilakukan karena bersifat opsional. File `Dockerfile` (multi-stage, `node:24-bookworm-slim`, `USER node`, `HEALTHCHECK`) dan `compose.yaml` disertakan sebagai artefak opsional, namun **belum diuji runtime** pada perangkat ini karena Docker CLI tidak terpasang (dan ruang disk `C:` sangat terbatas).

## Keputusan Teknis dan Retrospektif

- **Keputusan:** SQLite + Prisma ORM 7 dengan arsitektur berlapis (`routes` → `middleware` → `controller` → `service` → `Prisma`) dan error handler terpusat.
- **Alasan:** mudah dijalankan lokal tanpa server database terpisah, namun tetap mendukung migration, parameterized query, dan isolasi database sementara pada pengujian otomatis.
- **Konsekuensi atau batasan:** SQLite tidak cocok untuk deployment multi-instance/konkurensi tulis tinggi; `npm ci` lokal pada Windows membutuhkan Visual Studio C++ Build Tools untuk `better-sqlite3`; Docker runtime belum diuji di laptop ini.
- **Perbaikan berikutnya:** migrasi ke PostgreSQL terkelola untuk skala produksi, menambah mekanisme refresh token, dan menjalankan pengujian `docker build`/`docker run` pada lingkungan Linux/CI.

## Penggunaan AI

AI digunakan sebagai *coding assistant* selama tahap audit read-only, penggabungan fondasi P12–P15 ke folder `UAS/`, penyusunan test suite termasuk uji persistensi restart `dist/server.js`, dan penyusunan draf README sesuai template resmi. Seluruh klaim hasil pengujian telah diverifikasi melalui eksekusi perintah nyata (`typecheck`, `build`, `test` 2x, `preflight`, dan `client`).
