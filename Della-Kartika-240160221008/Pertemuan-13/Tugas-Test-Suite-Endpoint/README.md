# TUGAS INDIVIDU — PERTEMUAN 13: TEST SUITE ENDPOINT UTAMA (TESTING REST API)

## 1. Identitas Praktikum

| Keterangan | Data |
|---|---|
| **Nama** | Della Kartika |
| **NIM** | 240160221008 |
| **Kelas** | SI-VA |
| **Mata Kuliah** | Pemrograman Berbasis Web (PBW) Backend |
| **Pertemuan** | 13 |
| **Materi** | Testing REST API |

---

## 2. Tujuan Pengujian

Membangun test suite terstruktur (unit test, integration test, dan regression test) menggunakan test runner bawaan Node.js (`node:test`) dan `node:assert/strict` untuk memastikan seluruh endpoint utama REST API Absensi Mahasiswa bekerja sesuai kontrak sukses, kontrak error, aturan validasi, dan terisolasi secara deterministik.

---

## 3. Teknologi yang Digunakan

- **Runtime:** Node.js `v24.15.0` (mendukung `--experimental-strip-types` dan `--env-file`)
- **Framework:** Express.js 5 (`^5.3.0`)
- **Bahasa:** TypeScript (`^7.0.2`)
- **ORM & Database:** Prisma ORM 7 (`^7.10.1`) + SQLite (`@prisma/adapter-libsql`)
- **Test Runner & Assertion:** `node:test`, `node:assert/strict`, dan `fetch` bawaan Node.js

---

## 4. Struktur Folder `Tugas-Test-Suite-Endpoint/`

```text
Tugas-Test-Suite-Endpoint/
├── generated/
├── prisma/
│   ├── migrations/
│   ├── dev.db         # Database utama (tidak tersentuh pengujian)
│   ├── test.db        # Database isolasi khusus pengujian otomatis
│   └── schema.prisma
├── src/
│   ├── config/
│   │   ├── client.ts
│   │   ├── env.ts
│   │   └── shutdown.ts
│   ├── controller/
│   │   └── absensiController.ts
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
│   │   └── absensiRoutes.ts
│   ├── service/
│   │   └── absensiService.ts
│   ├── types/
│   │   └── express.d.ts
│   ├── validation/
│   │   └── absensiValidation.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── helpers.ts
│   ├── unit/
│   │   └── absensiValidation.test.ts
│   └── integration/
│       ├── absensi.test.ts
│       └── latihan.test.ts
├── .env
├── .env.example
├── .env.test
├── .gitignore
├── package.json
├── package-lock.json
├── prisma.config.ts
├── tsconfig.json
└── README.md
```

---

## 5. Daftar Endpoint Utama yang Diuji

Endpoint yang dipilih adalah seluruh 5 endpoint CRUD utama resource `absensi` (yang juga tersedia pada alias `/absensi` sesuai Tugas 5), karena merupakan inti layanan Sistem Informasi Absensi Mahasiswa:
1. `GET /api/absensi` *(beserta filter opsional `?status=` dan `?search=`)* — mengambil daftar absensi.
2. `GET /api/absensi/:id` — mengambil detail satu data absensi.
3. `POST /api/absensi` — menambahkan pencatatan absensi baru.
4. `PATCH /api/absensi/:id` — memperbarui data absensi berdasarkan ID.
5. `DELETE /api/absensi/:id` — menghapus data absensi berdasarkan ID.

Selain 5 endpoint utama di atas, suite integrasi juga memeriksa rute fallback 404 (`/api/tidak-tersedia`) serta simulasi error Prisma `P2002` dan error internal server mode `production`.

---

## 6. Penjelasan Test Unit (`tests/unit/absensiValidation.test.ts`)

Berisi **11 test case** yang berjalan murni tanpa menyalakan server HTTP maupun koneksi database (`npm run test:unit` berjalan ~6–8 ms):
- `validasiIdAbsensi()`: menerima ID bilangan bulat positif dan menolak `"0"`, `"-3"`, `"1.5"`, `"abc"`, `""`, dan `undefined`.
- `normalisasiStatusAbsensi()` & `validasiQueryAbsensi()`: menormalkan status secara case-insensitive, memvalidasi query kosong/valid, serta menolak status tidak sah atau `search` > 100 karakter.
- `validasiInputPostAbsensi()`: memvalidasi input POST lengkap, batas tepat 100 karakter `keterangan`, penolakan `keterangan` 101 karakter (`details.actualLength === 101`), dan penolakan body/tipe tidak valid.
- `validasiInputPatchAbsensi()`: menerima pembaruan parsial valid dan menolak body kosong `{}` atau `keterangan` > 100 karakter.
- `AppError` & `mapPrismaError()`: memeriksa kontrak status/kode error pada `AppError.conflict`, `AppError.notFound`, serta pemetaan `P2002 -> 409 CONFLICT`, `P2025 -> 404 NOT_FOUND`, `P2003 -> 400 VALIDATION_ERROR`.

---

## 7. Penjelasan Test Integrasi (`tests/integration/`)

Aplikasi memisahkan `src/app.ts` (mengekspor Express app tanpa `listen()`) dan `src/server.ts` (startup server + graceful shutdown). Test integrasi mengimpor `app` lewat `tests/helpers.ts`, memanggil `app.listen(0, "127.0.0.1")` untuk port sementara, menguji melalui HTTP `fetch`, dan menutup server lewat `server.close()` pada blok `after()`.

### Tabel Kasus Positif dan Negatif (`tests/integration/absensi.test.ts` — 19 test case)

| Endpoint | Kasus Positif | Kasus Negatif Client & Server |
|---|---|---|
| `GET /api/absensi` | Mengembalikan 2 data awal dengan HTTP `200` + header `X-Request-Id` | (1) `?status=Libur` → `400 VALIDATION_ERROR`; (2) `?search=<101 karakter>` → `400 VALIDATION_ERROR` |
| `GET /api/absensi/:id` | Mengembalikan detail `id: 1` dengan HTTP `200` dan data relasi `anggota` | (1) `id = 9999` → `404 NOT_FOUND` + `requestId`; (2) `id = "bukan-angka"` → `400 VALIDATION_ERROR` |
| `POST /api/absensi` | (1) Menambah data baru → `201 Created`; (2) Batas tepat 100 karakter `keterangan` → `201 Created` | (1) `status: "Bolos"` → `400 VALIDATION_ERROR`; (2) `anggotaId: 99999` (Prisma `P2003`) → `400 VALIDATION_ERROR`; (3) JSON malformed → `400 VALIDATION_ERROR` |
| `PATCH /api/absensi/:id` | Memperbarui `status` & `keterangan` `id: 1` → `200 OK` | (1) `id = 9999` (Prisma `P2025`) → `404 NOT_FOUND`; (2) Body kosong `{}` → `400 VALIDATION_ERROR` |
| `DELETE /api/absensi/:id` | Menghapus `id: 1` → `204 No Content` tanpa body, verifikasi `GET` mengembalikan `404` | (1) `id = 9999` (Prisma `P2025`) → `404 NOT_FOUND`; (2) `id = "0"` → `400 VALIDATION_ERROR` |
| Fallback & Error Server | — | Route tidak ada → `404 NOT_FOUND`; Prisma `P2002` → `409 CONFLICT`; Error internal mode `production` → `500 INTERNAL_SERVER_ERROR` tanpa membocorkan stack |

Ditambah **5 test case** khusus Latihan 1–5 pada `tests/integration/latihan.test.ts` (total **35 test case**).

---

## 8. Penjelasan Assertion

Suite menggunakan `node:assert/strict`:
- `assert.equal()`: memeriksa kesamaan HTTP status (`200`, `201`, `204`, `400`, `404`, `409`, `500`), properti `success`, `code`, panjang hasil array, dan kecocokan `body.requestId === header X-Request-Id`.
- `assert.deepEqual()`: membandingkan kesamaan hasil filter case-insensitive dan objek `details`.
- `assert.throws()`: memverifikasi fungsi validasi unit melempar `AppError` dengan `statusCode` dan `code` yang tepat.
- `assert.match()`: memvalidasi format UUID v4 pada header `X-Request-Id` dan pola pesan error.
- `assert.ok()`: memverifikasi keberadaan header, instance `Date`/`AppError`, dan properti `details`.

---

## 9. Penjelasan Isolasi Data dan Determinisme

- File `.env.test` mengarahkan pengujian ke database SQLite khusus `prisma/test.db` (`DATABASE_URL="file:./prisma/test.db"`).
- `ensureIsolatedTestDatabase()` di `tests/helpers.ts` memblokir pengujian apabila `DATABASE_URL` tidak mengarah ke `test.db`, sehingga `prisma/dev.db` utama tetap aman.
- Setiap test integrasi diawali oleh `beforeEach(resetTestDatabase)` yang membersihkan dan mengisi ulang tepat 2 `Anggota` (`id: 1, 2`) dan 2 `Absensi` (`id: 1, 2`) dalam satu transaksi Prisma, serta `package.json` menjalankan `--test-concurrency=1` agar tidak terjadi race condition pada SQLite.

---

## 10. Cara Menjalankan Test & Typecheck

```bash
cd Della-Kartika-240160221008/Pertemuan-13/Tugas-Test-Suite-Endpoint
npm run typecheck
npm test
```

Untuk menjalankan unit test saja (tanpa HTTP server & database):
```bash
npm run test:unit
```

---

## 11. Hasil `npm test` dan `npm run typecheck`

- **Hasil `npm run typecheck` (`tsc --noEmit`):** Exit code `0` (0 error TypeScript).
- **Hasil `npm test` (2 kali berturut-turut untuk verifikasi determinisme):**
  - Eksekusi 1: `tests 35`, `suites 14`, `pass 35`, `fail 0`, `duration_ms 1653.7952`
  - Eksekusi 2: `tests 35`, `suites 14`, `pass 35`, `fail 0`, `duration_ms 1606.7835`

---

## 12. Kesimpulan

Test suite endpoint utama API Absensi telah dibangun dan diverifikasi secara menyeluruh mencakup pengujian unit, integrasi HTTP dengan Fetch API, isolasi database `test.db`, pemeriksaan kontrak respons (`X-Request-Id` dan `AppError`), serta pengujian regresi batas validasi. Seluruh **35 test case** berjalan deterministik dengan **0 kegagalan** dan **0 error TypeScript**.
