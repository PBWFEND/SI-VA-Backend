# Final Project UAS — REST API Manajemen Data Mahasiswa

> [!IMPORTANT]
> **Catatan Lokasi Pengumpulan:** Sesuai keputusan pemilik repository, folder project UAS ini berada di `Faishal_Rizky_Fadhilah_240160221013/UAS/` (di dalam folder mahasiswa). Template resmi dosen menetapkan folder `UAS/` langsung di root repository. Perbedaan lokasi ini dicatat secara terbuka agar dapat dipertimbangkan secara administratif sebelum pengumpulan akhir.

## 1. Identitas Mahasiswa

| Keterangan | Detail |
| --- | --- |
| **Nama Lengkap** | Faishal Rizky Fadhilah |
| **NIM** | `240160221013` |
| **Kelas** | SI-VA |
| **Mata Kuliah** | Praktikum Backend (`SI-VA-Backend`) |
| **Branch Git** | `240160221013` |
| **Lokasi Project** | `Faishal_Rizky_Fadhilah_240160221013/UAS/` |

---

## 2. Deskripsi Aplikasi

Aplikasi ini adalah **REST API Manajemen Data Mahasiswa** mandiri (*standalone*) yang merupakan pengembangan lanjutan dari mini project UTS Pertemuan 8 dan implementasi Authentication Pertemuan 9, dengan penambahan fitur JWT & RBAC (Pertemuan 10), keamanan API (Pertemuan 11), ketahanan operasional (Pertemuan 12), test suite otomatis (Pertemuan 13), dokumentasi OpenAPI 3.1 (Pertemuan 14), serta build produksi siap jalan (Pertemuan 15).

Seluruh kode sumber, konfigurasi, migrasi database, dokumentasi, dan pengujian berada langsung di dalam folder `UAS/` tanpa ketergantungan impor ke folder lain.

---

## 3. Arsitektur Aplikasi

```mermaid
flowchart LR
    Client["Client (HTTP / JSON)"] --> RC["Request Context<br/>(X-Request-Id & JSON Log)"]
    RC --> SEC["Security Middleware<br/>(Headers, CORS, Rate Limit, 10kb Limit)"]
    SEC --> R1["/health & /ready"]
    SEC --> R2["/openapi.yaml & /docs"]
    SEC --> R3["/api/auth<br/>(register, login)"]
    SEC --> AUTH["Auth & RBAC<br/>(requireAuth, requireRole)"]
    AUTH --> R4["/api/mahasiswa<br/>(CRUD + Filter)"]
    R3 --> SVC["Services<br/>(auth, token, mahasiswa)"]
    R4 --> SVC
    SVC --> DB[("SQLite<br/>(Prisma ORM v7)")]
    R3 --> ERR["Centralized Error Handler"]
    R4 --> ERR
    AUTH --> ERR
```

### Struktur Direktori

```text
UAS/
├── .env.example
├── .gitignore
├── app.ts
├── server.ts
├── package.json
├── package-lock.json
├── prisma.config.ts
├── tsconfig.json
├── tsconfig.build.json
├── README.md
├── docs/
│   └── openapi.yaml
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20261230090000_init_uas/
│           └── migration.sql
├── src/
│   ├── config/
│   │   ├── client.ts
│   │   └── env.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── mahasiswa.controller.ts
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-handler.ts
│   ├── logger/
│   │   └── logger.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── request-context.middleware.ts
│   │   └── security.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── mahasiswa.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── mahasiswa.service.ts
│   │   └── token.service.ts
│   └── validation/
│       └── schemas.ts
└── tests/
    ├── integration/
    │   └── api.test.ts
    └── unit/
        ├── security-token.test.ts
        └── validation.test.ts
```

---

## 4. Teknologi & Dependensi

- **Runtime:** Node.js `>= 22.12.0` (diverifikasi dengan Node.js `v26.9.0`)
- **Framework HTTP:** Express `^5.3.0`
- **Bahasa:** TypeScript `^7.0.2` (`strict: true`)
- **ORM & Database:** Prisma `^7.10.1` + `@prisma/adapter-better-sqlite3` + SQLite (`better-sqlite3`)
- **Autentikasi & Kriptografi:** `node:crypto` (`scrypt`, `randomBytes`, `timingSafeEqual`, HMAC-SHA256 JWT)
- **Pengujian:** Built-in `node:test` + `node:assert/strict`
- **Konfigurasi Environment:** `dotenv`

---

## 5. Konfigurasi Environment

Salin `.env.example` menjadi `.env` sebelum menjalankan aplikasi. **Jangan pernah meng-commit file `.env`.**

| Variabel | Wajib | Default | Keterangan |
| --- | --- | --- | --- |
| `NODE_ENV` | Tidak | `development` | `development`, `test`, atau `production` |
| `PORT` | Tidak | `3000` | Port HTTP server (`1..65535`) |
| `DATABASE_URL` | Tidak | `file:./prisma/dev.db` | Lokasi file database SQLite |
| `JWT_SECRET` | **Ya** | — | Secret penandatangan JWT HS256 (minimal 16 karakter) |
| `JWT_EXPIRES_IN` | Tidak | `900` | Masa berlaku access token dalam detik |
| `CORS_ORIGIN` | Tidak | `http://localhost:5173` | Daftar origin yang diizinkan (dipisahkan koma) |
| `LOG_LEVEL` | Tidak | `info` | `debug`, `info`, `warn`, atau `error` |
| `SHUTDOWN_TIMEOUT_MS` | Tidak | `5000` | Batas waktu graceful shutdown dalam milidetik |

Validasi seluruh variabel dilakukan sekaligus saat startup oleh `loadConfig()` pada `src/config/env.ts`.

---

## 6. Cara Menjalankan Aplikasi

```bash
# 1. Masuk ke folder UAS
cd Faishal_Rizky_Fadhilah_240160221013/UAS

# 2. Instal dependensi
npm install

# 3. Siapkan environment lokal (isi JWT_SECRET dengan nilai acak minimal 16 karakter)
cp .env.example .env

# 4. Generate Prisma Client dan terapkan migrasi database SQLite
npm run prisma:generate
npm run prisma:migrate

# 5. Pemeriksaan tipe & build produksi
npm run typecheck
npm run build

# 6. Jalankan server produksi (dist/server.js)
npm start
```

Untuk mode pengembangan dengan watch:

```bash
npm run dev
```

Untuk menjalankan seluruh unit test dan integration test:

```bash
npm test
```

---

## 7. Daftar Endpoint API

| Method | Path | Akses | Deskripsi | Status Sukses |
| --- | --- | --- | --- | --- |
| `GET` | `/` | Publik | Metadata layanan API | `200` |
| `GET` | `/health` | Publik | Liveness check | `200` |
| `GET` | `/ready` | Publik | Readiness check (cek koneksi SQLite `SELECT 1`) | `200` / `503` |
| `GET` | `/openapi.yaml` | Publik | Spesifikasi OpenAPI 3.1 (YAML) | `200` |
| `GET` | `/docs` | Publik | Halaman HTML ringkasan dokumentasi API | `200` |
| `POST` | `/api/auth/register` | Publik | Registrasi pengguna baru (`user`/`staf`/`admin`) | `201` |
| `POST` | `/api/auth/login` | Publik | Login dan penerbitan JWT Bearer token | `200` |
| `GET` | `/api/mahasiswa` | Auth (semua role) | Daftar mahasiswa (filter opsional `prodi`, `angkatan`) | `200` |
| `GET` | `/api/mahasiswa/:nim` | Auth (semua role) | Detail mahasiswa berdasarkan NIM 12 digit | `200` |
| `POST` | `/api/mahasiswa` | `admin`, `staf` | Tambah data mahasiswa baru | `201` |
| `PATCH` | `/api/mahasiswa/:nim` | `admin`, `staf` | Perbarui sebagian data mahasiswa (`nim` tidak dapat diubah) | `200` |
| `DELETE` | `/api/mahasiswa/:nim` | `admin` | Hapus data mahasiswa berdasarkan NIM | `204` |

### Contoh Request & Response

**Register (`POST /api/auth/register`)**

```json
{
  "nama": "Faishal Rizky Fadhilah",
  "email": "faishal@example.com",
  "nim": "240160221013",
  "password": "password123",
  "role": "staf"
}
```

Response (`201 Created` — tanpa `password` atau `passwordHash`):

```json
{
  "success": true,
  "message": "Akun berhasil dibuat",
  "data": {
    "id": 1,
    "nama": "Faishal Rizky Fadhilah",
    "email": "faishal@example.com",
    "nim": "240160221013",
    "role": "staf",
    "createdAt": "2026-12-30T08:47:00.000Z"
  }
}
```

**Format Error Konsisten (Error Handler Terpusat)**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validasi registrasi gagal",
  "details": [
    "Field 'nim' wajib berupa string tepat 12 digit angka"
  ],
  "requestId": "18dd5ce4-af9a-4409-b7fa-e358843700dd"
}
```

Kode error yang ditangani: `VALIDATION_ERROR` (`400`), `UNAUTHORIZED` (`401`), `FORBIDDEN` (`403`), `NOT_FOUND` (`404`), `CONFLICT` (`409`), `PAYLOAD_TOO_LARGE` (`413`), `RATE_LIMIT_EXCEEDED` (`429`), dan `INTERNAL` (`500`).

---

## 8. Keamanan & Ketahanan Operasional

- **Password Hashing:** `scrypt` dengan salt acak 16 byte per password (`scrypt$<salt-hex>$<key-hex>`) dan verifikasi constant-time `timingSafeEqual`.
- **Anti-Enumerasi Login:** Pesan error `401` identik untuk email tidak ditemukan maupun password salah.
- **JWT HS256 & RBAC:** Token ditandatangani dengan `HMAC-SHA256` menggunakan `JWT_SECRET` dari environment; klaim `role` divalidasi oleh middleware `requireAuth` dan `requireRole`.
- **Security Headers & Hardening:** `x-powered-by` dinonaktifkan, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `X-DNS-Prefetch-Control: off`, `Content-Security-Policy: default-src 'self'`.
- **CORS Selektif:** Hanya origin pada `CORS_ORIGIN` yang diberi header CORS.
- **Rate Limiting & Payload Limit:** In-memory rate limiter (default 120 req/60 detik, status `429`) dan batas JSON body `10kb` (status `413`).
- **Structured Logging & Redaction:** Log JSON terstruktur menyertakan `requestId` dan menyamarkan otomatis field sensitif (`password`, `passwordHash`, `token`, `accessToken`, `authorization`, `jwt_secret`, `secret`) menjadi `[REDACTED]`.
- **Graceful Shutdown:** Menangani `SIGINT` dan `SIGTERM` dengan menutup HTTP server dan koneksi Prisma (`prisma.$disconnect()`) dengan batas waktu `SHUTDOWN_TIMEOUT_MS`.

---

## 9. Hasil Verifikasi Aktual

Seluruh perintah berikut telah dijalankan secara langsung pada folder `Faishal_Rizky_Fadhilah_240160221013/UAS/`:

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| Prisma Client | `npx prisma generate` | **PASS** — Prisma Client `7.10.1` digenerate ke `generated/prisma` |
| Migrasi Database | `npx prisma migrate deploy` | **PASS** — Migrasi `20261230090000_init_uas` berhasil diterapkan ke `prisma/dev.db` |
| Type Checking | `npm run typecheck` | **PASS** — `tsc --noEmit` keluar dengan kode `0` (0 error) |
| Build Produksi | `npm run build` | **PASS** — `tsc -p tsconfig.build.json` menghasilkan `dist/server.js` |
| Test Suite | `npm test` | **PASS** — **16/16 lulus** (`0` gagal, durasi ~6,05 detik), mencakup unit test validasi/config/redaction/hashing/JWT serta integration test API, RBAC, dan persistensi data lintas restart server |
| Smoke Test Server | `node dist/server.js` | **PASS** — `GET /`, `/health`, `/ready`, `/openapi.yaml`, dan `/docs` seluruhnya mengembalikan HTTP `200` dengan header `Content-Type` sesuai dan log JSON terstruktur |

---

## 10. Checklist 9 Kriteria Wajib UAS

- [x] `npm run build` menghasilkan `dist/server.js` dan `npm start` menjalankannya.
- [x] Minimum 3 endpoint baca/tulis utama tersedia (total 12 endpoint).
- [x] Persistensi database SQLite nyata (diverifikasi lintas stop & restart server di `tests/integration/api.test.ts`).
- [x] Validasi input mengembalikan HTTP `400` dengan `code`, `message`, dan `details`.
- [x] Error handler terpusat dengan format JSON konsisten dan `requestId`.
- [x] Unit test dan integration test (`npm test`) lulus 100% (`16/16`).
- [x] `npm run typecheck` lulus tanpa error.
- [x] Seluruh konfigurasi diambil dari environment (`.env.example` tersedia; `.env`, `node_modules/`, `dist/`, `generated/`, `*.db` diabaikan `.gitignore`).
- [x] `README.md` lengkap dan spesifikasi OpenAPI 3.1 akurat tersedia di `docs/openapi.yaml`.

---

## 11. Catatan Penggunaan AI

Pengerjaan dokumentasi, perapian struktur proyek, penulisan pengujian otomatis, dan verifikasi teknis dibantu oleh asisten AI (Antigravity). Seluruh kode, migrasi, build, test suite, dan smoke test server produksi telah dieksekusi dan diverifikasi langsung pada lingkungan lokal mahasiswa.
