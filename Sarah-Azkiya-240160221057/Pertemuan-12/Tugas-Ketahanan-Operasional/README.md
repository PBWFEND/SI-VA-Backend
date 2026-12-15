# Tugas Ketahanan Operasional — Sistem Informasi Perpustakaan (Pertemuan 12)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Kelas:** SI-VA
- **Kelompok:** 6 (Raihan Anugrah Pratama, Yosep Adipura Herdi, Sarah Azkiya)
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Komponen Ketahanan Operasional (§20)

1. **`AppError` & Error Code Konsisten ([`src/errors/app-error.ts`](./src/errors/app-error.ts)):**
   Memisahkan `statusCode`, `code` (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`), `details`, dan `isOperational`.
2. **Centralized Error Handler ([`src/errors/error-handler.ts`](./src/errors/error-handler.ts)):**
   Menangani `AppError`, Prisma `P2002` (`409 CONFLICT`), Prisma `P2025` (`404 NOT_FOUND`), body JSON rusak (`400 VALIDATION_ERROR`), body > 100 KB (`413 VALIDATION_ERROR`), serta kegagalan internal (`500 INTERNAL`) tanpa membocorkan detail ke client.
3. **Structured JSON Logger & Redaksi ([`src/logger/logger.ts`](./src/logger/logger.ts)):**
   Menulis satu objek JSON per baris (`waktu`, `tingkat`, `pesan`, konteks) ke `stdout`/`stderr`, disertai fungsi `redaksi()` untuk menyembunyikan `password`, `token`, `authorization`, `secret`, dan `jwtSecret` menjadi `[REDACTED]`.
4. **Request Correlation & Durasi ([`src/middleware/request-context.middleware.ts`](./src/middleware/request-context.middleware.ts)):**
   Menambahkan header `X-Request-Id` (`randomUUID`) pada setiap request/response serta mencatat `durasiMs` ketika response selesai (`finish`).
5. **Konfigurasi Environment Tervalidasi & Immutable ([`src/config/env.ts`](./src/config/env.ts)):**
   Memvalidasi `NODE_ENV`, `PORT`, `DATABASE_URL`, `LOG_LEVEL`, `CORS_ORIGIN`, dan `JWT_SECRET` saat startup lalu membekukan objek dengan `Object.freeze`.
6. **Graceful Shutdown & Process Error Handlers ([`server.ts`](./server.ts)):**
   Menangani `SIGINT` dan `SIGTERM` dengan batas waktu 10 detik, menutup `server.close()`, memanggil `prisma.$disconnect()`, serta mencatat `unhandledRejection` dan menghentikan proses pada `uncaughtException`.

---

## Cara Menjalankan & Pengujian

```powershell
Copy-Item .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm test
npm start
```

---

## Hasil Pengujian Aktual

- **`npm run typecheck` (`tsc --noEmit`):** Lulus (`0` error).
- **`npm test` (`node --experimental-strip-types --test tests/ketahanan.test.ts`):** **5/5 test lulus (0 gagal)**:
  - Validasi `Object.freeze` konfigurasi & penolakan `PORT=abc`.
  - Redaksi field sensitif (`password`, `token`, `jwtSecret`) menjadi `[REDACTED]` di log JSON.
  - Korelasi `X-Request-Id` identik antara header HTTP dan JSON body.
  - Pemetaan Prisma `P2002` → `409 CONFLICT` dan `P2025` → `404 NOT_FOUND`.
  - Pemetaan `AppError` (`404`, `401`, `403`, `400`), malformed JSON (`400`), dan payload > 100 KB (`413`).
- **Uji Startup Konfigurasi Invalid (`PORT=abc node --experimental-strip-types server.ts`):**
  Berhenti dengan exit code `1` sebelum membuka port dan mencetak `Error: Konfigurasi PORT harus bilangan bulat positif 1-65535, diterima "abc"`.
