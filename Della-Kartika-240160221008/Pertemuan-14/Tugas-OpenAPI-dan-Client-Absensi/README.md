# PERTEMUAN 14 (TUGAS INDIVIDU) — DOKUMENTASI API OPENAPI 3.1 DAN INTEGRASI CLIENT
## Sistem Informasi Absensi Mahasiswa

---

## 1. Identitas Project

| Keterangan | Data |
|---|---|
| **Nama** | Della Kartika |
| **NIM** | 240160221008 |
| **Kelas** | SI-VA |
| **Program Studi** | Sistem Informasi |
| **Mata Kuliah** | Pemrograman Berbasis Web (PBW) Backend |
| **Pertemuan** | 14 — Dokumentasi API dan Integrasi Client |

---

## 2. Deskripsi Aplikasi

REST API **Sistem Informasi Absensi Mahasiswa** berbasis Express.js 5, TypeScript, Prisma ORM 7, dan SQLite. Salinan terisolasi ini melanjutkan ketahanan operasional & test suite dari Pertemuan 12–13 dengan menambahkan kontrak OpenAPI `3.1.0` (`GET /openapi.json`), penampil dokumentasi HTML (`GET /docs`), pemeriksa skema (`src/docs/skema.ts`), serta client integrasi berbasis kontrak (`client.ts`).

---

## 3. Tujuan Praktikum

1. Menyusun spesifikasi OpenAPI `3.1.0` sebagai kontrak API untuk endpoint utama Sistem Informasi Absensi Mahasiswa.
2. Menyajikan dokumen OpenAPI JSON (`/openapi.json`) dan penampil HTML (`/docs`) dari satu sumber objek yang sama (`dokumenOpenAPI`).
3. Membangun client berbasis native `fetch` yang membaca kontrak langsung dari `/openapi.json`, mencocokkan path template `{id}`, memverifikasi status HTTP, dan memvalidasi payload JSON terhadap skema sebelum data digunakan.
4. Menguji kesesuaian contoh skema serta response nyata API melalui unit test dan integration test.

---

## 4. Teknologi yang Digunakan

- **Runtime:** Node.js `v24.15.0` (mendukung `--experimental-strip-types`, `--env-file`, native `fetch`)
- **Framework:** Express.js 5 (`^5.3.0`)
- **Bahasa:** TypeScript (`^7.0.2`)
- **ORM & Database:** Prisma ORM 7 (`^7.10.1`) + SQLite (`@prisma/adapter-libsql`)
- **Spesifikasi Kontrak:** OpenAPI `3.1.0`
- **Test Runner:** Node.js Built-in Test Runner (`node:test` & `node:assert/strict`)

---

## 5. Struktur Folder `Tugas-OpenAPI-dan-Client-Absensi/`

```text
Tugas-OpenAPI-dan-Client-Absensi/
├── generated/                   # Prisma Client ter-generate (diabaikan Git)
├── prisma/
│   ├── migrations/              # Riwayat migrasi schema Anggota & Absensi
│   ├── dev.db                   # SQLite server lokal (diabaikan Git)
│   ├── test.db                  # SQLite isolasi khusus pengujian (diabaikan Git)
│   ├── initDb.ts                # Inisialisasi & seed awal dev.db dan test.db
│   └── schema.prisma
├── src/
│   ├── config/
│   │   ├── client.ts
│   │   ├── env.ts
│   │   └── shutdown.ts
│   ├── controller/
│   │   └── absensiController.ts
│   ├── docs/
│   │   ├── halaman.ts           # Pembentuk HTML /docs dari dokumenOpenAPI
│   │   ├── openapi.ts           # Dokumen OpenAPI 3.1.0 tunggal
│   │   └── skema.ts             # Pemeriksa skema JSON sederhana & $ref
│   ├── errors/
│   │   ├── AppError.ts
│   │   └── prismaErrorMapper.ts
│   ├── logger/
│   │   ├── logger.ts
│   │   └── redact.ts
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   ├── notFoundHandler.ts
│   │   └── requestLogger.ts
│   ├── routes/
│   │   ├── absensiRoutes.ts
│   │   └── docs.routes.ts       # Route GET /openapi.json & GET /docs
│   ├── service/
│   │   └── absensiService.ts
│   ├── types/
│   │   └── express.d.ts
│   ├── validation/
│   │   └── absensiValidation.ts
│   ├── app.ts                   # Ekspor app tanpa listen()
│   └── server.ts                # Menjalankan server HTTP & graceful shutdown
├── tests/
│   ├── helpers.ts
│   ├── unit/
│   │   ├── absensiValidation.test.ts
│   │   └── dokumen.test.ts
│   └── integration/
│       ├── absensi.test.ts
│       └── integrasi.test.ts
├── .env
├── .env.example
├── .env.test
├── .gitignore
├── client.ts                    # Client integrasi membaca /openapi.json
├── package.json
├── prisma.config.ts
├── tsconfig.json
└── README.md
```

---

## 6. Dokumentasi OpenAPI 3.1 (`src/docs/openapi.ts`)

Dokumen `dokumenOpenAPI` memuat seluruh elemen OpenAPI `3.1.0`:
- `openapi`: `"3.1.0"`
- `info`: judul, versi `"1.0.0"`, dan deskripsi API
- `servers`: `http://localhost:3015`
- `tags`: `Kesehatan`, `Absensi`, `Dokumentasi`
- `paths`: deskripsi operasi, `operationId`, parameter path/query, `requestBody`, header `X-Request-Id`, status sukses (`200`, `201`, `204`), dan status error (`400`, `404`, `500`)
- `components.schemas`: `Anggota`, `Absensi`, `AbsensiBaru`, `AbsensiPerubahan`, `ResponsSehat`, `ResponsDaftarAbsensi`, `ResponsAbsensi`, `ResponsError` dengan rujukan `$ref`.

---

## 7. Daftar Endpoint Terdokumentasi

| Method | Path | Ringkasan | Status Sukses | Status Error |
|---|---|---|---|---|
| `GET` | `/health` | Memeriksa status operasional server | `200` | — |
| `GET` | `/api/absensi` | Mengambil daftar absensi (opsional `?status`, `?search`) | `200` | `400`, `500` |
| `POST` | `/api/absensi` | Menambahkan data absensi baru | `201` | `400`, `500` |
| `GET` | `/api/absensi/{id}` | Mengambil detail absensi berdasarkan ID | `200` | `400`, `404`, `500` |
| `PATCH` | `/api/absensi/{id}` | Memperbarui sebagian data absensi | `200` | `400`, `404`, `500` |
| `DELETE` | `/api/absensi/{id}` | Menghapus data absensi | `204` | `400`, `404`, `500` |
| `GET` | `/openapi.json` | Mengambil dokumen OpenAPI `3.1.0` JSON | `200` | — |
| `GET` | `/docs` | Halaman HTML daftar endpoint dari `dokumenOpenAPI` | `200` | — |

*(Format error aktual API: `{ success: false, message, code, requestId?, details? }`, dengan header `X-Request-Id` pada seluruh response HTTP.)*

---

## 8. Cara Instalasi

```bash
cd Della-Kartika-240160221008/Pertemuan-14/Tugas-OpenAPI-dan-Client-Absensi
npm install
npx prisma generate
npm run db:init
```

---

## 9. Cara Menjalankan Unit Test

```bash
npm run test:unit
```

---

## 10. Cara Menjalankan Integration Test

```bash
npm run test:integration
```

Atau jalankan unit + integration test sekaligus:
```bash
npm test
```

---

## 11. Cara Menjalankan Typecheck

```bash
npm run typecheck
```

---

## 12. Cara Menjalankan Server

```bash
npm start
```

Server berjalan di `http://localhost:3015` (sesuai `.env`).

---

## 13. Cara Membuka `/docs`

Saat server aktif, buka browser ke alamat `http://localhost:3015/docs` atau uji lewat terminal:

```bash
curl -i http://localhost:3015/docs
```

---

## 14. Cara Mengakses `/openapi.json`

```bash
curl -i http://localhost:3015/openapi.json
```

Header `Cache-Control: no-store` disertakan agar dokumen selalu mencerminkan definisi terbaru.

---

## 15. Cara Menjalankan Client

Jalankan server pada terminal pertama (`npm start`), lalu jalankan client pada terminal kedua:

```bash
npm run client
```

---

## 16. Hasil Pengujian Aktual

1. **`npm run typecheck`:** Lulus (`0` error TypeScript).
2. **`npm test`:** **43/43 test case lulus, 0 gagal** (`17 suites`, durasi `4182.68 ms`), mencakup:
   - `tests/unit/absensiValidation.test.ts` (11 unit test validasi & AppError/Prisma mapper)
   - `tests/unit/dokumen.test.ts` (8 unit test pemeriksa skema `type`, `required`, `minimum`/`maxLength`, `enum`, `$ref`, dan kelengkapan OpenAPI 3.1.0)
   - `tests/integration/absensi.test.ts` (18 integration test CRUD absensi pada `test.db`)
   - `tests/integration/integrasi.test.ts` (6 integration test `/openapi.json`, `/docs`, `/health`, serta validasi response nyata terhadap skema OpenAPI)
3. **Output Aktual `npm run client` (`Exit code: 0`):**
```text
1. Kontrak: OpenAPI 3.1.0, 5 path termuat dari /openapi.json
2. Kesehatan: status 200 (ResponsSehat valid)
3. Daftar absensi: status 200, 1 baris valid
4. Buat absensi: status 201, id=3 (ResponsAbsensi valid)
5. Detail absensi: status 200, template /api/absensi/{id} cocok
6. Ubah absensi: status 200 (ResponsAbsensi valid)
7. Hapus data uji: status 204 (No Content)
8. Validasi error 404: status 404, code=NOT_FOUND sesuai ResponsError
9. Contoh skema AbsensiBaru (benar): true
10. Contoh skema AbsensiBaru (salah): false
```

---

## 17. Keterbatasan Validator (`src/docs/skema.ts`)

Pemeriksa skema `cocokSkema()` merupakan validator ringkas untuk kebutuhan praktikum yang memeriksa `type` (termasuk array tipe seperti `["string", "null"]`), `required`, `properties`, `items`, `enum`, `minimum`, `maximum`, `minLength`, `maxLength`, dan `$ref`. Kata kunci JSON Schema/OpenAPI penuh seperti `format` (`uuid`, `date-time`), `pattern`, `oneOf`, `anyOf`, dan `additionalProperties` **belum divalidasi**, sehingga hasil lulus `cocokSkema()` tidak menggantikan validator OpenAPI komprehensif penuh.

---

## 18. Referensi

- Kode referensi resmi dosen Pertemuan 14: `PBWFEND/Prak-backend` (`code/pertemuan-14` pada commit `e989db382b971837d4663b41f2d4fe63cfb4a13c`)
- Modul Praktikum `14-Pertemuan-14.md` — Dokumentasi API dan Integrasi Client
- Spesifikasi OpenAPI 3.1.0

---

## 19. Penggunaan AI sebagai Coding Assistant

AI coding assistant digunakan untuk membantu menyusun struktur dokumen OpenAPI `3.1.0`, menuliskan pemeriksa skema `cocokSkema()`, membuat template penampil `/docs`, mengadaptasi `client.ts` agar sesuai kontrak endpoint Absensi, serta menyusun unit dan integration test kontrak. Seluruh kode, validasi skema, response HTTP, serta hasil pengujian telah diperiksa langsung terhadap implementasi backend dan dijalankan hingga lulus tanpa kesalahan.
