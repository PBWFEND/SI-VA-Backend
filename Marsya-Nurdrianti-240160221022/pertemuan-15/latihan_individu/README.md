# Latihan Individu Pertemuan 15 — Finalisasi & Production Readiness

- **Mahasiswa:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Project:** Sistem Informasi Absensi Mahasiswa
- **Lokasi:** `Marsya-Nurdrianti-240160221022/pertemuan-15/latihan_individu/`

## Tujuan dan Ringkasan Implementasi

Latihan ini menyiapkan konfigurasi production, validasi environment terpusat (`PORT`, `DATABASE_URL`, `LOG_LEVEL`, `SHUTDOWN_TIMEOUT_MS`, `CORS_ORIGIN`), script `preflight.mjs`, endpoint `/health` dan `/ready`, middleware CORS berbasis allowlist, centralized error handler dengan `requestId`, hierarki logger JSON (`debug < info < warn < error < silent`), serta build TypeScript (`dist/server.js`) dan konfigurasi Docker.

Seluruh referensi `BATAS_TUTUP_MS` telah diseragamkan menjadi **`SHUTDOWN_TIMEOUT_MS`**.

## Teknologi

Node.js `>= 22` (diuji pada `v24.15.0`), Express `5`, TypeScript `7`, Prisma ORM `7.10.1` (`@prisma/adapter-libsql`), SQLite, `tsx`, dan `dotenv`.

## Struktur Penting

```text
latihan_individu/
├── .dockerignore, .env.example, .gitignore, Dockerfile, compose.yaml
├── package.json, package-lock.json, tsconfig.json, tsconfig.build.json
├── prisma.config.ts, prisma/schema.prisma, prisma/migrations/20261102101455_init/
├── scripts/preflight.mjs
├── src/ (app, client, config, errors, logger, middleware, server, controller, routes, service)
└── test-latihan-15.ts
```

## Instalasi dan Konfigurasi

```powershell
npm ci
Copy-Item .env.example .env
```

Variabel pada `.env.example`:

| Variabel | Nilai Contoh | Keterangan |
|---|---|---|
| `NODE_ENV` | `production` | Mode runtime (`production` mewajibkan variabel & `dist/server.js`) |
| `PORT` | `3000` | Bilangan bulat `1–65535` |
| `DATABASE_URL` | `file:./prisma/dev.db` | Koneksi SQLite berawalan `file:` |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error`, atau `silent` |
| `SHUTDOWN_TIMEOUT_MS` | `10000` | Bilangan bulat `1000–120000` (ms) |
| `CORS_ORIGIN` | `http://localhost:3000,http://localhost:5173` | Daftar origin dipisahkan koma |

## Perintah Menjalankan

```powershell
npm run build        # prisma generate && tsc -p tsconfig.build.json
npm run typecheck    # tsc --noEmit
npx prisma migrate deploy
npm run preflight    # validasi environment (+ dist/server.js pada production)
npm test             # tsx test-latihan-15.ts
npm start            # node dist/server.js
```

## Endpoint Pemeriksaan

- `GET /health` → `200 {"status":"ok"}` (liveness proses HTTP).
- `GET /ready` → `200 {"status":"ready","database":"connected"}` atau `503 {"status":"not_ready","database":"unavailable"}` (readiness database).
- `GET /api/health` → alias kompatibilitas health check lama.

## Database dan Migration

Menggunakan SQLite melalui Prisma ORM dengan migrasi `prisma/migrations/20261102101455_init/migration.sql`. Jangan commit file `.env`, `node_modules/`, `dist/`, `generated/`, atau `prisma/*.db`.

## Docker

File `Dockerfile` (multi-stage Node 24 Alpine, `USER node`), `compose.yaml`, dan `.dockerignore` tersedia. **Docker CLI tidak tersedia di lingkungan pengujian ini**, sehingga `docker build` dan `docker compose` berstatus **NOT TESTED / BLOCKED**.

## Hasil Pengujian Aktual (2026-12-29)

Dijalankan dengan Node.js `v24.15.0` dan database sementara `prisma/p15-li-temp.db` (dihapus setelah pengujian):

- `npm ci` → **PASS** (`added 232 packages`)
- `npm run build` → **PASS** (`Generated Prisma Client (7.10.1) to .\generated` & kompilasi `dist/`)
- `npm run typecheck` → **PASS** (0 error TypeScript)
- `npx prisma migrate deploy` → **PASS** (`20261102101455_init` diterapkan)
- `npm run preflight` (production) → **PASS** (`Preflight berhasil (production): konfigurasi dan dist/server.js valid.`)
- `npm test` (`tsx test-latihan-15.ts`) → **`10/10 PASS`** (validasi `CORS_ORIGIN`, tolak `PORT=70000`, laporan 5 error env sekaligus, preflight dev/prod/tanpa `dist/`, `/health`, `/ready`, allowlist CORS).
- Docker build / compose → **NOT TESTED / BLOCKED** (Docker CLI tidak terpasang).
