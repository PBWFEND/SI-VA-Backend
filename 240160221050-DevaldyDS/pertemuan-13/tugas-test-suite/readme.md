# Pertemuan 13 — Pengujian REST API (Test Suite Endpoint Utama)

Repository ini merupakan pengembangan lanjutan dari mini project **REST API Manajemen Buku** (Pertemuan 8–12) pada mata kuliah Praktikum Pemrograman Berbasis Web Backend.

Seluruh fitur keamanan (Pertemuan 11) dan ketahanan operasional (Pertemuan 12) tetap dipertahankan, lalu dilengkapi dengan **test suite otomatis** menggunakan test runner bawaan Node.js (`node:test`) dan `node:assert/strict` untuk menguji fungsi validasi secara terpisah (unit test) serta menguji alur HTTP, autentikasi, otorisasi, database, dan kontrak response (integration test).

## 1. Identitas Proyek

| Keterangan         | Detail                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------ |
| Nama Proyek        | REST API Manajemen Buku                                                                    |
| Pertemuan          | 13 — Pengujian REST API (Test Suite)                                                       |
| Mata Kuliah        | Praktikum Pemrograman Berbasis Web Backend                                                 |
| Nama               | Devaldy Dzikri Syach Mas'ud                                                                |
| NIM                | 240160221050                                                                               |
| Kelas / Repository | SI-VA / `SI-VA-Backend`                                                                    |
| Lokasi Folder      | `240160221050-DevaldyDS/pertemuan-13/tugas-test-suite`                                     |
| Stack              | Node.js, Express.js 5, TypeScript, Prisma ORM 6, SQLite, `node:test`, `node:assert/strict` |

## 2. Perubahan Utama dari Pertemuan 12

Tidak ada dependency npm baru dan tidak ada perubahan pada `prisma/schema.prisma`.

**File baru (3 file):**

- `src/validation/buku.validation.ts` — mengekstrak fungsi validasi murni (`validasiDataBuku`, `validasiUpdateBuku`, `validasiFilterBuku`, `validasiIdBuku`, dan batas `MAX_INT32`) agar dapat diuji tanpa server maupun database.
- `tests/unit/validasi.test.ts` — 4 suite (16 test) untuk menguji aturan validasi buku secara terisolasi.
- `tests/integration/buku.test.ts` — 5 suite (26 test) untuk menguji endpoint HTTP dengan `app.listen(0, "127.0.0.1")` dan database SQLite terisolasi `prisma/test.db`.

**File yang diperbarui (8 file):**

- `package.json` — menambahkan skrip `"typecheck"` (`tsc --noEmit`) dan `"test"` (`node --import tsx --test ...`).
- `src/config/env.ts` — menambahkan variabel opsional `POST_BUKU_RATE_LIMIT` (default `3`) dan `AUTH_RATE_LIMIT` (default `10`).
- `src/middleware/rate-limit.middleware.ts` — membaca batas rate limit dari `konfigurasi` agar test integrasi dapat menaikkan batas tanpa mengganggu default produksi.
- `src/middleware/validation.middleware.ts` — mengarahkan validasi buku ke `src/validation/buku.validation.ts` (validasi `/auth/*` tetap memakai `express-validator`).
- `src/routes/buku.routes.ts` — menghapus `handleValidationErrors` pada route `/buku` karena validasi buku langsung meneruskan `AppError`.
- `src/controller/buku.controller.ts` — menambahkan `requestId` pada response sukses JSON (`GET`, `POST`, `PATCH`) dan memakai `validasiFilterBuku`/`validasiIdBuku`.
- `src/auth/auth.controller.ts` — menambahkan `requestId` pada response sukses JSON `/auth/register` dan `/auth/login`.
- `app.ts` — menambahkan `requestId` pada response sukses `GET /health`.

## 3. Lapisan Pengujian yang Diterapkan

| Lapisan          | Lokasi Berkas                    | Cakupan                                                                                                                                            | Jumlah               |
| ---------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Unit test        | `tests/unit/validasi.test.ts`    | `validasiDataBuku`, `validasiUpdateBuku`, `validasiFilterBuku`, `validasiIdBuku`                                                                   | 4 suite, 16 test     |
| Integration test | `tests/integration/buku.test.ts` | `/health`, route tidak dikenal, `/auth/register`, `/auth/login`, `GET /buku`, `GET /buku/:id`, `POST /buku`, `PATCH /buku/:id`, `DELETE /buku/:id` | 5 suite, 26 test     |
| **Total**        | —                                | —                                                                                                                                                  | **9 suite, 42 test** |

### Catatan Teknis Test Runner & Isolasi

- Perintah `npm test` menggunakan `node --import tsx --test` (bukan `--experimental-strip-types`) karena proyek memakai konfigurasi TypeScript `module: "NodeNext"` dengan import relatif berakhiran `.js`.
- Test integrasi menjalankan `app` pada port `0` (`127.0.0.1`) agar tidak bentrok dengan port tetap, lalu menutup server dan memutus koneksi Prisma pada `after()`.
- Database khusus pengujian (`prisma/test.db`) dibuat ulang lewat `npx prisma migrate deploy` pada `before()`, dikosongkan (`buku.deleteMany()` & `user.deleteMany()`) serta diisi ulang akun `admin` dan `mahasiswa` pada setiap `beforeEach()`, lalu dihapus pada `after()`.
- Batas `POST_BUKU_RATE_LIMIT` dan `AUTH_RATE_LIMIT` dinaikkan menjadi `100` khusus di lingkungan test agar skenario beruntun pada `/buku` dan `/auth` tidak terpotong `429`.

## 4. Daftar Endpoint dan Skenario yang Diuji

| Endpoint                           | Kasus Positif                                          | Kasus Negatif                                                                                                                                                                              | Kontrak yang Diperiksa                                      |
| ---------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `GET /health`                      | `200` (`success: true`)                                | —                                                                                                                                                                                          | Header `X-Request-Id` = `body.requestId` (UUID)             |
| Route tidak dikenal (`/tidak-ada`) | —                                                      | `404 NOT_FOUND`                                                                                                                                                                            | `success`, `code`, `requestId`                              |
| `POST /auth/register`              | `201` (role default `mahasiswa`, tanpa `passwordHash`) | `409 CONFLICT` (email duplikat), `400 VALIDATION_ERROR` (input tidak valid)                                                                                                                | `status`, `success`, `code`, `details`, `requestId`         |
| `POST /auth/login`                 | `200` (`accessToken` + user tanpa `passwordHash`)      | `401 UNAUTHORIZED` (password salah)                                                                                                                                                        | `status`, `success`, `code`, `requestId`                    |
| `GET /buku`                        | `200` (filter `?minStok=3`)                            | `401 UNAUTHORIZED` (tanpa token), `400 VALIDATION_ERROR` (`minStok=abc`)                                                                                                                   | `status`, `success`, `data`, `code`, `details`, `requestId` |
| `GET /buku/:id`                    | `200` (detail buku)                                    | `400 VALIDATION_ERROR` (`id=abc`), `404 NOT_FOUND` (`id=999`)                                                                                                                              | `status`, `success`, `data`, `code`, `requestId`            |
| `POST /buku`                       | `201` (trim spasi), `201` (`stok: 0` uji regresi)      | `403 FORBIDDEN` (role `mahasiswa`), `400 VALIDATION_ERROR` (4 field gagal), `409 CONFLICT` (Prisma `P2002`), `400 VALIDATION_ERROR` (JSON rusak), `413 VALIDATION_ERROR` (payload > 10 KB) | `status`, `success`, `data`, `code`, `details`, `requestId` |
| `PATCH /buku/:id`                  | `200` (update sebagian field)                          | `400 VALIDATION_ERROR` (body kosong), `404 NOT_FOUND` (Prisma `P2025`)                                                                                                                     | `status`, `success`, `data`, `code`, `requestId`            |
| `DELETE /buku/:id`                 | `204` (data terhapus saat dicek ulang -> `404`)        | `403 FORBIDDEN` (role `mahasiswa`), `404 NOT_FOUND` (Prisma `P2025`)                                                                                                                       | `status`, header `X-Request-Id`, `code`, `requestId`        |

## 5. Cara Menjalankan Proyek dan Pengujian

Masuk ke folder proyek di repository `SI-VA-Backend`:

```powershell
cd 240160221050-DevaldyDS/pertemuan-13/tugas-test-suite
npm install
npx prisma generate
```

_(Untuk menjalankan server secara manual dengan `npm start` / `npm run dev`, salin `.env.example` menjadi `.env`, isi `JWT_SECRET` minimal 32 karakter, lalu jalankan `npx prisma migrate dev`. Untuk menjalankan `npm test`, file `.env` tidak wajib ada karena environment test diatur langsung di `tests/integration/buku.test.ts`.)_

Jalankan pengecekan tipe dan seluruh test suite:

```powershell
npm run typecheck
npm test
```

## 6. Hasil Verifikasi & Uji Determinisme

### 6.1 Pengecekan Tipe

```powershell
npm run typecheck
```

Tidak menghasilkan error TypeScript.

### 6.2 Pengulangan Test Suite (Determinisme)

Menjalankan `npm test` dua kali berturut-turut menghasilkan jumlah suite dan test yang konsisten karena `beforeEach()` selalu mengosongkan tabel `buku` dan `users` lalu membuat ulang data awal.

### 6.3 Ringkasan Keluaran `npm test`

_(Tempel keluaran asli dari terminal setelah menjalankan `npm test`.)_

```text
ℹ tests 42
ℹ suites 9
ℹ pass 42
ℹ fail 0
```

### 6.4 Batasan Pengujian

- Belum mencakup pengujian beban (load testing), pengukuran code coverage, dan rate limiting `429` pada suite otomatis (batas dinaikkan agar test integrasi tidak terpotong).
- Belum menggunakan koleksi Postman/Newman pada folder ini; seluruh pengujian dijalankan melalui `node:test`.

## 7. Pengelolaan Keamanan Repository

Pastikan file dan folder berikut **tidak** ikut di-commit ke GitHub:

- `node_modules/`
- `.env`
- `prisma/dev.db`, `prisma/test.db` (serta `*.db`, `*.db-journal`)
- `prisma/generated/`
- `dist/`

## 8. Pemanfaatan AI sebagai Coding Assistant

Google Gemini digunakan sebagai asisten dalam pengerjaan tugas ini untuk:

1. Membantu merancang pemisahan fungsi validasi murni (`src/validation/buku.validation.ts`) agar dapat diuji sebagai unit test tanpa server dan database.
2. Menyusun skenario kasus positif dan negatif beserta assertion kontrak (`status`, `success`, `code`, `details`, dan korelasi `X-Request-Id`/`requestId`) pada `tests/unit/validasi.test.ts` dan `tests/integration/buku.test.ts`.
3. Menyusun struktur dokumentasi `readme.md` Pertemuan 13.

Seluruh hasil tetap diverifikasi secara langsung dengan menjalankan `npm run typecheck` dan `npm test` di terminal lokal sebelum dikirim.

---
