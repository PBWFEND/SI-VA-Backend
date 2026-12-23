# Pertemuan 12 — Tugas Ketahanan Operasional
## Error Handling, Structured Logging, dan Konfigurasi

**Nama:** Nadya Zahra Aulia  
**NIM:** 240160221030  
**Kelas:** SI-VA

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Ringkasan Implementasi (Cakupan Pertemuan 12)

Melanjutkan Pertemuan 9–11, modul ini berfokus pada **ketahanan operasional** tanpa mencampurkan fitur pertemuan selanjutnya:

- **`AppError` & Kode Error Konsisten (`src/errors/app-error.ts`):** `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `TOO_MANY_REQUESTS`, `INTERNAL`, beserta `isOperational`.
- **Error Handler Terpusat (`src/errors/error-handler.ts`):** Memetakan `AppError`, body parser (`entity.parse.failed` → `400`, `entity.too.large` → `413`), Prisma (`P2002` → `409`, `P2025` → `404`, `P2003` → `409`), dan error tak terduga → `500 INTERNAL` tanpa membocorkan stack trace atau pesan DB ke client.
- **Structured JSON Logger (`src/logger/logger.ts`):** Menulis 1 objek JSON per baris (`waktu`, `tingkat`, `pesan`, `requestId`, `durasiMs`), memisahkan `stdout`/`stderr`, menyaring level (`LOG_LEVEL`), serta meredaksi kunci sensitif (`password`, `passwordHash`, `authorization`, `token`, `jwt_secret`, `cookie`) menjadi `[REDACTED]`.
- **Request Correlation (`src/middleware/request-context.middleware.ts`):** Menyematkan `X-Request-Id` UUID pada header respons dan body JSON, serta mencatat `durasiMs` pada event `finish`.
- **Validasi Environment Fail-Fast (`src/config/env.ts`):** Memvalidasi seluruh variabel saat startup, mengumpulkan semua error dalam `KonfigurasiError`, membekukan konfigurasi dengan `Object.freeze`, dan menyamarkan kredensial URL melalui `samarkanDatabaseUrl`.
- **Graceful Shutdown (`server.ts`):** Menangani `SIGINT`/`SIGTERM` dengan timeout 10 detik, `server.closeIdleConnections()`, penutupan Prisma (`disconnectPrisma()`), serta pencatatan `unhandledRejection` & `uncaughtException`.

---

## Konfigurasi Environment (`.env.example`)

| Variabel | Default | Aturan |
|:--|:--|:--|
| `NODE_ENV` | `development` | `development`, `test`, atau `production` |
| `PORT` | `3012` | Bilangan bulat positif `1`–`65535` |
| `HOST` | `127.0.0.1` | Alamat bind server |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, atau `error` |
| `DATABASE_URL` | `file:./prisma/dev.db` | Wajib diisi di `production` |
| `JWT_SECRET` | *(Wajib min 32 karakter)* | Bukan kosong / bukan placeholder |
| `JWT_EXPIRES_IN` | `15m` | Format angka + `s`/`m`/`h`/`d` |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Whitelist origin |
| `RATE_LIMIT_WINDOW_MS` / `MAX` | `60000` / `100` | Bilangan bulat positif |
| `AUTH_RATE_LIMIT_WINDOW_MS` / `MAX` | `60000` / `10` | Bilangan bulat positif |

---

## Cara Menjalankan & Menguji

```powershell
npm ci
Copy-Item .env.example .env
# Isi JWT_SECRET acak minimal 32 karakter di .env
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run typecheck
npm test
npm start
```

---

## Hasil Pengujian Aktual

Diverifikasi langsung pada direktori `Pertemuan-12/Tugas-Ketahanan-Operasional/`:

```text
> pertemuan-12-ketahanan-operasional-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-12-ketahanan-operasional-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 12 - Kelas AppError & Validasi Konfigurasi Environment
  ✔ AppError dan factory (termasuk forbiddenError) membawa statusCode, code, details, dan isOperational (252.4582ms)
  ✔ bacaKonfigurasi mengumpulkan seluruh error env sekaligus dalam KonfigurasiError & Object.freeze (6.1518ms)
✔ Pertemuan 12 - Kelas AppError & Validasi Konfigurasi Environment (284.8313ms)
▶ Pertemuan 12 - Structured JSON Logger & Redaksi Informasi Sensitif
  ✔ redaksi menyamarkan field sensitif dan LOG_LEVEL=warn menyaring debug/info (8.9003ms)
✔ Pertemuan 12 - Structured JSON Logger & Redaksi Informasi Sensitif (9.3193ms)
▶ Pertemuan 12 - Error Handler Terpusat, Pemetaan Prisma, & Korelasi X-Request-Id
  ✔ mengembalikan format error konsisten dengan code, requestId == X-Request-Id, dan pemetaan Prisma/body parser (828.2952ms)
✔ Pertemuan 12 - Error Handler Terpusat, Pemetaan Prisma, & Korelasi X-Request-Id (828.8505ms)
ℹ tests 4
ℹ suites 3
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 4251.6799
```

**Uji Gagal Konfigurasi saat Start (`PORT=abc node --experimental-strip-types server.ts`):**

```text
{"waktu":"2026-12-21T13:19:19.991Z","tingkat":"error","pesan":"Konfigurasi environment tidak valid:\n- PORT harus berupa bilangan bulat positif, diterima \"abc\""}
invalid_port_exit=1
```

- `npx prisma migrate deploy` & `npm run db:seed` (pada SQLite sementara): **PASS**.
