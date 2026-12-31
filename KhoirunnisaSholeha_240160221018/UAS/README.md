# Sistem Informasi Absensi Organisasi — Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Khoirunnisa Sholeha |
| NIM | 240160221018 |
| Kelas | SI-VA |
| Lokasi folder | `KhoirunnisaSholeha_240160221018/UAS/` pada branch `240160221018` |

## Ringkasan Project

- **Masalah yang ditangani:** Pencatatan data anggota dan kehadiran kegiatan organisasi yang sebelumnya dilakukan secara manual rawan kesalahan pencatatan, duplikasi data, kehilangan arsip, dan kesulitan penelusuran riwayat kehadirannya.
- **Pengguna atau pihak yang dilayani:**
  - `admin` — pengelola puncak sistem (manajemen akun/role, hapus anggota & absensi, serta seluruh akses operasional).
  - `pengurus` — sekretaris/panitia kegiatan (mengelola data anggota dan mencatat/memperbarui kehadiran).
  - `anggota` — anggota organisasi (melihat profil sendiri, daftar anggota, daftar absensi, serta rekap statistik kehadiran).
- **Tujuan aplikasi:** Menyediakan REST API backend yang aman, terstruktur, tervalidasi, terdokumentasi OpenAPI 3.1, teruji otomatis, dan siap dijalankan dari hasil build produksi untuk mengelola data anggota serta absensi kegiatan organisasi.
- **Batasan project:**
  - Menggunakan SQLite lokal (`@prisma/adapter-better-sqlite3`). Untuk deployment multi-instance/cloud dengan filesystem sementara, perlu beralih ke PostgreSQL.
  - Belum mencakup fitur verifikasi email, reset password, MFA, refresh token/blacklist pencabutan token, maupun notifikasi eksternal.
  - Rate limiter menyimpan state di memori satu proses (tidak terdistribusi antar-instance).
  - Pada lingkungan pengujian Windows saat ini, Docker Desktop dan WSL 2 belum terpasang sehingga eksekusi container Docker berstatus `NOT VERIFIED`.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Perancangan API Sistem Informasi Absensi Organisasi (`Anggota` dan `Absensi`), Node.js HTTP server, Express.js 5, integrasi Prisma ORM 7 + SQLite, dan pemisahan arsitektur Routes / Controllers / Services. *(Konteks kelompok P1–P7: Della Kartika, Khoirunnisa Sholeha, Rico Muhammad F, Nabilla Natasya Putri).*
- **Pertemuan 8 — Mini project (UTS):** REST API CRUD `Anggota` dan `Absensi` dengan relasi one-to-many dan penanganan error dasar pada `Pertemuan-8/uts/240160221018-Khoirunnisa/`. Final project UAS **melanjutkan** studi kasus ini secara individual dengan pengembangan menyeluruh.
- **Pertemuan 9–15 — Pengembangan:**
  - Pertemuan 9: Authentication (`POST /auth/register`, `POST /auth/login`), password hashing `scrypt` + salt unik + `timingSafeEqual`, unique constraint `email` & `nim`.
  - Pertemuan 10: JWT access token (`HS256`, `exp` 15m), middleware autentikasi (`401`) & RBAC (`403`) untuk role `admin`, `pengurus`, `anggota`, serta penolakan field `role` pada register publik.
  - Pertemuan 11: Security headers (`helmet`), selective `cors`, rate limiting global & ketat `/auth/*` (`429`), batas ukuran body `100kb` (`413`), validasi ketat, query ORM terparameterisasi.
  - Pertemuan 12: `AppError` dengan kode stabil, centralized error handler (mapping Prisma `P2002`, `P2025`, `P2003` dan body parser), structured JSON logger dengan redaksi kunci sensitif, `X-Request-Id` + `durasiMs`, validasi env fail-fast, dan graceful shutdown (`SIGINT`/`SIGTERM`).
  - Pertemuan 13: Test suite unit & integrasi berbasis `node:test` + `node:assert/strict` dengan SQLite sementara terisolasi + koleksi Postman.
  - Pertemuan 14: Dokumentasi kontrak OpenAPI 3.1.0 (`/openapi.json`, `/docs`, `docs/openapi.json`) dan contract-based client (`client.ts`).
  - Pertemuan 15: Production build (`tsconfig.build.json` → `dist/server.js`), preflight check (`scripts/preflight.ts`), liveness `/health` & readiness `/ready`, uji graceful shutdown (`scripts/test-shutdown.ts`), serta `Dockerfile` multi-stage & `compose.yaml`.

## Fitur dan Teknologi

- **Fitur utama:**
  - Registrasi, login JWT, dan profil akun aktif (`GET /auth/me`).
  - Manajemen akun & perubahan role khusus `admin` (`GET /pengguna`, `PATCH /pengguna/:id/role`).
  - CRUD lengkap `Anggota` dengan pencarian (`search`), filter `jabatan`, dan paginasi (`page`, `limit`).
  - CRUD lengkap `Absensi` dengan filter `status`, `kegiatan`, `id_anggota`, `tanggal`, paginasi, serta kolom opsional `keterangan` dan jejak `dicatatOlehId`.
  - Statistik rekap kehadiran (`GET /absensi/rekap`) keseluruhan maupun per anggota (total Hadir/Izin/Sakit dan persentase kehadiran).
  - Liveness (`/health`), readiness (`/ready`), kompatibilitas UTS (`/api/health`), dan dokumentasi API offline-safe (`/docs`, `/openapi.json`).
- **Teknologi:** Node.js (`>=22.12.0`, diuji pada `v24.15.0`), TypeScript `^5.8.3`, Express.js `^5.3.0`, Prisma ORM `^7.10.1`, `@prisma/adapter-better-sqlite3` `^7.10.1`, `better-sqlite3` `^13.0.3`, SQLite, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`, `dotenv`.
- **Prasyarat:** Node.js `>=22.12.0` dan npm. Tidak memerlukan server database terpisah karena menggunakan SQLite.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js `>=22.12.0` dan npm sudah tersedia.
2. Pasang dependency:

   ```bash
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu buat `JWT_SECRET` acak minimal 32 byte:

   ```powershell
   Copy-Item .env.example .env
   node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(32).toString('hex'));"
   ```

   Salin nilai hasil perintah di atas ke `JWT_SECRET` di dalam `.env`. **Jangan commit `.env`.**

4. Generate Prisma Client, jalankan migration, dan isi data awal (seed idempotent):

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   ```

5. Jalankan pemeriksaan tipe, test suite, build, dan preflight:

   ```bash
   npm run typecheck
   npm test
   npm run build
   npm run preflight
   ```

6. Menjalankan aplikasi:
   - **Mode development:** `npm run dev` (hot-reload) atau `npm run start:dev`
   - **Mode production (dari `dist/server.js`):** `npm start`

7. *(Opsional)* Uji graceful shutdown & contract-based client di terminal lain:

   ```bash
   npm run test:shutdown
   npm run client
   ```

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:-:|
| `NODE_ENV` | Mode aplikasi (`development`, `test`, `production`) | Tidak (default `development`) |
| `PORT` | Port HTTP server (`1`–`65535`) | Tidak (default `3016`) |
| `HOST` | Alamat bind server (`127.0.0.1` lokal, `0.0.0.0` di container) | Tidak (default `127.0.0.1`) |
| `APP_VERSION` | Versi aplikasi pada `/health`, `/ready`, dan root | Tidak (default `1.0.0`) |
| `LOG_LEVEL` | Tingkat log JSON (`debug`, `info`, `warn`, `error`) | Tidak (default `info`) |
| `DATABASE_URL` | Lokasi koneksi SQLite (`file:./prisma/dev.db`) | Wajib di `production` |
| `JWT_SECRET` | Secret HS256 minimal 32 karakter (bukan placeholder) | **Ya** |
| `JWT_EXPIRES_IN` | Masa berlaku JWT (`15m`, `1h`, dll.) | Tidak (default `15m`) |
| `CORS_ORIGIN` | Daftar origin diizinkan dipisah koma (tanpa `*`) | Tidak |
| `RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limit global (ms) | Tidak (default `60000`) |
| `RATE_LIMIT_MAX` | Batas request global per window | Tidak (default `100`) |
| `AUTH_RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limit `/auth/*` (ms) | Tidak (default `60000`) |
| `AUTH_RATE_LIMIT_MAX` | Batas percobaan `/auth/register` & `/auth/login` | Tidak (default `10`) |
| `API_BASE_URL` | URL target untuk `npm run client` (`http://127.0.0.1:3016`) | Tidak |
| `SEED_ADMIN_PASSWORD` | Password akun seed `admin` untuk `npm run db:seed` (jika kosong dibuat acak sementara) | Tidak |
| `SEED_PENGURUS_PASSWORD` | Password akun seed `pengurus` untuk `npm run db:seed` (jika kosong dibuat acak sementara) | Tidak |
| `SEED_ANGGOTA_PASSWORD` | Password akun seed `anggota` untuk `npm run db:seed` (jika kosong dibuat acak sementara) | Tidak |

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| `GET` | `/` | Publik | Informasi dasar API | `200`, `429` |
| `GET` | `/health` | Publik | Liveness check proses | `200`, `429` |
| `GET` | `/ready` | Publik | Readiness check (config + DB) | `200`, `429`, `503` |
| `GET` | `/api/health` | Publik | Cek koneksi API & DB (UTS) | `200`, `429`, `503` |
| `GET` | `/openapi.json` | Publik | Spesifikasi OpenAPI 3.1.0 JSON | `200`, `429` |
| `GET` | `/docs` | Publik | Dokumentasi API HTML (offline-safe) | `200`, `429` |
| `POST` | `/auth/register` | Publik | Registrasi akun (role dipaksa `anggota`) | `201`, `400`, `409`, `413`, `429` |
| `POST` | `/auth/login` | Publik | Login & penerbitan JWT | `200`, `400`, `401`, `413`, `429` |
| `GET` | `/auth/me` | Bearer JWT (semua role) | Profil pengguna aktif | `200`, `401`, `404`, `429` |
| `GET` | `/pengguna` | `admin` | Daftar semua akun pengguna | `200`, `401`, `403`, `429` |
| `PATCH` | `/pengguna/:id/role` | `admin` | Ubah role pengguna | `200`, `400`, `401`, `403`, `404`, `413`, `429` |
| `GET` | `/anggota` | Bearer JWT (semua role) | Daftar anggota (filter & paginasi) | `200`, `400`, `401`, `429` |
| `GET` | `/anggota/:id` | Bearer JWT (semua role) | Detail anggota + riwayat absensi | `200`, `400`, `401`, `404`, `429` |
| `POST` | `/anggota` | `admin`, `pengurus` | Tambah anggota baru | `201`, `400`, `401`, `403`, `409`, `413`, `429` |
| `PATCH` | `/anggota/:id` | `admin`, `pengurus` | Perbarui anggota parsial | `200`, `400`, `401`, `403`, `404`, `409`, `413`, `429` |
| `DELETE` | `/anggota/:id` | `admin` | Hapus anggota (tolak jika ada relasi) | `204`, `400`, `401`, `403`, `404`, `409`, `429` |
| `GET` | `/absensi` | Bearer JWT (semua role) | Daftar absensi (filter & paginasi) | `200`, `400`, `401`, `429` |
| `GET` | `/absensi/rekap` | Bearer JWT (semua role) | Rekap statistik & persentase hadir | `200`, `400`, `401`, `404`, `429` |
| `GET` | `/absensi/:id` | Bearer JWT (semua role) | Detail absensi | `200`, `400`, `401`, `404`, `429` |
| `POST` | `/absensi` | `admin`, `pengurus` | Catat absensi baru | `201`, `400`, `401`, `403`, `404`, `409`, `413`, `429` |
| `PATCH` | `/absensi/:id` | `admin`, `pengurus` | Perbarui absensi parsial | `200`, `400`, `401`, `403`, `404`, `413`, `429` |
| `DELETE` | `/absensi/:id` | `admin` | Hapus absensi | `204`, `400`, `401`, `403`, `404`, `429` |

Dokumentasi API: [`docs/openapi.json`](./docs/openapi.json) serta endpoint live `/openapi.json` dan `/docs`.

## Struktur Folder

```text
UAS/
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.build.json
├── prisma.config.ts
├── app.ts
├── server.ts
├── client.ts
├── Dockerfile
├── compose.yaml
├── .dockerignore
├── .env.example
├── .gitignore
├── docs/
│   └── openapi.json
├── scripts/
│   ├── preflight.ts
│   ├── test-shutdown.ts
│   └── docker-entrypoint.mjs
├── postman/
│   ├── absensi-organisasi-uas.postman_collection.json
│   └── absensi-organisasi-uas.postman_environment.json
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── db.ts
│   ├── config/env.ts
│   ├── logger/logger.ts
│   ├── errors/{app-error.ts,error-handler.ts}
│   ├── health/kesiapan.ts
│   ├── middleware/{auth,not-found,request-context,security}.middleware.ts
│   ├── validation/{common,auth,anggota,absensi}.validation.ts
│   ├── service/{token,auth,pengguna,anggota,absensi}.service.ts
│   ├── controller/{auth,pengguna,anggota,absensi}.controller.ts
│   ├── routes/{health,docs,auth,pengguna,anggota,absensi}.routes.ts
│   └── docs/{openapi.ts,skema.ts,halaman.ts}
└── tests/
    ├── helpers.ts
    ├── better-sqlite3.d.ts
    ├── unit/{validation.test.ts,security-and-docs.test.ts}
    └── integration/api.test.ts
```

## Struktur dan Arsitektur

```mermaid
flowchart LR
    Client["Client / Postman"] --> ReqId["Request ID & Security Headers<br/>(helmet, cors, rate-limit)"]
    ReqId --> Logger["Access Log Middleware<br/>(durasiMs, JSON)"]
    Logger --> Router["Express Router"]
    Router --> Auth["Auth & RBAC Middleware<br/>(JWT HS256, periksaRole)"]
    Auth --> Controller["Controller<br/>(validasi input)"]
    Controller --> Service["Service<br/>(logika bisnis)"]
    Service --> Prisma["Prisma ORM 7<br/>(parameterized queries)"]
    Prisma --> DB[("SQLite")]
    Controller --> Success["JSON Response + X-Request-Id"]
    Controller -. error .-> Err["Central Error Handler<br/>(AppError / Prisma / body-parser)"]
    Service -. error .-> Err
    Err --> ErrRes["Error Response Konsisten"]
```

## Hasil Pengujian (Output Terminal Aktual)

Seluruh pengujian di bawah ini dijalankan pada `Node.js v24.15.0` (Windows 11 Home 64-bit):

| Perintah / Skenario | Hasil Aktual |
|:--|:--|
| `npm run typecheck` | Lulus — exit code `0`, 0 error TypeScript (`strict: true`) |
| `npm test` | Lulus — **24 tests, 10 suites, 24 pass, 0 fail** (termasuk HTTP `429` auth & global limiter, HTTP expired token `401`, `/ready` `503`, `PATCH` anggota/absensi/role, `DELETE` `404`, `413`) |
| `npm run build` | Lulus — exit code `0`, menghasilkan `dist/server.js` |
| `npm run test:shutdown` | Lulus — exit code `0`, `dist/server.js` menerima `SIGTERM`, menutup koneksi HTTP & Prisma bersih |
| `npm run preflight` (dev & prod valid) | Lulus — exit code `0`, `buildSiap: true`, `masalah: []` |
| `node dist/server.js` + `npm run client` | Lulus — exit code `0` (7 verifikasi kontrak OpenAPI) |
| `GET /health`, `/ready`, `/docs`, `/openapi.json` | Lulus — seluruhnya `200 OK` (`/docs`: `text/html; charset=utf-8`) |
| Docker build / run / compose | `NOT VERIFIED — belum dapat diuji pada lingkungan ini` (Docker & WSL 2 tidak terpasang) |

### Cuplikan Output Terminal Aktual

**1. `npm run typecheck` & `npm test`:**

```text
> si-absensi-organisasi-uas@1.0.0 typecheck
> tsc --noEmit
typecheck_exit=0

> si-absensi-organisasi-uas@1.0.0 test
> node --experimental-strip-types --test tests/unit/*.test.ts tests/integration/*.test.ts

▶ Integrasi REST API Sistem Informasi Absensi Organisasi
  ✔ GET /health dan /ready mengembalikan 200, header keamanan, CORS selektif, dan X-Request-Id cocok (577.0567ms)
  ✔ GET /ready mengembalikan 503 ketika koneksi database gagal tanpa merusak DB utama (34.2697ms)
  ✔ POST /auth/register dan /auth/login menjaga kerahasiaan password dan menolak duplikat/role (1129.212ms)
  ✔ RBAC & Autentikasi: menolak tanpa token (401), token rusak (401), token expired HTTP (401), dan role tidak berhak (403) (1671.5606ms)
  ✔ alur CRUD lengkap Anggota, Absensi, Manajemen Role Pengguna, Rekap, dan kasus negatif (400/404/409) (2082.6935ms)
  ✔ menangani JSON rusak (400), body > 100kb (413), dan route tidak ada (404) (70.0787ms)
  ✔ Rate Limiting: mengembalikan HTTP 429 TOO_MANY_REQUESTS pada auth limiter dan global limiter (88.6351ms)
✔ Integrasi REST API Sistem Informasi Absensi Organisasi (5969.8922ms)
...
ℹ tests 24
ℹ suites 10
ℹ pass 24
ℹ fail 0
ℹ duration_ms 23668.4336
test_exit=0
```

**2. `npm run build` & `npm run test:shutdown`:**

```text
> si-absensi-organisasi-uas@1.0.0 build
> node -e "import('node:fs').then(fs => fs.rmSync('dist', { recursive: true, force: true }))" && tsc -p tsconfig.build.json
build_exit=0

> si-absensi-organisasi-uas@1.0.0 test:shutdown
> node --experimental-strip-types scripts/test-shutdown.ts

=== GRACEFUL SHUTDOWN VERIFICATION OUTPUT ===
Port: 52092 | Exit code: 0
{"waktu":"2026-12-21T12:25:24.368Z","tingkat":"info","pesan":"server berjalan","host":"127.0.0.1","port":52092,"environment":"production","version":"1.0.0","databaseUrl":"file:C:\\Users\\ASUS\\AppData\\Local\\Temp\\si-absensi-shutdown-17137f9d3b4589ad.db"}
{"waktu":"2026-12-21T12:25:24.877Z","tingkat":"info","pesan":"request selesai","requestId":"249eb54c-24a9-439e-a54d-9230c8d2473a","method":"GET","path":"/ready","status":200,"durasiMs":385.93}
{"waktu":"2026-12-21T12:25:24.891Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM"}
{"waktu":"2026-12-21T12:25:24.895Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}
shutdown_exit=0
```

*(Catatan teknis Windows: pada Windows, `childProcess.kill("SIGTERM")` memicu `TerminateProcess` di tingkat OS tanpa menjalankan handler sinyal Node.js; oleh karena itu `scripts/test-shutdown.ts` memicu event `process.emit("SIGTERM", "SIGTERM")` via IPC pada child process `dist/server.js` yang terisolasi untuk membuktikan handler shutdown, penutupan HTTP + Prisma, dan exit code `0`.)*

**3. `npm run preflight` (production valid) & `npm run client`:**

```text
{
  "node": "24.15.0",
  "nodeOk": true,
  "envLokal": false,
  "lingkungan": "production",
  "host": "127.0.0.1",
  "port": 3016,
  "versi": "1.0.0",
  "logLevel": "info",
  "databaseUrl": "file:C:\\Users\\ASUS\\AppData\\Local\\Temp\\uas-verify-3a.db",
  "jwtSecretSet": true,
  "corsOrigins": ["http://localhost:5173", "http://127.0.0.1:5173"],
  "buildSiap": true,
  "masalah": []
}
preflight_prod_exit=0

[client] OK GET /health -> 200
[client] OK GET /openapi.json -> OpenAPI 3.1.0
[client] OK GET /anggota tanpa token -> 401
[client] OK POST /auth/register -> 201
[client] OK POST /auth/login -> 200
[client] OK GET /anggota (dengan token) -> 200
[client] OK GET /absensi/rekap (dengan token) -> 200
client_exit=0
```

## Keamanan dan Keandalan

- **Password hashing:** `scrypt` (`node:crypto`) dengan salt acak 16 byte per akun dan verifikasi `timingSafeEqual`. Password maupun `passwordHash` tidak pernah dikirim di response atau dicatat di log.
- **JWT & RBAC:** HS256 dikunci saat verifikasi, menolak `alg: none` dan token kedaluwarsa (`exp`), serta menolak field `role` pada registrasi publik.
- **Hardening HTTP:** `helmet` (CSP ketat, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`), `Permissions-Policy`, `x-powered-by` dinonaktifkan, CORS whitelist dari env, rate limiting global & ketat `/auth/*` (`429`), dan batas JSON `100kb` (`413`).
- **Error handling & logging:** Response error konsisten (`success: false`, `code`, `message`, optional `details`, `requestId`), tidak mengirim stack trace atau error SQL ke client, log JSON terstruktur dengan redaksi otomatis field sensitif.
- **Health check & shutdown:** `/health` (liveness tanpa query DB), `/ready` (readiness memeriksa koneksi DB, mengembalikan `503` saat DB gagal), dan graceful shutdown `SIGINT`/`SIGTERM` dengan `closeIdleConnections()`, timeout 10 detik, serta `disconnectPrisma()`.
- **Rahasia:** Tidak ada nilai secret hardcoded; aplikasi gagal start bila `JWT_SECRET` kosong, kurang dari 32 karakter, atau masih memakai placeholder.

## Deployment (Opsional)

Deployment online dan penggunaan Docker bersifat opsional menurut pedoman UAS. Berkas `Dockerfile` multi-stage (`node:22-alpine`, `USER node`, `HEALTHCHECK`, `scripts/docker-entrypoint.mjs` untuk inisialisasi skema SQLite saat volume `/data` masih kosong), `compose.yaml`, dan `.dockerignore` disediakan sebagai artefak opsional.

**Status Docker pada perangkat pengujian:** `NOT VERIFIED — belum dapat diuji pada lingkungan ini.` Docker Desktop dan WSL 2 tidak terpasang (`Windows 11 Home Build 26300`, `Intel Celeron N4020`, RAM `3.83 GB`, sisa disk `C:` `3.98 GB`). Pemeriksaan statis telah memastikan seluruh file sumber build tersedia di image akhir tanpa secret hardcoded.

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Melanjutkan studi kasus **Sistem Informasi Absensi Organisasi** dari Pertemuan 1–8 dengan Express.js 5, TypeScript, Prisma ORM 7, dan SQLite, serta memisahkan `src/db.ts` (akses Prisma) dari `client.ts` (contract-based OpenAPI client).
- **Alasan:** Menjaga kesinambungan proyek semester, memanfaatkan dukungan native async error Express 5, menyediakan migrasi terstruktur, dan memastikan kontrak OpenAPI 3.1 teruji terhadap respons nyata.
- **Konsekuensi atau batasan:** File SQLite lokal belum cocok untuk multi-instance hosting; rate limiter in-memory tidak dibagi antar-instance; token JWT stateless belum memiliki store pencabutan (blacklist/refresh token).
- **Perbaikan berikutnya:** Migrasi database ke PostgreSQL untuk deployment cloud, menambahkan tabel refresh token/revocation list, menambah CI workflow otomatis, serta melakukan uji runtime Docker pada mesin yang mendukung.

## Penggunaan AI

AI assistant digunakan untuk membantu menyusun kode modular, melengkapi skema OpenAPI 3.1, memperluas test suite (`node:test`), menyusun skrip uji `test:shutdown`, serta menyusun dokumentasi README berdasarkan audit kode aktual. Seluruh pernyataan dan angka pengujian pada README ini diverifikasi dari eksekusi nyata di terminal (`npm run typecheck`, `npm test`, `npm run build`, `npm run test:shutdown`, `npm run preflight`, dan `npm run client`).
