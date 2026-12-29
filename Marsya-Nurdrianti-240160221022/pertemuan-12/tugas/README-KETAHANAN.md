# Tugas Ketahanan Operasional — SI-VA

**Nama:** Marsya Nurdrianti  
**NIM:** 240160221022  
**Project:** Sistem Informasi Absensi Mahasiswa

## Lapisan ketahanan yang diterapkan

1. `AppError` (`src/errors.ts`) menjadi bentuk error aplikasi dengan `statusCode`, `code`, `message`, dan opsional `details` (ditulis tanpa *parameter properties* agar kompatibel penuh dengan `node --experimental-strip-types` di Node.js 24). Kode utama: `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `DATABASE_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `PAYLOAD_TOO_LARGE`, `TOO_MANY_REQUESTS`, dan `INTERNAL_ERROR`. Tersedia pula helper `validationError`, `unauthorizedError`, `forbiddenError`, `notFoundError`, dan `conflictError`.
2. Seluruh validasi `400` dan `NotFoundError` `404` pada `src/controller/absensi.controller.ts` kini melempar `AppError` dan diteruskan ke `next(error)` menuju centralized error handler `errorHandler` (`src/middleware.ts`). Semua response error selalu menyertakan `success: false`, `code`, `message`, dan `requestId` (serta `details` jika tersedia).
3. Pemetaan Prisma (`prismaError` di `src/middleware.ts`): `P2002` → 409 `CONFLICT`; `P2025` → 404 `NOT_FOUND`; `P2003` → 400 `VALIDATION_ERROR`; kode Prisma lain yang dikenali (`P1*`/`P2*`) → 500 `DATABASE_ERROR`.
4. Logger JSON terstruktur (`src/logger.ts`) mencatat `timestamp`, `level`, `event`, dan konteks dengan hierarki prioritas `LOG_LEVEL` (`debug < info < warn < error < silent`). Field yang mengandung `password`, `token`, `authorization`, `cookie`, `secret`, atau `apiKey` disamarkan rekursif menjadi `[REDACTED]`.
5. Middleware request (`src/middleware.ts`) menetapkan `X-Request-Id` dan mencatat durasi request (`durationMs`) dalam milidetik. Request ID dari client diterima hanya jika formatnya aman (`^[\w.-]{1,100}$`); selain itu dibuat UUID baru.
6. Konfigurasi (`src/config.ts`) memvalidasi `PORT` (`1–65535`), `DATABASE_URL` (SQLite `file:`), dan `LOG_LEVEL` (`debug`, `info`, `warn`, `error`, `silent`) dengan pesan error yang menyebut nama variabel dan nilai yang diterima.
7. Server (`src/server.ts`) menangani `SIGINT` dan `SIGTERM`, menutup HTTP server, memutus Prisma, dan memiliki batas waktu shutdown 10 detik. Kegagalan proses fatal (`uncaughtException` dan `unhandledRejection`) dicatat dan memicu penghentian terkendali.

## Perbaikan yang dilakukan pada audit Pertemuan 12

- Menghapus *TypeScript parameter property* di `src/errors.ts` yang sebelumnya memicu `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX` saat dijalankan dengan `node --experimental-strip-types`.
- Mengalihkan seluruh response error `400` dan `404` di `src/controller/absensi.controller.ts` ke centralized `errorHandler` agar konsisten menyertakan `requestId`.
- Memperbaiki hierarki `LOG_LEVEL` di `src/logger.ts` (sebelumnya hanya memeriksa `!== "silent"`, sehingga log `info` tetap tercetak pada `LOG_LEVEL=warn`).
- Menambahkan dukungan level `debug` dan pesan error yang lebih informatif pada `src/config.ts`.
- Menambahkan unit test ketahanan tanpa dependency eksternal di `test-ketahanan.ts`.

## Menjalankan project

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma generate
npm run dev
```

`prisma/migrations/` harus ikut commit; `.env`, `node_modules/`, file database lokal, dan client hasil generate tidak boleh di-commit.

## Hasil pengujian unit ketahanan (aktual)

Dijalankan pada `2026-12-29` dengan Node.js `v24.15.0` tanpa `node_modules`:

```text
node --experimental-strip-types --test test-ketahanan.ts
```

Ringkasan output aktual:

```text
✔ AppError helpers mengembalikan status HTTP dan kode yang sesuai (0.705ms)
✔ prismaError memetakan P2002, P2025, P2003, dan kode P1*/P2* lainnya (0.1684ms)
✔ logger redact menyamarkan password, token, authorization, cookie, secret, apiKey (0.241ms)
✔ logger menghormati hierarki LOG_LEVEL: debug < info < warn < error < silent (2.3976ms)
✔ requestContext menetapkan X-Request-Id dan errorHandler menyertakan requestId (2.6873ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 321.2431
```

## Hasil pengujian integrasi penuh (aktual)

Dijalankan pada `2026-12-29` dengan Node.js `v24.15.0`, Prisma `7.10.1`, dan database SQLite sementara `prisma/test-temp.db` (dihapus setelah pengujian):

1. **Instalasi & Prisma:** `npm ci` (`added 229 packages in 14s`), `npx prisma generate` (`Generated Prisma Client (7.10.1) to .\generated`), `npx prisma migrate deploy` (migrasi `20261102101455_init` diterapkan).
2. **Integrasi `test-api.ts`:** **22/22 PASS** (seluruh endpoint `/`, `/api/health`, `GET/POST/PATCH/DELETE /api/absensi`, 400 validasi, 404 not found, 204 no content, dan middleware 404; seluruh log terstruktur berisi `requestId` dan `durationMs`).
3. **Kompatibilitas kontrak Pertemuan 13 (`test-endpoints.test.ts`, tanpa mengubah file P13):** **11/11 PASS**, termasuk assertion `requestId: "test-contract-001"` pada `GET /api/absensi/abc`.
4. **Startup & Validasi Environment:**
   - `PORT=abc` → gagal sebelum membuka port (`exit code 1`, pesan: `Error: Konfigurasi PORT harus berupa bilangan bulat 1-65535, diterima "abc"`).
   - `PORT=3412` → `server.started` tercatat, `GET /api/health` mengembalikan `200 {"success":true,"message":"API dan database terhubung"}`.

## Keterbatasan pengujian saat ini

- **Graceful shutdown (`SIGTERM`/`SIGINT`):** diuji di Windows menggunakan `child.kill("SIGTERM")`. Pada Windows, `libuv` menghentikan child process secara langsung (`code=null signal=SIGTERM`) tanpa meneruskan sinyal POSIX ke handler JavaScript, sehingga log `server.shutdown.started` dan `server.shutdown.completed` belum terverifikasi otomatis lewat `child.kill`. Pengujian penuh `SIGINT` (`Ctrl+C`) atau `SIGTERM` pada lingkungan Linux/container tetap disarankan.

## Checklist sebelum push

- [x] Unit test ketahanan `test-ketahanan.ts` lulus (`5/5 PASS`).
- [x] `npm ci` berhasil (`229` packages).
- [x] `npx prisma generate` berhasil (`7.10.1`).
- [x] `npx prisma migrate deploy` berhasil pada DB sementara (`20261102101455_init`).
- [x] Pengujian integrasi HTTP penuh (`test-api.ts`) lulus (`22/22 PASS`).
- [x] Kompatibilitas kontrak Pertemuan 13 (`test-endpoints.test.ts`) lulus (`11/11 PASS`).
- [x] Validasi environment salah (`PORT=abc`) dan startup `/api/health` lulus.
- [ ] Uji graceful shutdown via `Ctrl+C` (interaktif) / `SIGTERM` di lingkungan Linux/container.
- [x] `node_modules/`, `.env`, `prisma/*.db`, dan `generated/` tidak ikut commit.
- [x] `prisma/migrations/` tetap ikut commit.
