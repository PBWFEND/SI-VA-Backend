# Tugas Pertemuan 12 — Ketahanan Operasional Backend (Error Handling, Logging, Konfigurasi)

- **Mahasiswa**: Nabilla Natasya Putri (`240160221029`)
- **Studi Kasus**: Sistem Informasi Absensi Organisasi/Mahasiswa
- **Stack**: TypeScript, Node.js 22, Express.js 5, Prisma ORM 7, SQLite (`better-sqlite3`)

## Fitur Ketahanan yang Diimplementasikan
1. **Error Handling Terpusat (`src/errors/app-error.ts`, `src/errors/error-handler.ts`)**
   - Membedakan *operational error* (`AppError`, Prisma `P2002`/`P2025`, `body-parser` `entity.too.large`/`entity.parse.failed`, error JWT) dan *programming error* (`500 INTERNAL` tanpa membocorkan stack trace).
   - Format respons error konsisten: `{ success: false, code, message, details?, requestId }`.
   - Mendukung kode error: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `TOO_MANY_REQUESTS`, `INTERNAL`.
2. **Structured JSON Logger (`src/logger/logger.ts`)**
   - Setiap baris log berupa JSON satu baris dengan field `waktu`, `tingkat`, `pesan`, dan konteks.
   - Mendukung level `debug`, `info`, `warn`, `error` (`stdout` untuk `debug`/`info`, `stderr` untuk `warn`/`error`).
   - Redaksi otomatis kunci sensitif (`password`, `passwordHash`, `token`, `authorization`, `secret`) menjadi `"[REDACTED]"`.
3. **Korelasi Request & Akses Log (`src/middleware/request-context.middleware.ts`)**
   - Menempelkan `X-Request-Id` pada setiap response dan mencatat durasi pemrosesan (`durasiMs`) pada event `finish`.
4. **Validasi Konfigurasi Startup (`src/config/env.ts`)**
   - Memvalidasi `NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET` (min 32 byte), `JWT_EXPIRES_IN`, `LOG_LEVEL`, `CORS_ORIGIN`, dan konfigurasi rate limit sebelum `app.listen()`, lalu membekukan objek konfigurasi dengan `Object.freeze()`.
5. **Graceful Shutdown (`server.ts`)**
   - Menangani `SIGINT`, `SIGTERM`, `unhandledRejection`, dan `uncaughtException` untuk menutup server HTTP serta memutus koneksi Prisma (`prisma.$disconnect()`) dengan rapi.

## Cara Menjalankan
```bash
npm install
copy .env.example .env
# Isi JWT_SECRET minimal 32 karakter pada .env
npx prisma migrate deploy
npx prisma generate
npm run typecheck
npm test
npm start
```
