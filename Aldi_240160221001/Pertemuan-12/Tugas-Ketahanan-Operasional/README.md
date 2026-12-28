# TUGAS PERTEMUAN 12 — KETAHANAN OPERASIONAL BACKEND API
## SISTEM INFORMASI AKADEMIK / MANAJEMEN DATA MAHASISWA

---

## 1. Identitas Proyek & Kelompok

- **Nama Mahasiswa:** Aldi Restu
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Studi Kasus:** Sistem Informasi Akademik / Manajemen Data Mahasiswa
- **Kelompok:** 7
- **Anggota Kelompok:**
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3. Khoirunnisa sholeha ( 240160221018 )

---

## 2. Teknologi

- **Runtime:** Node.js (`v24.15.0`, native `--experimental-strip-types`)
- **Framework:** Express.js `^5.2.1`
- **Bahasa:** TypeScript `^5.9.3`
- **ORM & Database:** Prisma ORM `^7.10.1`, `@prisma/adapter-better-sqlite3` `^7.10.1`, `better-sqlite3` `^13.0.0` (SQLite)
- **Keamanan & Auth (lanjutan P9–P11):** `helmet`, `cors`, `express-rate-limit`, `jsonwebtoken`, password hashing `scrypt`
- **Konfigurasi:** `dotenv` `^17.3.1` + validasi terpusat `src/config/env.ts`

---

## 3. Arsitektur Ketahanan Operasional

1. **`src/errors/app-error.ts`** — Kelas `AppError` (`statusCode`, `code`, `message`, `details`, `isOperational`) dan helper:
   - `validationError` (`400 VALIDATION_ERROR`)
   - `unauthorizedError` (`401 UNAUTHORIZED`)
   - `forbiddenError` (`403 FORBIDDEN`)
   - `notFoundError` (`404 NOT_FOUND`)
   - `conflictError` (`409 CONFLICT`)
   - `tooManyRequestsError` (`429 TOO_MANY_REQUESTS`)
   - `internalError` (`500 INTERNAL`, `isOperational: false`)
2. **`src/errors/error-handler.ts`** — Satu error handler terpusat (4 parameter) dengan urutan pemetaan:
   - `AppError` (bila `!isOperational && statusCode >= 500`, pesan diganti generik)
   - Error body parser Express (`entity.parse.failed` → `400 VALIDATION_ERROR`, `entity.too.large` → `413 VALIDATION_ERROR`)
   - Prisma `PrismaClientKnownRequestError`: `P2002` → `409 CONFLICT`, `P2025` → `404 NOT_FOUND`
   - Error tak dikenal → `500 INTERNAL` (pesan umum, tanpa stack trace/query DB)
3. **`src/logger/logger.ts`** — Logger JSON per baris (`waktu`, `tingkat`, `pesan`, konteks), mendukung `LOG_LEVEL` (`debug`, `info`, `warn`, `error`), memisahkan `stdout` (`debug`/`info`) dan `stderr` (`warn`/`error`), serta redaksi rekursif `[REDACTED]` untuk `password`, `katasandi`, `token`, `authorization`, `secret`, `cookie`.
4. **`src/middleware/request-context.middleware.ts`** — Menghasilkan/menerima `X-Request-Id`, memasang header response, dan mencatat log akses beserta `durasiMs` saat event `finish`.
5. **`src/middleware/not-found.middleware.ts`** — Mengubah endpoint 404 menjadi `AppError` `NOT_FOUND`.
6. **`src/config/env.ts`** — Validasi `NODE_ENV`, `PORT` (`1–65535`), `DATABASE_URL`, `LOG_LEVEL`, `CORS_ORIGIN`, `JWT_SECRET` (wajib ≥ 32 karakter saat `production`), dan `JWT_EXPIRES_IN`. Objek dibekukan dengan `Object.freeze`. Nilai invalid menghentikan startup.
7. **`server.ts`** — Graceful shutdown untuk `SIGINT` dan `SIGTERM` (berhenti menerima request baru, menunggu request berjalan selesai, menutup `prisma.$disconnect()`, batas waktu paksa 10 detik), serta handler `unhandledRejection` dan `uncaughtException`.

---

## 4. Daftar Kode Error

| Code | HTTP Status | Keterangan |
|---|---:|---|
| `VALIDATION_ERROR` | `400` / `413` | Validasi input/ID gagal, JSON rusak, atau payload `> 10KB` |
| `UNAUTHORIZED` | `401` | Tidak ada/format salah/token invalid/kredensial salah |
| `FORBIDDEN` | `403` | Role pengguna tidak diizinkan mengakses endpoint |
| `NOT_FOUND` | `404` | Data atau endpoint tidak ditemukan (termasuk Prisma `P2025`) |
| `CONFLICT` | `409` | Duplikasi data unik seperti NIM/email (termasuk Prisma `P2002`) |
| `TOO_MANY_REQUESTS` | `429` | Melebihi batas rate limiter |
| `INTERNAL` | `500` | Kesalahan internal server |

---

## 5. Cara Menjalankan

```powershell
# 1. Install dependency
npm install

# 2. Salin konfigurasi environment lokal
copy .env.example .env

# 3. Generate Prisma client & terapkan migration
npx prisma generate
npx prisma migrate deploy

# 4. Typecheck
npm run typecheck

# 5. Jalankan integration test
npm test

# 6. Jalankan server
npm start
```

---

## 6. Hasil Aktual Pengujian

Pengujian dijalankan dengan `npm test` (`node --experimental-strip-types test.ts`) dan `npm run typecheck` (`tsc --noEmit`).

| No | Skenario | Expected | Actual | Status |
|---:|---|---|---|---|
| 1 | `GET /health` | `200` + `X-Request-Id` | `200` + UUID header | PASS |
| 2 | Validasi register gagal | `400 VALIDATION_ERROR` | `400 VALIDATION_ERROR` | PASS |
| 3 | Duplikat register (`email`/`nim`) | `409 CONFLICT` | `409 CONFLICT` | PASS |
| 4 | `POST /api/mahasiswa` sukses | `201` + data | `201` | PASS |
| 5 | Prisma `P2002` duplikat NIM | `409 CONFLICT` | `409 CONFLICT` | PASS |
| 6 | `GET` & `DELETE` ID tidak ada (Prisma `P2025`) | `404 NOT_FOUND` | `404 NOT_FOUND` | PASS |
| 7 | Role `MAHASISWA` melakukan `DELETE` | `403 FORBIDDEN` | `403 FORBIDDEN` | PASS |
| 8 | Akses tanpa token | `401 UNAUTHORIZED` | `401 UNAUTHORIZED` | PASS |
| 9 | JSON body rusak | `400 VALIDATION_ERROR` | `400 VALIDATION_ERROR` | PASS |
| 10 | Payload `> 10KB` | `413 VALIDATION_ERROR` | `413 VALIDATION_ERROR` | PASS |
| 11 | Endpoint tidak ditemukan | `404 NOT_FOUND` | `404 NOT_FOUND` | PASS |
| 12 | Error internal `500` | `500 INTERNAL`, tanpa bocor stack/detail | `500 INTERNAL`, aman | PASS |
| 13 | Redaksi field sensitif (`password`, `token`, `authorization`, `secret`, `cookie`) | `[REDACTED]` | `[REDACTED]` | PASS |
| 14 | Environment invalid (`PORT=abc`) | Gagal startup dengan pesan jelas | Throws Error menyebut `PORT` | PASS |
| 15 | Server start (`PORT=3099`) & `SIGTERM` | Start & berhenti terkendali | Terverifikasi | PASS |

- `npx prisma generate`: berhasil (`Generated Prisma Client (7.10.1)`).
- `npx prisma migrate deploy`: berhasil (1 migration terverifikasi).
- `npm run typecheck`: lulus tanpa error.
- Pengujian `LOG_LEVEL=warn` vs `LOG_LEVEL=debug` dan `GET /api/buku/:id` juga lulus di [`../Latihan-Individu/test-latihan-12.ts`](../Latihan-Individu/test-latihan-12.ts).

---

## 7. Penggunaan AI sebagai Coding Assistant

Sesuai etika pemanfaatan AI pada bagian 18 materi Pertemuan 12, AI digunakan sebagai *coding assistant* untuk:
- Mengaudit struktur repository P1–P11 dan memetakan endpoint aktual untuk peta kegagalan kelompok.
- Membantu merancang adaptasi `AppError`, centralized error handler, logger JSON dengan redaksi, validasi environment, dan graceful shutdown agar sesuai dengan stack P11 (Express 5 + Prisma 7).
- Menyusun skenario pengujian otomatis (`test.ts` dan `test-latihan-12.ts`).

Seluruh klaim perilaku telah diverifikasi dengan eksekusi pengujian nyata, `prisma generate`, `prisma migrate deploy`, dan `tsc --noEmit`. Tidak ada isi `.env`, token asli, atau credential yang dikirim atau disimpan ke repository.
