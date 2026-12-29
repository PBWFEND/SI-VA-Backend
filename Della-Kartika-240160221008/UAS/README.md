# Sistem Informasi Absensi Mahasiswa — Final Project Backend

## Identitas

| Informasi | Isi |
| :-- | :-- |
| **Nama** | Della Kartika |
| **NIM** | 240160221008 |
| **Kelas** | SI-VA |
| **Lokasi folder** | `UAS/` pada branch `240160221008` |

## Ringkasan Project

- **Masalah yang ditangani:** Pencatatan dan pengelolaan kehadiran mahasiswa (`Hadir`, `Izin`, `Sakit`, `Alpa`) memerlukan REST API yang aman, tervalidasi, mudah ditelusuri saat terjadi error, dan membatasi akses berdasarkan peran pengguna agar mahasiswa tidak dapat membaca atau memanipulasi data kehadiran mahasiswa lain.
- **Pengguna atau pihak yang dilayani:** Mahasiswa (`MAHASISWA`), dosen/staf (`DOSEN`, `STAF`), administrator (`ADMIN`), serta aplikasi client yang terintegrasi dengan kontrak OpenAPI 3.1.0.
- **Tujuan aplikasi:** Menyediakan layanan REST API backend lengkap untuk autentikasi berbasis JWT, otorisasi RBAC dengan anti-spoofing/BOLA, CRUD data `absensi` relasional terhadap `anggota`, dokumentasi OpenAPI 3.1.0, observability (`X-Request-Id` & structured JSON logging), pengujian unit dan integrasi terisolasi, serta kesiapan deployment.
- **Batasan project:**
  - Pengelolaan master `anggota` (create/update/delete) belum diekspos sebagai endpoint HTTP dan disiapkan melalui `prisma/initDb.ts`.
  - Uji coba `Dockerfile` dan `compose.yaml` belum dijalankan di mesin lokal karena CLI `docker` tidak terpasang.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Membangun fondasi Node.js, Express.js, routing, validasi, dan pemodelan relasional `Anggota`–`Absensi` menggunakan SQLite dan Prisma ORM.
- **Pertemuan 8 — Mini project:** Membangun mini project awal **Sistem Informasi Absensi Mahasiswa** berbasis Express + TypeScript + Prisma SQLite; final project UAS ini melanjutkan dan menyempurnakan mini project tersebut.
- **Pertemuan 9–15 — Pengembangan:**
  - **P9–P11 (Integrasi Opsi A ke UAS):** Hashing kata sandi asinkron `scrypt` + pencegahan eskalasi peran saat registrasi publik (P9), JWT access token, RBAC (`ADMIN`, `DOSEN`, `STAF`, `MAHASISWA`), proteksi kepemilikan/anti-spoofing, `helmet`, dan `express-rate-limit` (P10–P11).
  - **P12:** `AppError`, centralized error handler, Prisma error mapper (`P2002`, `P2025`, `P2003`), structured JSON logger, sensitive data redaction (`[REDACTED]`), middleware `requestLogger` (UUID v4 `X-Request-Id` & `durationMs`), validasi environment fail-fast, dan graceful shutdown.
  - **P13:** Unit test dan integration test terisolasi (`node:test`, `node:assert/strict`, `test.db`).
  - **P14:** Kontrak OpenAPI 3.1.0 (`GET /openapi.json`), halaman HTML (`GET /docs`), dan client tervalidasi (`client.ts`).
  - **P15:** Build produksi (`tsconfig.build.json` -> `dist/server.js`), pemisahan liveness `/health` dan readiness `/ready`, `scripts/preflight.ts`, serta manifes `Dockerfile` dan `compose.yaml`.
  - **P16 / UAS:** Integrasi penuh Auth/JWT/RBAC ke basis P15, penghapusan fallback secret hardcoded, dan verifikasi akhir dengan `scripts/daftar-periksa.ts`.

## Fitur dan Teknologi

- **Fitur utama:**
  - Registrasi publik (`POST /api/auth/register` — otomatis role `MAHASISWA`), login JWT (`POST /api/auth/login`), dan profil pengguna (`GET /api/auth/me`).
  - CRUD `absensi` terproteksi JWT & RBAC (`GET/POST/PATCH/DELETE /api/absensi`, alias `/absensi`) dengan filter `status` dan `search` case-insensitive.
  - Anti-spoofing & BOLA/IDOR enforcement: `MAHASISWA` hanya dapat melihat dan mencatat absensi sesuai `req.user.nim`; `PATCH` khusus `ADMIN|DOSEN|STAF`; `DELETE` khusus `ADMIN`.
  - Security headers (`helmet`), rate limiting auth (`express-rate-limit`), CORS terkonfigurasi, JSON body limit `100kb`, error handling terpusat (`AppError` & `mapPrismaError`), structured logging dengan redaction, serta liveness `/health` dan readiness `/ready`.
  - Dokumentasi OpenAPI 3.1.0 (`GET /openapi.json`, `GET /docs`), `client.ts`, `scripts/preflight.ts`, dan `scripts/daftar-periksa.ts`.
- **Teknologi:**
  - Node.js `v24.15.0` (syarat minimum `>=22.12.0`)
  - Express.js `^5.3.0`
  - TypeScript `^7.0.2`
  - Prisma ORM `^7.10.1` + `@prisma/adapter-libsql` (SQLite)
  - `jsonwebtoken` `^9.0.2`, `helmet` `^8.0.0`, `express-rate-limit` `^7.5.0`, `dotenv` `^18.0.9`
  - `node:test` dan `node:assert/strict`
- **Prasyarat:** Node.js `>=22.12.0` dan npm. Karena memakai SQLite via LibSQL adapter, aplikasi tidak memerlukan server database eksternal.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js `>=22.12.0` dan npm tersedia.
2. Pasang dependency:

   ```bash
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi nilai lokal yang diperlukan (`JWT_SECRET` minimal 32 karakter saat `production`). Jangan commit `.env`.

   ```powershell
   Copy-Item .env.example .env
   ```

4. Generate Prisma Client dan siapkan database lokal + akun seed uji:

   ```bash
   npm run prisma:generate
   npm run db:init
   ```

   Akun uji awal hasil `npm run db:init` (khusus pembelajaran lokal):
   - **ADMIN:** `admin@si-va.local` / `AdminAbsensi123!`
   - **MAHASISWA (`nim: 240160221008`):** `della@si-va.local` / `Mahasiswa123!`

5. Jalankan pemeriksaan tipe, seluruh test suite, build produksi, dan preflight:

   ```bash
   npm run typecheck
   npm test
   npm run build
   npm run preflight
   ```

6. Jalankan aplikasi dari hasil build:

   ```bash
   npm start
   ```

7. (Saat server berjalan di `http://localhost:3015`) Jalankan daftar periksa final atau client kontrak OpenAPI:

   ```bash
   npm run check
   npm run client
   ```

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
| :-- | :-- | :-: |
| `NODE_ENV` | Mode runtime (`development`, `production`, atau `test`; default `development`). | Tidak |
| `PORT` | Port HTTP server (`1–65535`; default `3015`). | Tidak |
| `APP_NAME` | Nama aplikasi pada log dan metadata. | Tidak |
| `APP_VERSION` | Versi aplikasi pada `/health` dan `/ready` (`1.0.0`). | Tidak |
| `LOG_LEVEL` | Level structured logger (`debug`, `info`, `warn`, `error`; default `info`). | Tidak |
| `DATABASE_URL` | URI SQLite/LibSQL (`file:./prisma/dev.db`). Wajib diisi saat `NODE_ENV=production`. | Ya (saat `production`) |
| `JWT_SECRET` | Kunci rahasia penandatanganan JWT (wajib di semua lingkungan; min. 32 karakter saat `production`). | Ya |
| `JWT_EXPIRES_IN` | Masa berlaku access token JWT (default `15m`). | Tidak |
| `CORS_ORIGIN` | Origin yang diizinkan header CORS (`*` atau daftar URL `http://`/`https://`). | Tidak |
| `SHUTDOWN_TIMEOUT_MS` | Batas waktu tunggu graceful shutdown (`100–120000` ms; default `10000`). | Tidak |

Jangan cantumkan nilai secret pada tabel atau repository. Nilai lokal disimpan pada `.env`, sedangkan `.env.example` hanya berisi nama variabel dan contoh non-rahasia.

## Endpoint Utama

| Method | Path | Authentication / Role | Fungsi | Status penting |
| :-- | :-- | :-- | :-- | :-- |
| `GET` | `/health` | Publik | Liveness probe (tanpa query DB) | `200` |
| `GET` | `/ready` | Publik | Readiness probe (cek konfigurasi + `SELECT 1` SQLite) | `200`, `503` |
| `POST` | `/api/auth/register` | Publik (`authLimiter`) | Registrasi akun baru (otomatis `MAHASISWA`) | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Publik (`authLimiter`) | Login dan penerbitan JWT Bearer token | `200`, `400`, `401` |
| `GET` | `/api/auth/me` | Bearer JWT (semua role) | Menampilkan profil pengguna aktif | `200`, `401` |
| `GET` | `/api/absensi` (alias `/absensi`) | Bearer JWT (`MAHASISWA` milik sendiri) | Daftar absensi + filter `status` & `search` | `200`, `400`, `401`, `500` |
| `GET` | `/api/absensi/:id` | Bearer JWT (`MAHASISWA` milik sendiri) | Detail absensi berdasarkan ID | `200`, `400`, `401`, `403`, `404` |
| `POST` | `/api/absensi` | Bearer JWT (`MAHASISWA` NIM sendiri) | Tambah catatan absensi baru | `201`, `400`, `401`, `403`, `500` |
| `PATCH` | `/api/absensi/:id` | Bearer JWT (`ADMIN`, `DOSEN`, `STAF`) | Perbarui sebagian data absensi | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/api/absensi/:id` | Bearer JWT (`ADMIN`) | Hapus catatan absensi (tanpa body) | `204`, `400`, `401`, `403`, `404` |
| `GET` | `/openapi.json` | Publik | Dokumen kontrak OpenAPI 3.1.0 JSON | `200` |
| `GET` | `/docs` | Publik | Halaman HTML dokumentasi API | `200` |

Dokumentasi API: `GET /openapi.json` dan `GET /docs` (sumber tunggal [`src/docs/openapi.ts`](./src/docs/openapi.ts)).

## Struktur dan Arsitektur

Request melewati `helmet` (security headers), `requestLogger` (UUID v4 `X-Request-Id` & durasi), CORS tervalidasi, dan JSON body parser (`100kb`). Route publik (`/health`, `/ready`, `/openapi.json`, `/docs`, `/api/auth/register`, `/api/auth/login`) dipisahkan dari route terproteksi (`/api/auth/me`, `/api/absensi`, `/absensi`) yang dilindungi `authenticateToken` dan `authorizeRoles`. Controller melakukan validasi input dan pengecekan kepemilikan NIM (`MAHASISWA`), lalu memanggil service yang mengakses SQLite melalui Prisma ORM + `@prisma/adapter-libsql`. Seluruh error (termasuk 404, 401, 403, dan error Prisma) diteruskan ke centralized `errorHandler`.

```mermaid
flowchart LR
    Client["Client"] --> HelmetLog["helmet & requestLogger<br/>(UUID v4 X-Request-Id)"]
    HelmetLog --> CorsJson["CORS & express.json (100kb)"]
    CorsJson --> Router["Express Router"]
    Router --> AuthMW["authenticateToken / authorizeRoles<br/>(/api/absensi, /api/auth/me)"]
    AuthMW --> Controller["Controller & Validation"]
    Controller --> Service["Service (auth, token, absensi)"]
    Service --> Prisma["Prisma ORM + LibSQL Adapter"]
    Prisma --> Database[("SQLite")]
    Controller --> Success["Success response (200/201/204)"]
    Router -. "endpoint asing" .-> NotFound["notFoundHandler (404)"]
    NotFound --> ErrorHandler["Central errorHandler<br/>(AppError & mapPrismaError)"]
    AuthMW -. error .-> ErrorHandler
    Controller -. error .-> ErrorHandler
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["JSON Error Response<br/>(success=false, code, requestId)"]
```

## Pengujian

Seluruh pengujian berikut dijalankan aktual pada `D:\SI-VA-Backend\UAS\` (`Node.js v24.15.0`):

| Perintah atau skenario | Hasil aktual |
| :-- | :-- |
| `npm run typecheck` | **Lulus** — `tsc --noEmit` exit code `0` (0 error) |
| `npm test` | **Lulus** — **68 test, 23 suite: 68 pass, 0 fail, 0 skipped** (`6221.1317ms`) |
| `npm run build` | **Lulus** — `dist/server.js`, `dist/app.js`, `dist/src/`, `dist/generated/` terbentuk |
| `npm run preflight` | **Lulus** — `jwtSecretConfigured: true`, `buildSiap: true`, `masalah: []`, exit code `0` |
| `node scripts/daftar-periksa.ts` (server mati) | **Gagal terkendali** — `0 lulus, 7 gagal`, exit code `1` |
| `npm run check -- http://localhost:3015` (live `dist/server.js`, `NODE_ENV=production`) | **Lulus** — `7 lulus, 0 gagal dari 7 pemeriksaan`, exit code `0` |
| `npm run client` (live `dist/server.js`, OpenAPI 3.1.0 + JWT) | **Lulus** — 10 langkah kontrak (`openapi.json`, `/health`, `401` tanpa token, login JWT, CRUD penuh, `404`), exit code `0` |
| Uji privilege escalation `POST /api/auth/register` dengan `role: "ADMIN"` | **Lulus** — role tetap ditetapkan `"MAHASISWA"` (`201 Created`) |
| Uji BOLA/IDOR & anti-spoofing `MAHASISWA` | **Lulus** — akses/catatan NIM lain, `PATCH`, dan `DELETE` ditolak `403 FORBIDDEN` |

## Keamanan dan Keandalan

- **Validasi:** Input parameter `id`, query `status`/`search` (maks 100 char), `keterangan` (maks 100 char), NIM (8–20 digit), email, dan password (min 8 char) divalidasi ketat dengan respons `400 VALIDATION_ERROR`.
- **Authentication & Authorization:** Kata sandi di-hash asinkron dengan `node:crypto` `scrypt` + random salt 16 byte dan diverifikasi dengan `timingSafeEqual`. Registrasi publik selalu menetapkan role `MAHASISWA`. Akses `/api/absensi` wajib membawa Bearer JWT valid dan dibatasi RBAC + kepemilikan NIM (`MAHASISWA`).
- **Error Handling & Logging:** Seluruh error (`400`, `401`, `403`, `404`, `409`, `500`) melalui `errorHandler` dengan format konsisten `{ success, message, code, requestId, details? }`. Log JSON terstruktur menyamarkan field sensitif menjadi `[REDACTED]` dan menerbitkan UUID v4 `X-Request-Id` server-side.
- **Health Check & Graceful Shutdown:** `/health` (liveness tanpa DB), `/ready` (readiness cek konfigurasi & `SELECT 1` SQLite), serta penutupan aman `SIGINT`/`SIGTERM`/`unhandledRejection`/`uncaughtException` dengan `prisma.$disconnect()`.
- **Rahasia:** `JWT_SECRET` wajib diisi dari environment tanpa hardcoded fallback secret; `.env`, `*.db`, `dist/`, `generated/`, dan `node_modules/` dikecualikan di `.gitignore`.

## Deployment (Opsional)

Deployment online tidak dilakukan karena bersifat opsional. Berkas [`Dockerfile`](./Dockerfile) (multi-stage non-root `node`) dan [`compose.yaml`](./compose.yaml) disertakan sebagai rancangan kontainerisasi, tetapi eksekusi `docker build` / `docker compose up` **belum diuji di mesin lokal** karena CLI `docker` tidak terpasang.

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Menggabungkan arsitektur finalisasi Pertemuan 15 (`@prisma/adapter-libsql`, relasional `Anggota`–`Absensi`, `AppError`, structured logger, `requestLogger` UUID v4, `/health`, `/ready`, graceful shutdown, OpenAPI 3.1.0, build `dist/`) dengan hashing `scrypt` asinkron & anti-eskalasi role dari Pertemuan 9 serta JWT/RBAC/anti-spoofing dari Pertemuan 11 (tanpa membawa `better-sqlite3` maupun fallback `JWT_SECRET` hardcoded).
- **Alasan:** Mempertahankan stabilitas 59 test eksisting P15 sekaligus menutup celah keamanan utama (tidak adanya Auth/JWT pada P15 dan celah privilege escalation register pada P10–P11).
- **Konsekuensi atau batasan:** Test & client kini harus login terlebih dahulu untuk mengakses `/api/absensi`. Apabila berpindah ke layanan cloud dengan filesystem sementara, SQLite perlu diganti ke database terkelola seperti PostgreSQL.
- **Perbaikan berikutnya:** Menambahkan endpoint manajemen master `anggota`, refresh token/revocation list, dan menjalankan uji container Docker pada mesin yang memiliki Docker Engine.

## Penggunaan AI

Pengembangan dan audit akhir `UAS/` dibantu oleh asisten AI dalam meninjau kode P9–P16, menemukan celah privilege escalation pada register P10–P11 dan fallback secret hardcoded, menyusun integrasi modul Auth/JWT/RBAC ke basis P15 di `D:\SI-VA-Backend\UAS\`, serta memperbarui dokumentasi README. Seluruh hasil `npm run typecheck`, `npm test` (`68/68`), `npm run build`, `npm run preflight`, `npm run check`, dan `npm run client` dijalankan secara nyata di terminal lokal sebelum dicatat pada README ini.
