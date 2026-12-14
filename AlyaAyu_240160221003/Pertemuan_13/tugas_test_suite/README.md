# Tugas Test Suite Endpoint Utama — Sistem Informasi Perpustakaan (Pertemuan 13)

- **Nama:** Alya Ayu Meysha
- **NIM:** `240160221003`
- **Kelas:** SI-VA

---

## Ringkasan Test Suite & Perubahan dari Pertemuan 12

1. **Pemisahan Ekspor `app` ([`app.ts`](app.ts)) dan `server.ts` ([`server.ts`](server.ts)):** `app` dapat diuji langsung melalui port sementara `0` (`127.0.0.1`) pada test integrasi tanpa bentrok port tetap `3013`.
2. **Pemisahan Fungsi Validasi Murni (`src/validation/`):**
   - [`src/validation/auth.validation.ts`](src/validation/auth.validation.ts): `bacaKredensial`
   - [`src/validation/buku.validation.ts`](src/validation/buku.validation.ts): `bacaIdBuku`, `validasiCreateBuku`, `validasiUpdateBuku`
   - [`src/validation/anggota.validation.ts`](src/validation/anggota.validation.ts): `bacaIdAnggota`, `validasiAnggota`
3. **Test Suite Otomatis (`node:test` + `node:assert/strict`):**
   - **Unit Test ([`tests/unit/validasi.test.ts`](tests/unit/validasi.test.ts), [`tests/unit/security-errors.test.ts`](tests/unit/security-errors.test.ts)):** menguji validasi input auth/buku/anggota, hashing `scrypt`, JWT `HS256`, seluruh kode `AppError`, serta pemetaan `errorHandler` termasuk `P2002` (`409 CONFLICT`) dan `P2025` (`404 NOT_FOUND`).
   - **Integration Test Kontrak HTTP ([`tests/integration/http-contract.test.ts`](tests/integration/http-contract.test.ts)):** menguji endpoint `/health`, `/tidak-ada` (`404` + korelasi `X-Request-Id` dan `requestId`), `/auth/register`, `/auth/login`, `/protected/me`, `/protected/pengguna`, `/buku`, dan `/anggota` untuk kasus positif, validasi negatif (`400` + `details`), JSON rusak (`400`), autentikasi (`401`), dan otorisasi RBAC (`403`).
   - **Integration Test Database ([`tests/integration/db-endpoints.test.ts`](tests/integration/db-endpoints.test.ts)):** menguji jalur lengkap Prisma/SQLite pada `/auth/register` (`201` & `409`), `/auth/login` (`200`), `/buku` (`POST` `201`, `GET/:id` `200`/`404`, `DELETE/:id` `204`/`404`), dan `/anggota` (`201` & `409` NIM duplikat) dengan `beforeEach` isolasi tabel.
4. **Koleksi Postman ([`postman/`](postman/perpustakaan.postman_collection.json)):**
   - Koleksi [`perpustakaan.postman_collection.json`](postman/perpustakaan.postman_collection.json) dan environment [`perpustakaan.postman_environment.json`](postman/perpustakaan.postman_environment.json) berisi request berulang dengan `pm.test` assertion.

---

## Cara Menjalankan Pengujian

```bash
npm install
cp .env.example .env
# Isi JWT_SECRET minimal 32 byte acak pada .env
npx prisma generate
npx prisma migrate deploy

# Pemeriksaan tipe TypeScript
npm run typecheck

# Seluruh test unit (tanpa database / HTTP)
npm run test:unit

# Test integrasi kontrak HTTP (port 0, non-DB)
npm run test:contract

# Seluruh test suite (unit + kontrak HTTP + integrasi database)
npm test

# Koleksi Postman via Newman (pastikan server `npm start` berjalan di port 3013)
npm run test:postman
```

> **Catatan Windows / Node v24 (`better-sqlite3`):** `@prisma/adapter-better-sqlite3` memakai `better-sqlite3@12.11.1` yang menyediakan *prebuilt binary* resmi untuk Windows x64 Node v24 (`ABI 137`), sedangkan `better-sqlite3@13.2.0` (top-level `package.json`) belum menyediakan tarball *prebuilt* `node-v137-win32-x64` di GitHub sehingga `npm install` tanpa Visual Studio C++ Build Tools bisa gagal pada langkah build top-level. Solusi resmi tanpa mengubah arsitektur Prisma/SQLite:
> ```bash
> npm install --ignore-scripts
> cmd /c "cd node_modules\@prisma\adapter-better-sqlite3\node_modules\better-sqlite3 && npx --no-install prebuild-install"
> ```

---

## Daftar Endpoint yang Diuji & Hasil Teramati

| Cakupan | Jumlah Kasus | Hasil Teramati |
|:--------|:------------:|:---------------|
| `npm run typecheck` (`tsc --noEmit`) | - | **PASS** (`exit code 0`) |
| `npm run test:unit` (`validasi.test.ts`, `security-errors.test.ts`) | `14` test (`5` suite) | **PASS** (`pass 14, fail 0`) |
| `npm run test:contract` (`http-contract.test.ts`) | `10` test (`4` suite) | **PASS** (`pass 10, fail 0`) |
| `npm test` (seluruh suite termasuk `db-endpoints.test.ts`) | `27` test (`10` suite) | **PASS** (`pass 27, fail 0`) |

### Contoh Keluaran `npm test`

```text
> node --experimental-strip-types --test tests/unit/validasi.test.ts tests/unit/security-errors.test.ts tests/integration/http-contract.test.ts tests/integration/db-endpoints.test.ts

▶ Integrasi Database — Endpoint Utama (/auth, /buku, /anggota)
  ✔ POST /auth/register & POST /auth/login sukses, dan register email sama mengembalikan 409 CONFLICT
  ✔ POST /buku, GET /buku/:id (200 & 404), dan DELETE /buku/:id (204 & 404) deterministik
  ✔ POST /anggota membuat data dan menolak NIM duplikat dengan 409 CONFLICT
▶ Endpoint kesehatan dan kontrak requestId
  ✔ GET /health mengembalikan 200 beserta header X-Request-Id UUID
  ✔ GET /tidak-ada mengembalikan 404 NOT_FOUND dan requestId sama dengan header
▶ Endpoint /auth — kontrak validasi negatif dan parser JSON
  ✔ POST /auth/register menolak payload tidak valid dan role publik dengan 400 + details
  ✔ POST /auth/login menolak JSON rusak dengan 400 VALIDATION_ERROR
▶ Endpoint /protected — otentikasi JWT dan otorisasi RBAC
  ✔ GET /protected/me menolak request tanpa token (401 UNAUTHORIZED)
  ✔ GET /protected/pengguna menolak role mahasiswa (403 FORBIDDEN)
▶ Endpoint /buku dan /anggota — guard validasi & RBAC
  ✔ GET /buku?minStok=abc menolak query tidak valid (400 VALIDATION_ERROR)
  ✔ GET /buku/abc menolak parameter id non-numerik (400 VALIDATION_ERROR)
  ✔ POST /buku menolak role mahasiswa (403) dan menolak body kosong dari dosen (400 + details)
  ✔ POST /anggota menolak tanpa token (401), role mahasiswa (403), dan field asing (400)
▶ Keamanan Password (scrypt) & JWT & Error Handler & Validasi Unit (14 test)
  ✔ seluruh unit test lulus

ℹ tests 27
ℹ suites 10
ℹ pass 27
ℹ fail 0
```
