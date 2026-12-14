# Tugas Ketahanan Operasional — Sistem Informasi Perpustakaan (Pertemuan 12)

- **Nama:** Alya Ayu Meysha
- **NIM:** `240160221003`
- **Kelas:** SI-VA

---

## Ringkasan Perubahan dari Pertemuan 11

Proyek **Sistem Informasi Perpustakaan** diperluas dengan lapisan ketahanan operasional:

1. **Konfigurasi Environment Tervalidasi & Beku ([`src/config/env.ts`](src/config/env.ts)):**
   - Memvalidasi `NODE_ENV`, `PORT` (bilangan bulat positif), `DATABASE_URL`, `LOG_LEVEL` (`debug`/`info`/`warn`/`error`), `CORS_ORIGIN`, `JWT_SECRET` (wajib minimal 32 byte), `JWT_EXPIRES_IN`, serta `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX`.
   - Proses berhenti saat startup jika `PORT` atau `JWT_SECRET` tidak valid (fail-fast sebelum server membuka port).
   - Membekukan konfigurasi dengan `Object.freeze(muatKonfigurasi())`.
2. **Structured JSON Logger & Redaksi Otomatis ([`src/logger/logger.ts`](src/logger/logger.ts)):**
   - Menulis JSON per baris dengan `waktu`, `tingkat`, `pesan`, dan konteks; memisahkan `stdout` (`debug`/`info`) dan `stderr` (`warn`/`error`).
   - Melakukan redaksi rekursif (`"[REDACTED]"`) pada kunci sensitif: `password`, `passwordHash`, `katasandi`, `token`, `authorization`, `secret`, `jwt_secret`, `cookie`.
3. **Konteks Request ([`src/middleware/request-context.middleware.ts`](src/middleware/request-context.middleware.ts)):**
   - `beriRequestId` menghasilkan UUID per permintaan pada `X-Request-Id`.
   - `catatAkses` mencatat `requestId`, `method`, `path`, `status`, dan `durasiMs` setelah respons selesai (`finish`).
4. **Error Handling Terpusat ([`src/errors/app-error.ts`](src/errors/app-error.ts), [`src/errors/error-handler.ts`](src/errors/error-handler.ts), [`src/middleware/not-found.middleware.ts`](src/middleware/not-found.middleware.ts)):**
   - `AppError` mendukung kode: `VALIDATION_ERROR` (`400`), `UNAUTHORIZED` (`401`), `FORBIDDEN` (`403`), `NOT_FOUND` (`404`), `CONFLICT` (`409`), `RATE_LIMITED` (`429`), dan `INTERNAL` (`500`).
   - Seluruh controller (`auth`, `buku`, `anggota`, `protected`), middleware (`auth`, `validation`, `security` rate limiter), dan handler 404 (`tanganiTidakDitemukan`) meneruskan kegagalan ke satu `errorHandler` terpusat.
   - `errorHandler` memetakan `AppError`, error `express.json()` (`entity.parse.failed` -> `400`, `entity.too.large` -> `413`), serta `Prisma.PrismaClientKnownRequestError` (`P2002` -> `409 CONFLICT`, `P2025` -> `404 NOT_FOUND`), tanpa membocorkan stack trace ke *client*.
5. **Penghentian Terkendali & Error Proses ([`server.ts`](server.ts)):**
   - Menangani `SIGINT` dan `SIGTERM` lewat `tutupDenganAman` (`server.close()` -> `prisma.$disconnect()` dengan batas waktu 10 detik `.unref()`).
   - Mencatat `unhandledRejection` dan menghentikan proses secara bersih pada `uncaughtException`.

---

## Cara Menjalankan

```bash
npm install
cp .env.example .env
# Isi JWT_SECRET minimal 32 byte acak pada .env
npx prisma generate
npx prisma migrate deploy
npm start
```

---

## Catatan Pengujian & Verifikasi

| Skenario Uji | HTTP Status | Kode Error | Hasil |
|:-------------|:-----------:|:-----------|:------|
| Startup dengan `PORT=abc` / `JWT_SECRET` `< 32 byte` | - (exit non-0) | - | Lulus (fail-fast saat startup) |
| `GET /health` | `200` | - | Lulus (`X-Request-Id` tersedia) |
| `GET /tidak-ada` | `404` | `NOT_FOUND` | Lulus (`requestId` == `X-Request-Id`) |
| `GET /protected/me` tanpa token | `401` | `UNAUTHORIZED` | Lulus |
| `GET /protected/pengguna` dengan role `mahasiswa` | `403` | `FORBIDDEN` | Lulus |
| `GET /buku?minStok=abc` | `400` | `VALIDATION_ERROR` | Lulus |
| `POST /buku` payload kosong `{}` | `400` | `VALIDATION_ERROR` | Lulus (`details` lengkap) |
| `POST /auth/login` JSON rusak `{broken` | `400` | `VALIDATION_ERROR` | Lulus (`Body JSON tidak valid`) |
| Melebihi `RATE_LIMIT_MAX` | `429` | `RATE_LIMITED` | Lulus |
| Pemetaan Prisma `P2002` & `P2025` via `errorHandler` | `409` / `404` | `CONFLICT` / `NOT_FOUND` | Lulus (verifikasi unit `errorHandler`) |

- `npx prisma validate`, `npx prisma generate`, `npx prisma migrate deploy`, dan `npx tsc --noEmit` lulus dengan `exit code 0`.
- *Catatan environment Windows:* dependensi native `better-sqlite3@13.0.3` gagal dibangun ulang pada Node v24 tanpa Visual Studio C++ Build Tools sehingga eksekusi query SQLite runtime tidak dijalankan pada environment ini.
