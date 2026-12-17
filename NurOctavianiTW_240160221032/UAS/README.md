# Sistem Informasi Perpustakaan — Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Nur Octaviani Tri Wulandari |
| NIM | 240160221032 |
| Kelas | SI-VA |
| Lokasi folder | `NurOctavianiTW_240160221032/UAS/` pada branch `240160221032` |

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan data buku dan anggota perpustakaan membutuhkan layanan backend REST API yang persisten, tervalidasi, aman dari akses tidak berhak, dapat dipantau melalui log terstruktur, serta teruji dan terdokumentasi kontraknya.
- **Pengguna atau pihak yang dilayani:** Administrator (`admin`), Petugas Perpustakaan (`petugas`), dan Anggota (`anggota`).
- **Tujuan aplikasi:** Menyediakan RESTful API **Sistem Informasi Perpustakaan** dengan arsitektur berlapis untuk autentikasi pengguna, otorisasi berbasis role (RBAC), pengelolaan koleksi buku dan data anggota pada database SQLite via Prisma ORM, pelaporan error seragam, dokumentasi OpenAPI 3.1, serta kesiapan build produksi.
- **Batasan project:** Belum mencakup modul transaksi peminjaman/pengembalian buku, refresh token blacklist untuk pencabutan token instan, dan deployment online/Docker belum dijalankan secara langsung karena Docker Desktop belum terpasang pada mesin pengembangan.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Membangun pemahaman runtime Node.js, HTTP server, Express.js, perancangan RESTful API Sistem Informasi Perpustakaan, integrasi Prisma ORM v7 dengan SQLite (`better-sqlite3`), serta refactoring ke arsitektur berlapis (`routes`, `controller`, `service`).
- **Pertemuan 8 — Mini project:** UTS Mini Project Sistem Informasi Perpustakaan (`240160221032-NurOctavianiT.W`) dengan CRUD `Buku` dan `Anggota`, definisi awal model `Pengguna`, validasi dasar, serta graceful shutdown. Final project UAS ini melanjutkan dan menyempurnakan mini project tersebut.
- **Pertemuan 9–15 — Pengembangan:** Penambahan autentikasi register/login dengan password hashing `scrypt` + `timingSafeEqual` (P9), penerbitan JWT & RBAC middleware `admin`/`petugas`/`anggota` (P10), `helmet`, CORS whitelist, `express-rate-limit`, batas body `100kb`, validasi query/params/body (P11), `AppError`, central error handler, logger JSON dengan redaksi & `X-Request-Id`, konfigurasi tervalidasi `Object.freeze` (P12), test suite unit & integrasi dengan `node:test` (P13), OpenAPI 3.1 `/openapi.json`, `/docs`, & contract client (P14), serta build `dist/server.js`, `/health`, `/ready`, `preflight`, `SIGTERM` timeout, dan berkas Docker opsional (P15).

## Fitur dan Teknologi

- **Fitur utama:**
  - Registrasi akun publik (`POST /auth/register`, role default aman `anggota`) dan Login JWT (`POST /auth/login`) menggunakan `scrypt` + salt 16 byte + `timingSafeEqual`.
  - Proteksi endpoint berbasis JWT & RBAC (`admin`, `petugas`, `anggota`) untuk `/protected/*`, `/buku/*`, dan `/anggota/*`.
  - CRUD `Buku` lengkap (`GET`, `GET/:id`, `POST`, `PATCH`, `DELETE`) termasuk filter `?judul=` dan `?minStok=`, serta dukungan field opsional `penerbit`.
  - CRUD `Anggota` lengkap (`GET`, `GET/:id`, `POST`, `PATCH`, `DELETE`) dengan keunikan `nim`.
  - Keamanan API (`helmet`, CORS allowlist dari `CORS_ORIGIN`, `express-rate-limit`, batas JSON `100kb`, query terparameterisasi Prisma ORM).
  - Ketahanan operasional (`AppError`, central error handler, logger JSON + redaksi field sensitif, `X-Request-Id`, durasi request `performance.now()`, validasi env terpusat).
  - Dokumentasi OpenAPI 3.1 (`GET /openapi.json`, `GET /docs`, `docs/openapi.json`) + *contract client* (`client.ts`).
  - Liveness (`GET /health`), Readiness (`GET /ready`), *preflight check* (`npm run preflight`), dan graceful shutdown `SIGTERM`/`SIGINT` dengan timeout 10 detik.
- **Teknologi:** Node.js `v24.15.0`, npm `11.12.1`, Express.js `5.3.0`, TypeScript `7.0.2`, Prisma ORM `7.10.1`, SQLite (`better-sqlite3` `13.0.3` & `@prisma/adapter-better-sqlite3`), `jsonwebtoken` `9.0.2`, `helmet` `8.1.0`, `cors` `2.8.6`, `express-rate-limit` `7.5.0`, `dotenv` `18.0.9`, `node:test`, dan `node:assert/strict`.
- **Prasyarat:** Node.js v22.12+ (diuji pada `v24.15.0`) dan npm. SQLite berjalan lokal melalui `better-sqlite3` tanpa server database terpisah.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js dan npm sudah tersedia.
2. Masuk ke folder UAS lalu pasang dependency:

   ```bash
   cd NurOctavianiTW_240160221032/UAS
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET` acak minimal 32 byte (jangan commit `.env`).
   - PowerShell: `Copy-Item .env.example .env`
   - Bash: `cp .env.example .env`
   - Generator secret:
     ```bash
     node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
     ```

4. Siapkan database SQLite, generate Prisma Client, dan isi data awal (seed):

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npm run db:seed
   ```

   > Data seed menyediakan contoh akun uji pengembangan (`admin@perpus.test`, `petugas@perpus.test`, `octa@perpus.test` dengan sandi awal `PerpusUji123!`), 2 data buku, dan 1 data anggota. Gunakan akun seed hanya untuk pengujian lokal.

5. Jalankan pemeriksaan tipe, test suite, build produksi, dan preflight:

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

   *(Untuk menguji contract client saat server berjalan di terminal lain: `npm run client`.)*

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `NODE_ENV` | Mode runtime (`development`, `test`, `production`) | Tidak (`development`) |
| `PORT` | Port HTTP server (`1`–`65535`, default `3016`) | Tidak (`3016`) |
| `APP_VERSION` | Versi aplikasi pada log dan `/health` | Tidak (`1.0.0`) |
| `LOG_LEVEL` | Tingkat log (`debug`, `info`, `warn`, `error`) | Tidak (`info`) |
| `DATABASE_URL` | Lokasi file SQLite Prisma (`file:./prisma/dev.db`) | Ya (di `production`) |
| `JWT_SECRET` | Kunci rahasia penandatanganan JWT HS256 (min. 32 byte) | Ya |
| `JWT_EXPIRES_IN` | Masa berlaku access token JWT (`15m`) | Tidak (`15m`) |
| `CORS_ORIGIN` | Daftar origin CORS yang diizinkan dipisah koma | Ya (di `production`) |
| `RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limiter dalam milidetik | Tidak (`15000`) |
| `RATE_LIMIT_MAX` | Batas request umum per jendela waktu | Tidak (`100`) |
| `RATE_LIMIT_WRITE_MAX` | Batas request pada `/auth` dan endpoint tulis | Tidak (`20`) |
| `BASE_URL` | URL target untuk `client.ts` | Tidak (`http://localhost:3016`) |

Nilai rahasia hanya disimpan pada `.env` lokal atau secret manager deployment. `.env.example` hanya memuat contoh non-rahasia.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| `GET` | `/health` | Publik | Liveness probe aplikasi | `200` |
| `GET` | `/ready` | Publik | Readiness probe (cek koneksi DB) | `200`, `503` |
| `GET` | `/api/health` | Publik | Status API dan koneksi DB | `200`, `500` |
| `GET` | `/openapi.json` | Publik | Dokumen kontrak OpenAPI 3.1 JSON (`no-store`) | `200` |
| `GET` | `/docs` | Publik | Penampil HTML daftar endpoint | `200` |
| `POST` | `/auth/register` | Publik (role dipaksa `anggota`) | Mendaftarkan pengguna baru | `201`, `400`, `409`, `429` |
| `POST` | `/auth/login` | Publik | Verifikasi kredensial & terbitkan JWT | `200`, `400`, `401`, `429` |
| `GET` | `/protected/me` | `admin`, `petugas`, `anggota` | Mengambil profil akun sendiri | `200`, `401`, `404` |
| `GET` | `/protected/petugas` | `admin`, `petugas` | Area operasional staf perpustakaan | `200`, `401`, `403` |
| `GET` | `/protected/pengguna` | `admin` | Daftar semua akun pengguna | `200`, `401`, `403` |
| `GET` | `/buku` | `admin`, `petugas`, `anggota` | Daftar buku + filter `?judul=` & `?minStok=` | `200`, `400`, `401` |
| `GET` | `/buku/:id` | `admin`, `petugas`, `anggota` | Detail buku berdasarkan ID | `200`, `400`, `401`, `404` |
| `POST` | `/buku` | `admin`, `petugas` | Menambahkan data buku baru | `201`, `400`, `401`, `403`, `429` |
| `PATCH` | `/buku/:id` | `admin`, `petugas` | Memperbarui sebagian data buku | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/buku/:id` | `admin`, `petugas` | Menghapus data buku | `204`, `400`, `401`, `403`, `404` |
| `GET` | `/anggota`, `/anggota/:id` | `admin`, `petugas` | Membaca daftar/detail anggota | `200`, `400`, `401`, `403`, `404` |
| `POST`, `PATCH` | `/anggota`, `/anggota/:id` | `admin`, `petugas` | Menambah/memperbarui data anggota | `201`/`200`, `400`, `401`, `403`, `409` |
| `DELETE` | `/anggota/:id` | `admin` | Menghapus data anggota | `204`, `400`, `401`, `403`, `404` |

Dokumentasi API: [`docs/openapi.json`](./docs/openapi.json) serta endpoint langsung `GET /openapi.json` dan `GET /docs`.

## Struktur dan Arsitektur

Request dari client melewati `beriRequestId` dan `catatAkses` untuk memberi korelasi `X-Request-Id` dan mencatat durasi, kemudian melalui middleware keamanan (`helmet`, CORS whitelist, rate limiter, JSON limit `100kb`). Request masuk ke Express Router yang memasangkan `autentikasiWajib` dan `periksaRole` pada route terlindungi, lalu diteruskan ke `controller` untuk validasi via `perpustakaan.validation.ts`. Controller memanggil `service` yang menjalankan logika bisnis dan kueri terparameterisasi ke SQLite melalui Prisma ORM. Seluruh kegagalan diteruskan ke `errorHandler` terpusat.

```mermaid
flowchart LR
    Client["Client"] --> RequestLog["Logging & X-Request-Id middleware"]
    RequestLog --> Security["Helmet, CORS whitelist, Rate limit, JSON 100kb"]
    Security --> Router["Express Router"]
    Router --> Auth["Middleware autentikasiWajib & periksaRole"]
    Auth --> Controller["Controller & Validation"]
    Controller --> Service["Service"]
    Service --> Prisma["Prisma ORM (SQLite)"]
    Prisma --> Database[("SQLite dev.db")]
    Database --> Prisma
    Prisma --> Service
    Service --> Controller
    Controller --> Success["Success JSON response + requestId"]
    Controller -. error .-> ErrorHandler["Central errorHandler"]
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Uniform Error JSON + code + requestId"]
```

## Pengujian

Seluruh pengujian berikut dijalankan setelah penyusunan kode final pada `NurOctavianiTW_240160221032/UAS`:

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npx prisma migrate dev --name init` | Berhasil menerapkan migrasi `20261217074809_init` ke SQLite |
| `npm run db:seed` | Berhasil mengisi akun uji (`admin`, `petugas`, `anggota`), 2 buku, dan 1 anggota |
| `npm run typecheck` (`tsc --noEmit`) | Lulus (`exit code 0`, tanpa error tipe) |
| `npm test` (`node --experimental-strip-types --test`) | **16 tests, 5 suites, 16 pass, 0 fail** (`duration_ms 6813.3386`) |
| `npm run build` (`tsc -p tsconfig.build.json`) | Lulus (`exit code 0`, menghasilkan `dist/server.js`) |
| `npm run preflight` | Lulus (`exit code 0`, `"masalah": []`, `buildSiap: true`) |
| `node dist/server.js` probe `/health`, `/ready`, `/docs` | `HEALTH:200`, `READY:200`, `DOCS:200` |
| `npm run client` terhadap `node dist/server.js` | Lulus 5 skenario kontrak OpenAPI (`/health`, `/ready`, `register` `201`, `login` `200`, `GET /buku` `200`, `GET /buku/999999` `404 NOT_FOUND`) |
| Penghentian terkendali `SIGTERM` pada `dist/server.js` | Tercatat `"sinyal penghentian diterima"` -> `"server berhenti dengan bersih"`, `SHUTDOWN_EXIT:0` |

## Keamanan dan Keandalan

- **Validasi:** Input `body`, `params`, dan `query` divalidasi eksplisit tipe, panjang, format NIM/email, dan rentang integer 32-bit pada `src/validation/perpustakaan.validation.ts`. Field `role` ditolak pada registrasi publik.
- **Authentication/authorization:** Password di-hash dengan `scrypt` + salt acak 16 byte dan diverifikasi dengan `timingSafeEqual`. Login menerbitkan JWT `HS256` bertanda tangan `JWT_SECRET` (min. 32 byte) dengan kedaluwarsa `JWT_EXPIRES_IN`. Middleware `autentikasiWajib` (`401`) dan `periksaRole` (`403`) memproteksi seluruh endpoint sensitif.
- **Keamanan HTTP & Query:** `helmet()`, CORS whitelist `CORS_ORIGIN`, `express-rate-limit` umum + ketat pada `/auth` & operasi tulis, batas JSON `100kb` (`413`), serta kueri terparameterisasi Prisma ORM tanpa konkatenasi SQL.
- **Error handling dan logging:** `AppError` dan `errorHandler` memetakan Prisma `P2002` (`409`), `P2025` (`404`), JSON rusak (`400`), dan error internal (`500`) tanpa membocorkan stack trace ke client. Logger JSON menulis satu baris per kejadian dan menyamarkan field sensitif (`password`, `token`, `secret`, dll.) menjadi `[REDACTED]`.
- **Health check:** `GET /health` memeriksa liveness proses tanpa DB, sedangkan `GET /ready` memeriksa koneksi SQLite dan mengembalikan `503` jika DB gagal.
- **Rahasia:** `JWT_SECRET` dan konfigurasi env dibaca melalui `src/config/env.ts` dan `.env` lokal diabaikan oleh `.gitignore`.

## Deployment (Opsional)

Deployment online tidak dilakukan karena bersifat opsional untuk UAS. Berkas `Dockerfile` (multi-stage `node:22-alpine` dengan toolchain kompilasi untuk native addon `better-sqlite3`, `USER node`, dan `HEALTHCHECK`), `compose.yaml`, serta `.dockerignore` telah disertakan sebagai kesiapan kontainerisasi, namun `docker build` / `docker compose config` belum dieksekusi karena Docker Desktop dan WSL2 belum terpasang pada komputer pengujian.

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Melanjutkan studi kasus **Sistem Informasi Perpustakaan** dari UTS Pertemuan 8 dengan SQLite + Prisma ORM v7 (`@prisma/adapter-better-sqlite3`), mengompilasi TypeScript + Prisma generated client ke `dist/` via `tsconfig.build.json`, serta memakai `node:test` sebagai test runner bawaan.
- **Alasan:** Menjaga kesinambungan desain P1–P15 tanpa menambah kompleksitas server database eksternal untuk evaluasi lokal, sekaligus menghindari ketergantungan pada `--experimental-strip-types` di lingkungan runtime produksi.
- **Konsekuensi atau batasan:** File database SQLite lokal tidak cocok untuk deployment multi-instance/ephemeral filesystem tanpa migrasi ke PostgreSQL; logout instan belum mencabut JWT yang masih aktif sebelum `exp`; serta pengujian Docker belum dapat dijalankan secara lokal.
- **Perbaikan berikutnya:** Menambahkan resource `Peminjaman` dengan relasi transaksi antara `Buku` dan `Anggota`, mekanisme refresh token + revokasi token, serta migrasi provider Prisma ke PostgreSQL untuk lingkungan multi-instance.

## Penggunaan AI

AI digunakan sebagai asisten pengembang dalam merancang dan menyusun kode modul keamanan, error handler, logger, test suite, spesifikasi OpenAPI 3.1, dan draf dokumentasi. Seluruh kode telah diuji ulang oleh pengembang menggunakan `npm run typecheck`, `npm test`, `npm run build`, `npm run preflight`, `npm run client`, dan pengujian sinyal `SIGTERM` untuk memastikan kesesuaian hasil aktual.
