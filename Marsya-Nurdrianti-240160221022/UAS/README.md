# UAS — Sistem Informasi Absensi Mahasiswa API

**Final Project Pemrograman Backend Web Framework (Pertemuan 16)**

| Keterangan | Detail |
|---|---|
| **Nama** | Marsya Nurdrianti |
| **NIM** | `240160221022` |
| **Kelas** | SI-VA |
| **Branch** | `240160221022` |
| **Lokasi** | `Marsya-Nurdrianti-240160221022/UAS/` |

---

## 1. Deskripsi Proyek

Project backend mandiri **Sistem Informasi Absensi Mahasiswa** berbasis **Node.js 24, Express 5, TypeScript, Prisma ORM 7, dan SQLite**. Mengintegrasikan seluruh capaian praktikum P9–P15 dalam satu arsitektur berlapis yang rapi:

- **Autentikasi:** Password hashing `crypto.scrypt` (salt acak 16 byte + `timingSafeEqual`) dan **JWT HS256** (secret minimal 32 byte dari environment, default masa berlaku `15m`).
- **Otorisasi RBAC:** Tiga role uppercase (**`ADMIN`**, **`DOSEN`**, **`MAHASISWA`**) dengan pembatasan kepemilikan sesi (`DOSEN`) dan identitas pencatat dari JWT (`MAHASISWA`).
- **Konsep Sesi Absensi:** Model `User`, `SesiAbsensi`, dan `Absensi` dengan foreign key, status sesi (`DRAFT`, `OPEN`, `CLOSED`), validasi rentang waktu, dan constraint unik **`@@unique([userId, sesiAbsensiId])`** (1 mahasiswa = 1 absensi per sesi).
- **Keamanan & Ketahanan:** `helmet`, CORS allowlist, rate limiting umum & khusus auth, batas payload `100kb`, centralized error handler (`AppError` + mapping Prisma `P2002`/`P2025`/`P2003`/`P1*-P2*`), logger JSON terstruktur (`debug < info < warn < error < silent`) dengan redaksi `[REDACTED]`, `X-Request-Id`, `durationMs`, `/health`, `/ready`, preflight, dan graceful shutdown.
- **Dokumentasi API:** OpenAPI `3.1.0` pada `/openapi.json` dan Swagger UI pada `/docs` (dengan `bearerAuth`).

> **Catatan:** Docker dan deployment online bersifat opsional dan tidak disertakan.

---

## 2. Struktur Folder

```text
UAS/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.build.json
├── prisma.config.ts
├── README.md
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│       └── 20261229064448_init/migration.sql
├── scripts/
│   ├── preflight.mjs
│   └── seed.ts
├── src/
│   ├── config/ (env.ts, prisma.ts)
│   ├── errors/ (app-error.ts)
│   ├── logger/ (logger.ts)
│   ├── middlewares/ (request-context.ts, security.ts, auth.ts, error-handler.ts)
│   ├── validations/ (auth.validation.ts, absensi.validation.ts)
│   ├── services/ (token.service.ts, auth.service.ts, absensi.service.ts)
│   ├── controllers/ (auth.controller.ts, absensi.controller.ts, health.controller.ts)
│   ├── routes/ (auth.routes.ts, absensi.routes.ts, docs.routes.ts)
│   ├── docs/ (openapi.ts)
│   ├── app.ts
│   └── server.ts
└── tests/
    ├── unit/core.test.ts
    └── integration/api.test.ts
```

---

## 3. Instalasi dan Konfigurasi

Prasyarat: **Node.js `>= 22.12.0`** (diuji pada `v24.15.0`) dan **npm**.

```powershell
cd Marsya-Nurdrianti-240160221022/UAS
npm install
Copy-Item .env.example .env
```

Isi variabel penting pada `.env` (jangan pernah commit `.env`):

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Koneksi SQLite lokal, default `file:./prisma/uas.db` |
| `JWT_SECRET` | Secret acak minimal **32 byte** |
| `JWT_EXPIRES_IN` | Default `15m` |
| `PORT` | Default `3000` (`1–65535`) |
| `LOG_LEVEL` | `debug`, `info`, `warn`, `error`, atau `silent` |
| `CORS_ORIGIN` | Daftar origin dipisahkan koma |
| `SHUTDOWN_TIMEOUT_MS` | Batas waktu graceful shutdown (`1000–120000` ms) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Kredensial akun seed `ADMIN` (idempotent, tanpa password hardcoded) |
| `DOSEN_EMAIL` / `DOSEN_PASSWORD` | Kredensial akun seed `DOSEN` (idempotent, tanpa password hardcoded) |

---

## 4. Database, Build, Menjalankan, dan Testing

```powershell
npm run prisma:generate    # Generate Prisma Client ke ./generated
npm run prisma:deploy      # Terapkan migrasi yang tersedia ke SQLite
npm run seed               # Buat akun ADMIN & DOSEN dari env (idempotent)
npm run typecheck          # tsc --noEmit
npm run build              # prisma generate && tsc -p tsconfig.build.json
npm run preflight          # Validasi env (+ dist/src/server.js pada production)
npm test                   # Jalankan unit & integration test
npm start                  # Jalankan hasil build (node dist/src/server.js)
npm run dev                # Mode pengembangan (watch + experimental-strip-types)
```

---

## 5. Ringkasan Endpoint & Matriks RBAC

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/health` | Publik | Liveness probe |
| `GET` | `/ready` | Publik | Readiness probe (cek koneksi SQLite) |
| `GET` | `/openapi.json` | Publik | Dokumen OpenAPI `3.1.0` |
| `GET` | `/docs` | Publik | Swagger UI |
| `POST` | `/api/auth/register` | Publik | Registrasi akun `MAHASISWA` (menolak field `role` & unknown keys) |
| `POST` | `/api/auth/login` | Publik | Login dan penerbitan JWT HS256 |
| `GET` | `/api/auth/me` | Authenticated | Profil pengguna dari JWT |
| `GET` | `/api/users` | `ADMIN` | Daftar seluruh pengguna |
| `PATCH` | `/api/users/:id/role` | `ADMIN` | Ubah role pengguna |
| `GET` | `/api/mahasiswa` | `ADMIN`, `DOSEN` | Daftar seluruh mahasiswa |
| `GET` | `/api/sesi` | Authenticated | Daftar sesi (`ADMIN` semua, `DOSEN` miliknya, `MAHASISWA` hanya `OPEN`) |
| `GET` | `/api/sesi/:id` | Authenticated | Detail sesi sesuai kewenangan |
| `POST` | `/api/sesi` | `ADMIN`, `DOSEN` | Membuat sesi absensi (`DRAFT`/`OPEN`/`CLOSED`) |
| `PATCH` | `/api/sesi/:id` | `ADMIN`, `DOSEN` (pemilik) | Memperbarui sesi absensi |
| `DELETE` | `/api/sesi/:id` | `ADMIN` | Menghapus sesi absensi (`204`) |
| `GET` | `/api/absensi/me` | Authenticated | Riwayat absensi milik sendiri |
| `GET` | `/api/absensi` | `ADMIN`, `DOSEN` (sesi miliknya) | Daftar seluruh absensi |
| `POST` | `/api/absensi` | `MAHASISWA` | Mencatat absensi sendiri pada sesi `OPEN` (`409` bila duplikat/non-OPEN) |
| `GET` | `/api/absensi/:id` | Authenticated | Detail absensi (sesuai kepemilikan) |
| `PATCH` | `/api/absensi/:id` | `ADMIN`, `DOSEN` (pemilik sesi) | Mengubah status/keterangan absensi |
| `DELETE` | `/api/absensi/:id` | `ADMIN` | Menghapus absensi (`204`) |

Format error konsisten pada seluruh endpoint:

```json
{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Token tidak ditemukan",
  "requestId": "..."
}
```

---

## 6. Hasil Pengujian Aktual (2026-12-29)

Dijalankan pada Node.js `v24.15.0`, Prisma `7.10.1`, dan database SQLite sementara `prisma/uas-test-temp.db` (migrasi `20261229064448_init`, dihapus setelah pengujian):

| Perintah | Hasil Aktual | Status |
|---|---|---|
| `npm run typecheck` | Exit `0` (0 error TypeScript) | **PASS** |
| `npm run build` | Exit `0` (`Generated Prisma Client (7.10.1) to .\generated` + `dist/`) | **PASS** |
| `npm run preflight` (production) | Exit `0` (`Preflight berhasil (production): konfigurasi dan dist/src/server.js valid.`) | **PASS** |
| `npm run seed` (Run 1) | `seed.created` untuk `ADMIN` (id `1`) & `DOSEN` (id `2`) tanpa mencetak password | **PASS** |
| `npm run seed` (Run 2) | `seed.exists` untuk `ADMIN` & `DOSEN` (idempotent) | **PASS** |
| `npm test` | **`tests 18, pass 18, fail 0, skipped 0`** (`5563.3769ms`, mencakup unit test, integrasi RBAC, JWT expired, sesi `DRAFT`/`CLOSED`, rate limit `429`, dan persistensi restart server terpisah) | **PASS** |
| Live probe `dist/src/server.js` (`3416`) | `/health` `200`, `/ready` `200`, `/openapi.json` `200 3.1.0`, `/docs` `200 text/html`, `/api/absensi` `401 UNAUTHORIZED` dengan header & body `requestId: "uas-dist-probe"` | **PASS** |

---

## 7. Retrospektif Teknis

- **Pemisahan relasi database:** Berbeda dengan iterasi UTS/P12 yang menyimpan `nim` dan `namaMahasiswa` berulang di tabel `absensi`, UAS memisahkan `User`, `SesiAbsensi`, dan `Absensi` dengan foreign key serta `@@unique([userId, sesiAbsensiId])` sehingga integritas data dan pencegahan duplikasi terjamin di level database.
- **Pembelajaran keamanan:** Menghindari bug *double-escaped regex* yang sempat muncul di P9, memvalidasi panjang `JWT_SECRET` minimal 32 byte, melarang client mengirim `role` saat registrasi maupun `userId`/`nim` saat mencatat absensi, serta menerapkan redaksi rekursif pada logger JSON.
- **Keterbatasan yang dicatat jujur:**
  - Repository resmi dosen `https://github.com/PBWFEND/Prak-backend` tidak dapat diakses selama lingkungan pengujian sandbox ini, sehingga bobot angka rubrik penilaian bagian 21 tidak diverifikasi otomatis.
  - Uji sinyal POSIX `SIGTERM` penuh pada Windows dibatasi perilaku `libuv`; disarankan diuji secara interaktif (`Ctrl+C`) atau pada Linux/container bila diperlukan.
  - Muncul deprecation warning minor dari `express-rate-limit` (default export vs named export `{ rateLimit }`), tidak memengaruhi fungsionalitas.

---

## 8. Pernyataan Penggunaan AI

Pengerjaan proyek UAS ini dibantu oleh asisten AI dalam perancangan struktur folder, penulisan kode backend, pembuatan skrip pengujian otomatis, serta penyusunan dokumentasi README. seluruh hasil telah diverifikasi melalui eksekusi aktual `typecheck`, `build`, `preflight`, `seed`, `npm test` (`18/18 PASS`), dan probe live server hasil build (`dist/src/server.js`).
