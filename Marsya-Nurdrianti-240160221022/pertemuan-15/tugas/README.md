# Tugas Pertemuan 15 — Finalisasi & Deployment Production

- **Mahasiswa:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Project:** Sistem Informasi Absensi Mahasiswa
- **Lokasi:** `Marsya-Nurdrianti-240160221022/pertemuan-15/tugas/`

## Ringkasan Implementasi

Backend REST API **Sistem Informasi Absensi Mahasiswa** siap produksi dengan:
- Build TypeScript terpisah (`tsconfig.build.json` → `dist/server.js`).
- Validasi environment ketat (`NODE_ENV`, `PORT`, `DATABASE_URL`, `LOG_LEVEL`, `SHUTDOWN_TIMEOUT_MS`, `CORS_ORIGIN`).
- Script `scripts/preflight.mjs` untuk memverifikasi environment dan keberadaan `dist/server.js` pada mode `production`.
- Endpoint liveness `GET /health` dan readiness `GET /ready` (mengecek SQLite).
- Centralized error handler (`src/middleware.ts`) dengan `AppError` eksplisit (`src/errors.ts`), pemetaan error Prisma, header `X-Request-Id`, dan `requestId` konsisten pada seluruh respons `400`/`404`/`500`.
- Logger JSON terstruktur (`src/logger.ts`) dengan hierarki `debug < info < warn < error < silent` dan redaksi data sensitif (`[REDACTED]`).
- Graceful shutdown `SIGINT`/`SIGTERM` dengan timeout `SHUTDOWN_TIMEOUT_MS` dan `prisma.$disconnect()`.
- Konfigurasi container (`Dockerfile` multi-stage Node 24 Alpine non-root `USER node`, `compose.yaml`, `.dockerignore`).

## Teknologi

Node.js `>= 22` (diuji pada `v24.15.0`), Express `5`, TypeScript `7`, Prisma ORM `7.10.1` (`@prisma/adapter-libsql`), SQLite, `tsx`, dan `dotenv`.

## Struktur Folder Penting

```text
tugas/
├── .dockerignore, .env.example, .gitignore, Dockerfile, compose.yaml
├── package.json, package-lock.json, tsconfig.json, tsconfig.build.json
├── prisma.config.ts, prisma/schema.prisma, prisma/migrations/20261102101455_init/
├── scripts/preflight.mjs
├── src/ (app, client, config, errors, logger, middleware, server, controller, routes, service)
├── test-api.ts
└── test-persistence.ts
```

## Instalasi dan Konfigurasi

```powershell
npm ci
Copy-Item .env.example .env
```

Isi `.env.example`:

| Variabel | Nilai Contoh | Keterangan |
|---|---|---|
| `NODE_ENV` | `production` | Mode runtime |
| `PORT` | `3000` | Bilangan bulat `1–65535` |
| `DATABASE_URL` | `file:/app/prisma/dev.db` | Untuk lokal gunakan `file:./prisma/dev.db` |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error`, atau `silent` |
| `SHUTDOWN_TIMEOUT_MS` | `10000` | Bilangan bulat `1000–120000` (ms) |
| `CORS_ORIGIN` | `http://localhost:3000,http://localhost:5173` | Daftar origin dipisahkan koma |

## Perintah Menjalankan

```powershell
npm run build              # prisma generate && tsc -p tsconfig.build.json
npm run typecheck          # tsc --noEmit
npx prisma migrate deploy  # terapkan migrasi ke database target
npm run preflight          # validasi env (+ dist/server.js pada production)
npm test                   # tsx test-api.ts
npm run test:persistence   # tsx test-persistence.ts
npm start                  # node dist/server.js
```

## Endpoint Pemeriksaan & API

| Method | Path | Fungsi |
|---|---|---|
| `GET` | `/` | Status server & identitas |
| `GET` | `/health` | Liveness (`200 {"status":"ok"}`) |
| `GET` | `/ready` | Readiness database (`200` / `503`) |
| `GET` | `/api/health` | Alias health check lama |
| `GET/POST` | `/api/absensi` | Daftar (filter `nim`, `status`, `tanggal`) & tambah absensi |
| `GET/PATCH/DELETE` | `/api/absensi/:id` | Detail, ubah parsial, dan hapus (`204`) |

## Database dan Migration

Menggunakan SQLite melalui Prisma ORM dengan migrasi `prisma/migrations/20261102101455_init/migration.sql`. File `.env`, `node_modules/`, `dist/`, `generated/`, dan `prisma/*.db` diabaikan oleh `.gitignore`.

## Docker Compose

File `Dockerfile`, `compose.yaml` (named volume `absensi-data`, healthcheck `/ready`, `init: true`, `stop_grace_period: 15s`), dan `.dockerignore` sudah disiapkan. **Docker CLI tidak tersedia di lingkungan pengujian ini**, sehingga pengujian `docker build` dan `docker compose` berstatus **NOT TESTED / BLOCKED**.

## Hasil Pengujian Aktual (2026-12-29)

Dijalankan dengan Node.js `v24.15.0`, Prisma `7.10.1`, dan database sementara `prisma/p15-tugas-temp.db` (dihapus setelah pengujian):

- `npm ci` → **PASS** (`added 232 packages`)
- `npm run build` → **PASS** (`Generated Prisma Client (7.10.1) to .\generated` & kompilasi `dist/`)
- `npm run typecheck` → **PASS** (0 error TypeScript)
- `npx prisma migrate deploy` → **PASS** (`20261102101455_init` diterapkan)
- `npm run preflight` (production) → **PASS** (`Preflight berhasil (production): konfigurasi dan dist/server.js valid.`)
- `npm test` (`tsx test-api.ts`) → **`22/22 PASS`**
- `npm run test:persistence` (`tsx test-persistence.ts`) → **`6/6 PASS`**
- Probe live `node dist/server.js` (port `3415`):
  - `GET /health` → `200 {"status":"ok"}`
  - `GET /ready` → `200 {"status":"ready","database":"connected"}`
  - `GET /api/absensi/abc` (header `x-request-id: p15-req-check`) → `400`, header `p15-req-check`, body `{"success":false,"code":"VALIDATION_ERROR","message":"ID absensi harus berupa bilangan bulat positif","requestId":"p15-req-check"}`
- Graceful shutdown via `child.kill('SIGTERM')` pada Windows tidak meneruskan sinyal POSIX ke handler JS (perilaku OS/libuv), sehingga uji penuh sinyal disarankan pada Linux/container atau interaktif `Ctrl+C`.
- Docker build / compose → **NOT TESTED / BLOCKED** (Docker CLI tidak terpasang).
