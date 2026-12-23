# Pertemuan 15 — Tugas Finalisasi dan Deployment
## REST API Sistem Informasi Absensi Organisasi

**Nama:** Nadya Zahra Aulia  
**NIM:** 240160221030  
**Kelas:** SI-VA

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Fitur Finalisasi Production (Cakupan Pertemuan 15)

1. **Production Build (`tsconfig.build.json`):** Mengompilasi TypeScript dengan `rewriteRelativeImportExtensions` ke folder `dist/` (`dist/server.js`); `npm start` menjalankan `node dist/server.js` tanpa `--experimental-strip-types`.
2. **Validasi Environment & Preflight (`scripts/preflight.ts`):** Memeriksa versi Node.js (`>=22.12.0`), seluruh variabel environment sekaligus (`KonfigurasiError`), keberadaan `dist/server.js`, menyamarkan kredensial URL database (`samarkanDatabaseUrl`), serta mengembalikan exit code `0` atau `1`.
3. **Pemisahan Liveness & Readiness (`src/routes/health.routes.ts`, `src/health/kesiapan.ts`):**
   - `GET /health` — liveness proses server tanpa dependensi database (`200`).
   - `GET /ready` — readiness memeriksa konfigurasi + `SELECT 1` database (`200` saat siap, `503` saat database gagal).
4. **Graceful Shutdown (`server.ts`, `scripts/test-shutdown.ts`):** Menangani `SIGINT` dan `SIGTERM` dengan batas waktu 10 detik, `server.closeIdleConnections()`, dan `disconnectPrisma()`.
5. **Artefak Docker & Ignore:** `Dockerfile` multi-stage (`node:22-alpine`, `npm ci`, `prisma generate`, `npm run build`, `npm prune --omit=dev`, `USER node`, `HEALTHCHECK` `/health`, `PORT=3015`), `compose.yaml` (`3015:3015`), `.dockerignore`, dan `.gitignore`.

---

## Konfigurasi Environment (`.env.example`)

| Variabel | Default | Keterangan |
|:--|:--|:--|
| `NODE_ENV` | `development` | `development`, `test`, atau `production` |
| `PORT` | `3015` | Port HTTP server |
| `HOST` | `127.0.0.1` | Host bind (`0.0.0.0` di Docker) |
| `APP_VERSION` | `1.0.0` | Versi aplikasi pada `/health` dan `/ready` |
| `LOG_LEVEL` | `info` | Tingkat log JSON (`debug`/`info`/`warn`/`error`) |
| `DATABASE_URL` | `file:./prisma/dev.db` | Wajib eksplisit di `production` |
| `JWT_SECRET` | *(Wajib min 32 karakter)* | Secret HS256 (bukan placeholder) |
| `JWT_EXPIRES_IN` | `15m` | Durasi token |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Origin whitelist |
| `RATE_LIMIT_WINDOW_MS` / `MAX` | `60000` / `100` | Global limiter |
| `AUTH_RATE_LIMIT_WINDOW_MS` / `MAX` | `60000` / `10` | Auth limiter |

---

## Cara Menjalankan & Verifikasi Production

```powershell
npm ci
Copy-Item .env.example .env
# Isi JWT_SECRET acak minimal 32 karakter di .env
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run typecheck
npm test
npm run build
npm run preflight
npm run test:shutdown
npm start
```

---

## Status Artefak & Runtime Docker

| Pemeriksaan | Status | Keterangan |
|:--|:--:|:--|
| Artefak Docker (`Dockerfile`, `compose.yaml`, `.dockerignore`) | **PASS** | Tersedia lengkap dan konsisten pada port `3015` (`USER node`, multi-stage) |
| Konfigurasi Statis | **PASS** | Validasi env & path dist/prisma konsisten |
| `docker build` / `docker run` / uji endpoint dalam container | **NOT VERIFIED** | Perangkat uji (`Windows 11 Home Build 26300`, `Intel Celeron N4020`, RAM `3.83 GB`, sisa disk `C:` `3.98 GB`) belum terpasang WSL 2 & Docker Desktop; instalasi tidak dipaksakan |

---

## Hasil Pengujian Aktual

Diverifikasi langsung pada direktori `Pertemuan-15/Tugas-Finalisasi/`:

```text
> npm run typecheck -> 0 error
> npm test -> 23 tests, 10 suites, 23 pass, 0 fail (termasuk /ready 503, HTTP 429, HTTP expired 401, 413)
> npm run build -> berhasil menghasilkan dist/server.js
```

**1. Graceful Shutdown (`npm run test:shutdown`):**

```text
=== GRACEFUL SHUTDOWN (dist/server.js) ===
Port: 64194 | Exit code: 0
{"waktu":"2026-12-21T14:16:07.317Z","tingkat":"info","pesan":"server berjalan","host":"127.0.0.1","port":64194,"environment":"production","version":"1.0.0","databaseUrl":"file:C:\\Users\\ASUS\\AppData\\Local\\Temp\\p15-shutdown-2c88f5bc0810453b.db"}
{"waktu":"2026-12-21T14:16:07.515Z","tingkat":"info","pesan":"request selesai","requestId":"39394756-ac16-4bc4-9f2b-5738a0543536","method":"GET","path":"/ready","status":200,"durasiMs":169.26}
{"waktu":"2026-12-21T14:16:07.539Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM"}
{"waktu":"2026-12-21T14:16:07.551Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}
=== IN-FLIGHT SIGTERM (BATAS_TUTUP_MS=10000) ===
Exit code: 0 | Client response: {"ok":true,"status":200,"body":{"success":true,"message":"request lambat selesai"}}
=== IN-FLIGHT SIGTERM (BATAS_TUTUP_MS=1) ===
Exit code: 1 | Client response: {"ok":false,"error":"fetch failed"}
```

**2. Preflight Development vs Production (`npm run preflight`):**

- `NODE_ENV=development`: **exit code `0`** (`buildSiap: true`, `masalah: []`)
- `NODE_ENV=production` tanpa `DATABASE_URL`: **exit code `1`** (`masalah: ["DATABASE_URL wajib diisi ketika NODE_ENV=production"]`)
- `NODE_ENV=production` lengkap: **exit code `0`** (`buildSiap: true`, `masalah: []`)

**3. Live `node dist/server.js` (`PORT=3015`) + `npm run client`:**

```text
GET /health -> 200
GET /ready -> 200
[client] OK GET /health -> 200
[client] OK GET /openapi.json -> OpenAPI 3.1.0
[client] OK GET /anggota tanpa token -> 401
[client] OK POST /auth/register -> 201
[client] OK POST /auth/login -> 200
[client] OK GET /anggota (dengan token) -> 200
[client] OK GET /absensi/rekap (dengan token) -> 200
```
