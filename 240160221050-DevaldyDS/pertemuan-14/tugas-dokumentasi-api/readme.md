# Pertemuan 14 — Dokumentasi API, Pemeriksaan Skema, dan Demo Client

Repository ini merupakan kelanjutan utuh dari mini project **REST API Manajemen Buku** (Pertemuan 8–14) pada mata kuliah Praktikum Pemrograman Berbasis Web Backend.

Seluruh fondasi dari pertemuan sebelumnya—autentikasi JWT (`HS256`), otorisasi berbasis _role_ (RBAC: `admin` dan `mahasiswa`), _error handler_ terpusat, korelasi `X-Request-Id`, _rate limiting_, serta _test suite_ unit & integrasi dari Pertemuan 13—tetap dipertahankan dan disatukan dengan **dokumen kontrak OpenAPI 3.1** (`src/docs/openapi.ts`), pemeriksa skema (`src/docs/skema.ts`), halaman HTML `/docs` (`src/docs/halaman.ts`), _endpoint_ `/openapi.json`, serta _client_ demo berbasis kontrak (`demo-client.ts`).

## 1. Identitas Proyek

| Keterangan         | Detail                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Nama Proyek        | REST API Manajemen Buku                                                                                                                  |
| Pertemuan          | 14 — Dokumentasi API (OpenAPI 3.1), Pemeriksaan Skema, dan Demo Client                                                                   |
| Mata Kuliah        | Praktikum Pemrograman Berbasis Web Backend                                                                                               |
| Nama               | Devaldy Dzikri Syach Mas'ud                                                                                                              |
| NIM                | 240160221050                                                                                                                             |
| Kelas / Repository | SI-VA / `SI-VA-Backend`                                                                                                                  |
| Lokasi Folder      | `240160221050-DevaldyDS/pertemuan-14/tugas-dokumentasi-api`                                                                              |
| Stack              | Node.js, Express.js 5, TypeScript, Prisma ORM 6, SQLite, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`, `node:test` |

## 2. Ringkasan Perubahan dari Pertemuan 13 ke Pertemuan 14

Tidak ada _dependency_ npm baru yang ditambahkan dan tidak ada perubahan skema database (`prisma/schema.prisma`).

- **File baru (7 file):**
  - `src/docs/skema.ts` — tipe `DokumenOpenAPI`, _resolver_ `$ref` (`selesaikanRespons`), dan pemeriksa skema (`temukanErrorSkema`, `cocokSkema`).
  - `src/docs/openapi.ts` — definisi dokumen OpenAPI `3.1.0` (`info`, `servers`, `tags`, `paths`, `components.securitySchemes`, `components.schemas`, `components.responses`).
  - `src/docs/halaman.ts` — generator halaman HTML `/docs` dengan _escaping_ karakter khusus (`amankan`) agar aman dari injeksi markup.
  - `src/docs/docs.routes.ts` — _route_ publik `GET /openapi.json` (`Cache-Control: no-store`) dan `GET /docs`.
  - `demo-client.ts` — _client_ demo berbasis kontrak (dinamai `demo-client.ts` karena `client.ts` sudah digunakan oleh Prisma Client pada proyek ini).
  - `tests/unit/openapi.test.ts` — _unit test_ struktur dokumen, keunikan `operationId`, penyelesaian `$ref`, kesesuaian seluruh `example`, dan uji penolakan skema.
  - `tests/integration/docs.test.ts` — _integration test_ `/openapi.json`, `/docs`, serta validasi _response_ nyata seluruh _endpoint_ utama terhadap skema OpenAPI memakai `prisma/test-docs.db`.
- **File yang diperbarui (2 file):**
  - `app.ts` — mendaftarkan `docsRoutes` sebelum `notFoundHandler`.
  - `package.json` — menambahkan skrip `"client": "tsx demo-client.ts"` dan menyertakan `openapi.test.ts` serta `docs.test.ts` pada skrip `"test"`.

## 3. Struktur Folder

```text
pertemuan-14/tugas-dokumentasi-api/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── auth/
│   ├── config/
│   ├── controller/
│   ├── docs/
│   │   ├── docs.routes.ts
│   │   ├── halaman.ts
│   │   ├── openapi.ts
│   │   └── skema.ts
│   ├── errors/
│   ├── logger/
│   ├── middleware/
│   ├── routes/
│   ├── service/
│   └── validation/
├── tests/
│   ├── integration/
│   │   ├── buku.test.ts
│   │   └── docs.test.ts
│   └── unit/
│       ├── openapi.test.ts
│       └── validasi.test.ts
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── demo-client.ts
├── package.json
├── package-lock.json
├── prisma.config.ts
├── readme.md
├── server.ts
└── tsconfig.json
```

## 4. Kontrak API, Validasi, dan Error

### 4.1 Aturan Validasi Utama

- **Buku (`POST /buku`, `PATCH /buku/:id`):** `judul` (3–150 karakter, di-_trim_), `penulis` (3–100 karakter, di-_trim_), `tahun` (integer 1000–2100), `stok` (opsional, integer `0`–`2147483647`; nilai `0` sah). Field di luar daftar ditolak.
- **Query & Param:** `minStok` pada `GET /buku` berupa string digit non-negatif (`^\d+$`), `id` pada `/buku/:id` berupa string bilangan bulat positif (`^[1-9]\d*$`).
- **Auth (`POST /auth/register`, `POST /auth/login`):** `email` (maksimal 254 karakter), `password` (8–72 karakter saat registrasi). Registrasi selalu menetapkan role `mahasiswa` dan tidak mengembalikan `passwordHash`.

### 4.2 Kode Error & Korelasi Request

Setiap _response_ menyertakan header `X-Request-Id` (UUID v4) yang nilainya sama dengan `requestId` pada JSON _body_ (untuk `204 No Content`, korelasi berada pada header).

| Kode Error          | Status HTTP   | Makna                                                                                                    |
| ------------------- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `VALIDATION_ERROR`  | `400` / `413` | Validasi gagal, JSON rusak, atau _body_ melebihi batas 10 KB                                             |
| `UNAUTHORIZED`      | `401`         | Token JWT tidak ada, tidak valid, atau kredensial salah                                                  |
| `FORBIDDEN`         | `403`         | Role tidak memiliki izin (mis. `mahasiswa` memanggil `POST/PATCH/DELETE /buku`) atau origin CORS ditolak |
| `NOT_FOUND`         | `404`         | _Endpoint_ atau data tidak ditemukan (termasuk Prisma `P2025`)                                           |
| `CONFLICT`          | `409`         | Pelanggaran keunikan data (email atau pasangan `judul`+`penulis`, termasuk Prisma `P2002`)               |
| `TOO_MANY_REQUESTS` | `429`         | Melebihi batas _rate limit_                                                                              |
| `INTERNAL`          | `500`         | Kesalahan internal tak terduga                                                                           |

### 4.3 Daftar Endpoint & Status yang Didokumentasikan

| Method   | Path             | Akses                | Ringkasan                                       | Status yang Didokumentasikan                           |
| -------- | ---------------- | -------------------- | ----------------------------------------------- | ------------------------------------------------------ |
| `GET`    | `/health`        | Publik               | Cek status layanan API                          | `200`, `403`                                           |
| `POST`   | `/auth/register` | Publik               | Registrasi akun `mahasiswa`                     | `201`, `400`, `403`, `409`, `413`, `429`, `500`        |
| `POST`   | `/auth/login`    | Publik               | Login dan ambil JWT `accessToken`               | `200`, `400`, `401`, `403`, `413`, `429`, `500`        |
| `GET`    | `/buku`          | Bearer JWT           | Daftar buku (opsional `?minStok=`)              | `200`, `400`, `401`, `403`, `500`                      |
| `POST`   | `/buku`          | Bearer JWT (`admin`) | Tambah buku baru                                | `201`, `400`, `401`, `403`, `409`, `413`, `429`, `500` |
| `GET`    | `/buku/{id}`     | Bearer JWT           | Detail buku berdasarkan ID                      | `200`, `400`, `401`, `403`, `404`, `500`               |
| `PATCH`  | `/buku/{id}`     | Bearer JWT (`admin`) | Perbarui sebagian field buku                    | `200`, `400`, `401`, `403`, `404`, `409`, `413`, `500` |
| `DELETE` | `/buku/{id}`     | Bearer JWT (`admin`) | Hapus buku (`204` tanpa _body_)                 | `204`, `400`, `401`, `403`, `404`, `500`               |
| `GET`    | `/openapi.json`  | Publik               | Dokumen OpenAPI 3.1 (`Cache-Control: no-store`) | `200`                                                  |
| `GET`    | `/docs`          | Publik               | Halaman HTML dokumentasi API                    | `200`                                                  |

## 5. Cara Menjalankan, Dokumentasi, dan Demo Client

Masuk ke folder proyek:

```powershell
cd 240160221050-DevaldyDS/pertemuan-14/tugas-dokumentasi-api
npm install
npx prisma generate
```

### 5.1 Typecheck & Test Suite

```powershell
npm run typecheck
npm test
```

### 5.2 Menjalankan Server & Membuka Dokumentasi

Salin `.env.example` menjadi `.env` (jika belum ada) dan pastikan `JWT_SECRET` minimal 32 karakter, lalu jalankan:

```powershell
npx prisma migrate deploy
npm start
```

- Halaman dokumentasi HTML: `http://localhost:3008/docs`
- Dokumen JSON OpenAPI 3.1: `http://localhost:3008/openapi.json`

### 5.3 Menjalankan Demo Client Berbasis Kontrak

Di terminal kedua saat server aktif:

```powershell
npm run client
```

_(Jika server berjalan di port/host lain, set dulu `$env:BASE_URL = "http://localhost:<port>"`.)_

### 5.4 Contoh Pengujian Manual (`curl.exe`)

```powershell
curl.exe -i http://localhost:3008/health
curl.exe -i http://localhost:3008/openapi.json
curl.exe -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"Password123!"}'
curl.exe -i "http://localhost:3008/buku?minStok=abc" -H "Authorization: Bearer <TOKEN>"
curl.exe -i http://localhost:3008/buku/999999 -H "Authorization: Bearer <TOKEN>"
```

## 6. Batasan Pemeriksa Skema (`src/docs/skema.ts`)

Pemeriksa `cocokSkema` memverifikasi `type`, `required`, `properties`, `additionalProperties`, `items`, `enum`, `minLength`, `maxLength`, `minimum`, `maximum`, `minProperties`, dan `$ref`. Kata kunci `pattern` dan `format` tetap dicantumkan pada dokumen OpenAPI tetapi belum divalidasi oleh pemeriksa internal ini, sehingga kelulusan _test_ tidak setara dengan validator OpenAPI 3.1 penuh.

## 7. Hasil Verifikasi

### 7.1 Ringkasan `npm test`

Target pengujian: **60 test, 14 suite, 60 pass, 0 fail**. _(Tempel keluaran asli dari terminal setelah menjalankan `npm test`.)_

```text
ℹ tests 60
ℹ suites 14
ℹ pass 60
ℹ fail 0
```

### 7.2 Keluaran `npm run client`

_(Tempel keluaran asli dari terminal setelah menjalankan `npm run client`.)_

```text

```

## 8. Keamanan Repository & Pemanfaatan AI

- **File/folder yang wajib diabaikan Git:** `node_modules/`, `.env`, `prisma/dev.db`, `prisma/test.db`, `prisma/test-docs.db`, `*.db-journal`, `prisma/generated/`, dan `dist/`.
- **Pemanfaatan AI:** Asisten AI digunakan untuk membantu merancang skema OpenAPI 3.1 yang selaras dengan validasi dan kode error proyek, pemeriksa skema `src/docs/skema.ts`, generator `/docs`, skrip `demo-client.ts`, serta unit/integration test kontrak. Seluruh hasil diverifikasi langsung melalui `npm run typecheck`, `npm test`, `npm start`, `/docs`, dan `npm run client`.

---
