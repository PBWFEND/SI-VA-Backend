# Sistem Informasi Perpustakaan — Tugas Dokumentasi API OpenAPI 3.1 (Pertemuan 14)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Kelas:** SI-VA
- **Mata Kuliah:** Praktikum Backend Web Framework

---

## 1. Tujuan Pengerjaan

Mengembangkan mini project **Sistem Informasi Perpustakaan** dari Pertemuan 13 dengan kontrak API **OpenAPI 3.1** yang menjadi sumber kebenaran tunggal untuk:

1. Spesifikasi JSON mesin-baca (`GET /openapi.json`).
2. Halaman dokumentasi HTML browser (`GET /docs`).
3. Client integrasi berbasis `fetch` (`client-api.ts`) yang memverifikasi status HTTP dan skema response sebelum memakai data.
4. Test unit dokumen/skema serta test integrasi kontrak server–client.

---

## 2. Hubungan dengan Mini Project Sebelumnya

Project ini adalah kelanjutan langsung dari `Pertemuan_13/tugas_test_suite/`:

- **Pertemuan 8–11:** Arsitektur Express + Prisma ORM + SQLite (`Buku`, `Anggota`, `Pengguna`), autentikasi `scrypt` + JWT, dan RBAC (`mahasiswa`, `dosen`, `staf`).
- **Pertemuan 12:** Request ID (`X-Request-Id`), JSON structured logger, Helmet, CORS terbatas, rate limiter, dan `errorHandler` terpusat (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL`).
- **Pertemuan 13:** Test suite unit + HTTP contract + integrasi database (`27` kasus uji).
- **Pertemuan 14:** Seluruh 13 path dan 19 operasi aktual dari backend tersebut didokumentasikan dalam `src/docs/openapi.ts`, disajikan melalui `src/routes/docs.routes.ts`, diuji pada `tests/unit/dokumen.test.ts` serta `tests/integration/openapi-client.test.ts`, dan dikonsumsi oleh `client-api.ts` (tanpa menghapus ataupun melemahkan 27 test Pertemuan 13).

---

## 3. Struktur Folder

```text
tugas-dokumentasi-api/
├── .env.example
├── .gitignore
├── app.ts
├── client.ts                          # Singleton PrismaClient + SQLite adapter
├── client-api.ts                      # Client HTTP fetch berbasis kontrak /openapi.json
├── package.json
├── package-lock.json
├── prisma.config.ts
├── server.ts
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── postman/
│   ├── perpustakaan.postman_collection.json
│   └── perpustakaan.postman_environment.json
├── src/
│   ├── config/env.ts
│   ├── controller/
│   ├── docs/
│   │   ├── halaman.ts                 # Pembentuk HTML /docs dari dokumenOpenAPI
│   │   ├── openapi.ts                 # Dokumen kontrak tunggal OpenAPI 3.1.0
│   │   └── skema.ts                   # Pemeriksa skema JSON ringan ($ref, required, bounds)
│   ├── errors/
│   ├── logger/
│   ├── middleware/
│   ├── routes/
│   │   ├── docs.routes.ts             # GET /openapi.json dan GET /docs (Cache-Control: no-store)
│   │   └── ...
│   ├── service/
│   └── validation/
└── tests/
    ├── helpers.ts
    ├── unit/
    │   ├── validasi.test.ts
    │   ├── security-errors.test.ts
    │   └── dokumen.test.ts            # Baru: struktur OpenAPI 3.1, $ref, contoh, dan cocokSkema
    └── integration/
        ├── http-contract.test.ts
        ├── db-endpoints.test.ts
        └── openapi-client.test.ts     # Baru: /openapi.json, /docs, kesesuaian skema & client
```

---

## 4. Teknologi yang Digunakan

- **Runtime:** Node.js v24 (`--experimental-strip-types`)
- **Framework:** Express 5.3.0
- **Database & ORM:** SQLite + Prisma 7.10.1 (`@prisma/adapter-better-sqlite3` dengan `better-sqlite3@12.11.1`)
- **Keamanan:** `helmet`, `cors`, `express-rate-limit`, `jsonwebtoken`, `node:crypto` (`scrypt`)
- **Dokumentasi & Validasi Kontrak:** OpenAPI 3.1.0 (`src/docs/openapi.ts`, `src/docs/skema.ts`, `src/docs/halaman.ts`)
- **Pengujian:** `node:test`, `node:assert/strict`, `fetch`

---

## 5. Cara Instalasi dan Menjalankan Server

Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET` minimal 32 byte acak:

```env
NODE_ENV=development
PORT=3014
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=info
JWT_SECRET="isi-dengan-secret-acak-minimal-32-byte"
JWT_EXPIRES_IN="15m"
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
RATE_LIMIT_WINDOW_MS=15000
RATE_LIMIT_MAX=20
AUTH_RATE_LIMIT_MAX=10
```

Pada **Windows Node.js v24** tanpa Visual Studio C++ Build Tools, instalasi menggunakan `--ignore-scripts` lalu memasang prebuilt binary untuk `better-sqlite3@12.11.1` nested di `@prisma/adapter-better-sqlite3`:

```powershell
npm ci --ignore-scripts
Push-Location node_modules\@prisma\adapter-better-sqlite3\node_modules\better-sqlite3
..\..\..\..\.bin\prebuild-install.cmd --tag-prefix=v
Pop-Location
npx --no-install prisma generate
npx --no-install prisma migrate deploy
```

Menjalankan server (port default `3014`):

```powershell
npm start
```

---

## 6. Membuka Dokumentasi `/openapi.json` dan `/docs`

Setelah server berjalan di `http://localhost:3014`:

- **Kontrak OpenAPI JSON:** `http://localhost:3014/openapi.json` (`Cache-Control: no-store`)
- **Dokumentasi HTML Browser:** `http://localhost:3014/docs` (`Cache-Control: no-store`)

Seluruh 13 path API (`/`, `/health`, `/api/health`, `/openapi.json`, `/docs`, `/auth/register`, `/auth/login`, `/protected/me`, `/protected/pengguna`, `/buku`, `/buku/{id}`, `/anggota`, `/anggota/{id}`) beserta `components.schemas`, `$ref`, `securitySchemes.bearerAuth`, dan `ResponsError` dibaca dari satu sumber `dokumenOpenAPI`.

---

## 7. Menjalankan Client Berbasis Kontrak

Pastikan server sedang berjalan pada `http://localhost:3014` (atau set `API_BASE_URL`), lalu pada terminal lain jalankan:

```powershell
npm run client
```

Client akan mengambil `/openapi.json`, memverifikasi status HTTP terhadap kontrak setiap operasi, memvalidasi bentuk JSON dengan `cocokSkema`, lalu menjalankan alur `GET /health`, `GET /buku`, `POST /auth/register`, `POST /auth/login`, `GET /protected/me`, serta uji error `GET /buku/bukan-angka` (`400 VALIDATION_ERROR`).

---

## 8. Cara Menjalankan Typecheck dan Pengujian

```powershell
npm run typecheck
npm run test:unit
npm run test:contract
npm test
```

### Hasil Pengujian Aktual (Terverifikasi)

1. **`npm run typecheck` (`tsc --noEmit`):** PASS (exit code `0`).
2. **`npm test`:** PASS — **35/35 test** pada **12 suite** (`0 fail`, `0 skipped`, durasi `11405.085 ms`), mencakup:
   - `tests/unit/validasi.test.ts` (10 test)
   - `tests/unit/security-errors.test.ts` (4 test)
   - `tests/unit/dokumen.test.ts` (5 test)
   - `tests/integration/http-contract.test.ts` (10 test)
   - `tests/integration/db-endpoints.test.ts` (3 test)
   - `tests/integration/openapi-client.test.ts` (3 test)
3. **Verifikasi Server & Client Langsung (`PORT=3014`):**
   - `GET /openapi.json` -> HTTP `200`, ukuran `38779` byte.
   - `GET /docs` -> HTTP `200`, memuat dokumen HTML OpenAPI.
   - `npm run client` -> exit code `0`:
     ```text
     Ringkasan Client Berbasis Kontrak OpenAPI 3.1
     - API         : API Sistem Informasi Perpustakaan (SI-VA Backend) (v1.0.0)
     - Jumlah Path : 13
     - GET /health : HTTP 200 (sesuai skema)
     - GET /buku   : total 0 buku (sesuai skema)
     - Auth Flow   : register & login client.kontrak.1796999049261@kampus.ac.id + /protected/me berhasil
     - Error Check : HTTP 400 (VALIDATION_ERROR) sesuai skema ResponsError
     ```

---

## 9. Kendala dan Keputusan Teknis

1. **Penamaan `client-api.ts` terpisah dari `client.ts`:** File `client.ts` pada project ini sudah dipakai sebagai singleton `PrismaClient` sejak Pertemuan 8–13, sehingga client integrasi OpenAPI ditempatkan pada `client-api.ts` agar tidak bentrok dengan modul database.
2. **Batasan Pemeriksa Skema Ringan (`src/docs/skema.ts`):** `cocokSkema` memvalidasi `$ref`, `type`, `required`, `properties`, `items`, `enum`, `minimum`, `maximum`, `minLength`, `maxLength`. Kata kunci `format` dan `pattern` tetap dicantumkan pada dokumen OpenAPI sebagai kontrak bagi pengembang, tetapi tidak dievaluasi penuh oleh pemeriksa ringan ini sehingga validasi runtime di middleware (`validasiQueryBuku`, `bacaKredensial`, dll.) tetap menjadi penentu utama.
3. **Konkurensi Pengujian SQLite:** Script `test` dan `test:contract` memakai `--test-concurrency=1` agar test integrasi yang membersihkan tabel database via `prisma.*.deleteMany()` tidak saling menghapus baris uji saat berjalan paralel di `prisma/dev.db`.
4. **Native Binding Node v24 Windows:** Menggunakan mekanisme `npm ci --ignore-scripts` dan `prebuild-install` untuk `better-sqlite3@12.11.1` yang dipakai `@prisma/adapter-better-sqlite3` tanpa mengubah versi dependency maupun `package-lock.json` dari Pertemuan 13.

---

## 10. Transparansi Penggunaan AI sebagai Coding Assistant

AI digunakan untuk membantu menyusun struktur kontrak OpenAPI 3.1 di `src/docs/openapi.ts` berdasarkan implementasi route/controller/validasi yang sudah ada, merancang fungsi verifikasi kontrak pada `client-api.ts`, serta menyusun kasus uji di `tests/unit/dokumen.test.ts` dan `tests/integration/openapi-client.test.ts`. Seluruh kontrak diperiksa kembali terhadap source code controller/validasi aktual dan dibuktikan langsung melalui eksekusi `npm run typecheck`, `npm test`, serta `npm run client`.
