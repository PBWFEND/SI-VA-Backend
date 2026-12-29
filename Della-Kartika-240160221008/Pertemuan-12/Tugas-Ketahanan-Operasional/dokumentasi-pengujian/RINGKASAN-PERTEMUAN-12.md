# PERTEMUAN 12 — ERROR HANDLING, LOGGING, DAN KONFIGURASI

## Identitas Mahasiswa

| Keterangan | Data |
|---|---|
| **Nama** | Della Kartika |
| **NIM** | 240160221008 |
| **Kelas** | SI-VA |
| **Mata Kuliah** | Pemrograman Berbasis Web (PBW) Backend |
| **Pertemuan** | 12 |
| **Tanggal** | 30 November 2026 |

---

## Tujuan Pembelajaran

Meningkatkan ketahanan operasional (*operational resilience*) API Absensi yang dikembangkan sebelumnya (Tugas 5 Pertemuan 7) dengan menerapkan:
1. Penanganan error terstruktur menggunakan `AppError` dan Centralized Error Handler.
2. Pemetaan error Prisma (`P2002`, `P2025`, `P2003`) agar detail internal database tidak bocor ke client.
3. Structured logging dalam format JSON dengan kontrol `LOG_LEVEL` (`debug`, `info`, `warn`, `error`).
4. Penyamaran data sensitif (*sensitive data redaction*) dengan `[REDACTED]`.
5. Pelacakan request menggunakan `X-Request-Id` (UUID) dan pencatatan durasi eksekusi request.
6. Validasi konfigurasi environment sebelum server dijalankan.
7. Mekanisme *graceful shutdown* (`SIGINT`, `SIGTERM`) serta penanganan `unhandledRejection` dan `uncaughtException`.

---

## Teknologi yang Digunakan

- **Runtime:** Node.js 22.12+ (teruji pada Node.js v24.15.0)
- **Framework:** Express.js 5 (`^5.3.0`)
- **Bahasa:** TypeScript
- **ORM & Database:** Prisma ORM 7 (`^7.10.1`) + SQLite (`@prisma/adapter-libsql`)
- **Konfigurasi:** `dotenv`
- **Pengujian:** Node.js Built-in Test Runner (`node --test`) & Postman Collection v2.1

---

## Struktur Folder

```text
Pertemuan-12/
├── Aktivitas-Kelompok/
│   └── FAILURE-MAPPING.md
├── Latihan-Individu/
│   └── README.md
└── Tugas-Ketahanan-Operasional/
    ├── dokumentasi-pengujian/
    │   └── RINGKASAN-PERTEMUAN-12.md
    ├── postman/
    │   ├── README.md
    │   └── pertemuan-12-absensi-ketahanan.postman_collection.json
    ├── prisma/
    │   ├── migrations/
    │   ├── dev.db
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
    │   ├── app.ts
    │   └── server.ts
    ├── tests/
    │   └── ketahanan.test.ts
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── prisma.config.ts
    ├── tsconfig.json
    └── README.md
```

---

## Cara Instalasi

```bash
cd Della-Kartika-240160221008/Pertemuan-12/Tugas-Ketahanan-Operasional
npm install
npx prisma generate
```

---

## Konfigurasi Environment

Salin `.env.example` menjadi `.env` lalu sesuaikan nilainya:

```env
NODE_ENV=development
PORT=3012
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:3000
SHUTDOWN_TIMEOUT_MS=10000
```

Variabel yang divalidasi pada startup (`src/config/env.ts`):
- `NODE_ENV`: `development` | `production` | `test`
- `PORT`: bilangan bulat `1`–`65535`
- `DATABASE_URL`: wajib diisi dengan skema `file:`, `libsql:`, `http://`, atau `https://`
- `LOG_LEVEL`: `debug` | `info` | `warn` | `error`
- `CORS_ORIGIN` *(opsional)*: `*` atau URL `http://`/`https://` yang valid
- `SHUTDOWN_TIMEOUT_MS` *(opsional)*: bilangan bulat `100`–`120000` (ms)

---

## Cara Menjalankan Aplikasi

```bash
npm start
```

Server akan berjalan di `http://localhost:3012` (sesuai `PORT`). Endpoint yang tersedia:
- `GET /health`
- `GET /absensi` dan `GET /api/absensi`
- `GET /absensi/:id` dan `GET /api/absensi/:id`
- `POST /absensi` dan `POST /api/absensi`
- `PATCH /absensi/:id` dan `PATCH /api/absensi/:id`
- `DELETE /absensi/:id` dan `DELETE /api/absensi/:id`

---

## Cara Menjalankan Pengujian

1. **Pemeriksaan TypeScript:**
   ```bash
   npm run typecheck
   ```
2. **Pengujian Otomatis Terintegrasi (10 skenario utama & latihan 1–6):**
   ```bash
   npm test
   ```
3. **Pengujian Postman:**
   Impor koleksi `postman/pertemuan-12-absensi-ketahanan.postman_collection.json` ke Postman, lalu ikuti panduan pada [postman/README.md](../postman/README.md).

---

## Ringkasan Pengerjaan

- **Latihan Individu ([Latihan-Individu/README.md](../../Latihan-Individu/README.md)):** Mengerjakan 6 latihan (Error `NOT_FOUND` pada `GET /api/absensi/:id`, `FORBIDDEN`, pengujian `LOG_LEVEL=warn` vs `debug`, redaction password `[REDACTED]`, penanganan `uncaughtException` vs `unhandledRejection`, dan validasi environment gagal startup).
- **Aktivitas Kelompok ([Aktivitas-Kelompok/FAILURE-MAPPING.md](../../Aktivitas-Kelompok/FAILURE-MAPPING.md)):** Pemetaan 18 skenario potensi kegagalan pada seluruh endpoint project absensi beserta klasifikasi kesalahan client vs server.
- **Tugas Utama ([Tugas-Ketahanan-Operasional/README.md](../README.md)):** Integrasi penuh seluruh komponen ketahanan operasional ke project API Absensi SQLite + Prisma 7 tanpa merusak fitur CRUD maupun data database yang sudah ada.

---

## Kesimpulan

Project Pertemuan 12 berhasil mengintegrasikan penanganan error terpusat, pemetaan error Prisma, structured logging JSON dengan redaction data sensitif, Request Correlation ID, validasi environment, dan graceful shutdown ke dalam satu backend API Absensi yang utuh, teruji, dan siap diperiksa.
