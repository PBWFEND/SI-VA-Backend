# Tugas Individu Pertemuan 15 — Finalisasi & Kesiapan Deployment API Sistem Informasi Absensi Mahasiswa

- **Nama:** Della Kartika
- **NIM:** 240160221008
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Pertemuan:** 15 — Finalisasi dan Kesiapan Deployment
- **Studi Kasus:** Sistem Informasi Absensi Mahasiswa (`anggota` dan `absensi`)

---

## 1. Deskripsi Tugas

Proyek pada `Tugas-Finalisasi-Deployment/` memfinalisasi REST API **Sistem Informasi Absensi Mahasiswa** (yang dibangun secara bertahap dari Pertemuan 8–14 menggunakan Express 5, TypeScript, Prisma ORM 7 + SQLite LibSQL, OpenAPI 3.1.0, structured logging, dan centralized error handling) menjadi backend yang siap dideploy secara terisolasi tanpa mengubah folder `pertemuan-1/` sampai `pertemuan-14/`.

---

## 2. Tujuan

1. Memisahkan konfigurasi TypeScript untuk pemeriksaan tipe (`tsconfig.json` dengan `noEmit: true`) dan kompilasi produksi ke JavaScript (`tsconfig.build.json` menuju `dist/`).
2. Memvalidasi seluruh environment variable sekaligus di awal startup (`bacaKonfigurasi`), mewajibkan `DATABASE_URL` pada `NODE_ENV=production`, membekukan konfigurasi dengan `Object.freeze`, dan menyamarkan kredensial URL database (`samarkanDatabaseUrl`).
3. Memisahkan endpoint **liveness** (`GET /health`) dari **readiness** (`GET /ready` yang menguji `SELECT 1` pada database SQLite melalui `susunKesiapan`).
4. Menerapkan *graceful shutdown* (`SIGTERM` / `SIGINT`), penghentian server HTTP secara aman setelah request aktif selesai, pemutusan koneksi Prisma (`prisma.$disconnect()`), batas waktu shutdown (`SHUTDOWN_TIMEOUT_MS`), serta penanganan `unhandledRejection` dan `uncaughtException`.
5. Menyediakan pemeriksaan pra-deploy (`scripts/preflight.ts`), `.env.example`, `.gitignore`, `.dockerignore`, multi-stage `Dockerfile`, dan `compose.yaml`.

---

## 3. Teknologi

- **Runtime:** Node.js `v24.15.0` (syarat minimum `>=22.12.0`)
- **Framework HTTP:** Express `^5.3.0`
- **Bahasa & Compiler:** TypeScript `^7.0.2`
- **ORM & Database:** Prisma ORM `^7.10.1` + `@prisma/adapter-libsql` (SQLite)
- **Konfigurasi Environment:** `dotenv` `^18.0.9`
- **Pengujian:** `node:test` dan `node:assert/strict` (unit & integration test)
- **Kontainerisasi (manifes):** Docker multi-stage build (`node:22-alpine`) & Docker Compose v2

---

## 4. Struktur Project

```text
Tugas-Finalisasi-Deployment/
├── app.ts
├── server.ts
├── client.ts
├── Dockerfile
├── compose.yaml
├── package.json
├── prisma.config.ts
├── tsconfig.json
├── tsconfig.build.json
├── .env.example
├── .gitignore
├── .dockerignore
├── scripts/
│   └── preflight.ts
├── prisma/
│   ├── schema.prisma
│   ├── initDb.ts
│   └── migrations/
├── src/
│   ├── app.ts
│   ├── config/
│   │   ├── client.ts
│   │   ├── env.ts
│   │   ├── jenis.ts
│   │   └── shutdown.ts
│   ├── controller/
│   │   └── absensiController.ts
│   ├── docs/
│   │   ├── halaman.ts
│   │   ├── openapi.ts
│   │   └── skema.ts
│   ├── errors/
│   │   ├── AppError.ts
│   │   └── prismaErrorMapper.ts
│   ├── health/
│   │   └── kesiapan.ts
│   ├── logger/
│   │   ├── logger.ts
│   │   └── redact.ts
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   ├── notFoundHandler.ts
│   │   └── requestLogger.ts
│   ├── routes/
│   │   ├── absensiRoutes.ts
│   │   ├── docs.routes.ts
│   │   └── health.routes.ts
│   ├── service/
│   │   └── absensiService.ts
│   ├── types/
│   │   └── express.d.ts
│   └── validation/
│       └── absensiValidation.ts
└── tests/
    ├── helpers.ts
    ├── unit/
    │   ├── absensiValidation.test.ts
    │   ├── dokumen.test.ts
    │   ├── kesiapan.test.ts
    │   ├── konfigurasi.test.ts
    │   └── shutdown.test.ts
    └── integration/
        ├── absensi.test.ts
        ├── integrasi.test.ts
        └── kesiapan.test.ts
```

---

## 5. Implementasi Utama

1. **Konfigurasi Tervalidasi (`src/config/env.ts`, `src/config/jenis.ts`)**
   - `bacaKonfigurasi(rawEnv)` memvalidasi `NODE_ENV`, `PORT`, `DATABASE_URL`, `LOG_LEVEL`, `CORS_ORIGIN`, dan `SHUTDOWN_TIMEOUT_MS` sekaligus, mengumpulkan seluruh masalah ke dalam `KonfigurasiError.masalah`, dan mewajibkan `DATABASE_URL` ketika `NODE_ENV=production`.
   - Objek hasil dikembalikan dalam keadaan `Object.freeze(...)`.
   - `samarkanDatabaseUrl()` menyamarkan `user:password@` menjadi `***@` sebelum dicatat ke log startup atau output `preflight`.
   - `logger.ts` dan `errorHandler.ts` membaca konfigurasi secara *lazy* melalui `ambilKonfigurasi()` sehingga environment pengujian dapat diisolasi dengan aman.

2. **Liveness vs Readiness (`src/health/kesiapan.ts`, `src/routes/health.routes.ts`)**
   - `GET /health` (**liveness**): hanya mengecek proses hidup dan mengembalikan `status: "ok"`, `environment`, `version`, `uptimeDetik`, `requestId`, dan `timestamp`.
   - `GET /ready` (**readiness**): memanggil `susunKesiapan()` dengan verifikasi konfigurasi serta query `SELECT 1` ke SQLite via Prisma. Mengembalikan HTTP `200` (`status: "siap"`) jika sehat, atau HTTP `503` (`status: "belum"`) jika database gagal dijangkau.
   - Kedua endpoint dan skemanya (`ResponsSehat`, `ResponsSiap`) terdokumentasi di `src/docs/openapi.ts`.

3. **Build Produksi & Entrypoint (`tsconfig.build.json`, `app.ts`, `server.ts`, `package.json`)**
   - `npm run build` membersihkan `dist/` lalu mengompilasi `app.ts`, `server.ts`, `src/**/*.ts`, dan `generated/**/*.ts` melalui `tsconfig.build.json`.
   - `npm start` menjalankan `node dist/server.js` langsung tanpa transpiler runtime.

4. **Graceful Shutdown & Lifecycle (`src/config/shutdown.ts`, `server.ts`)**
   - `createProcessLifecycleHandlers` mencegah eksekusi shutdown berulang (`isShuttingDown`), menutup penerimaan koneksi baru via `server.close(...)`, memutus Prisma via `prisma.$disconnect()`, dan memaksa `exit(1)` apabila melewati `SHUTDOWN_TIMEOUT_MS`.
   - `SIGINT`, `SIGTERM`, `unhandledRejection`, dan `uncaughtException` terpasang pada `server.ts`.

5. **Preflight & Artefak Container (`scripts/preflight.ts`, `Dockerfile`, `compose.yaml`)**
   - `scripts/preflight.ts` mengecek versi Node.js (`>= 22`), validitas konfigurasi `bacaKonfigurasi`, dan keberadaan `dist/server.js` pada mode `production`.
   - `Dockerfile` memakai *multi-stage build* (`build` mengompilasi TS lalu `npm prune --omit=dev`; `runtime` berjalan sebagai user non-root `node` dengan `HEALTHCHECK` menuju `/health`).
   - `compose.yaml` mendefinisikan layanan `api` dengan volume persisten `data-api:/app/data`, healthcheck, `restart: unless-stopped`, dan `stop_grace_period: 15s`.

---

## 6. Cara Instalasi

```powershell
cd Della-Kartika-240160221008\Pertemuan-15\Tugas-Finalisasi-Deployment
Copy-Item .env.example .env
npm install
npx prisma generate
npm run db:init
```

---

## 7. Cara Menjalankan

### Mode Pengembangan
```powershell
npm run start:dev
```

### Mode Produksi (Terbuild)
```powershell
npm run build
npm run preflight
$env:NODE_ENV="production"; $env:DATABASE_URL="file:./prisma/dev.db"; npm start
```

### Menjalankan Client Kontrak OpenAPI (saat server aktif di port 3015)
```powershell
npm run client
```

---

## 8. Cara Menguji

```powershell
npm run typecheck
npm run build
npm test
npm run preflight
```

---

## 9. Hasil Pengujian Aktual

Seluruh pemeriksaan berikut dijalankan secara langsung pada lingkungan lokal (`Node.js v24.15.0`, `npm 11.12.1`):

| Pemeriksaan | Perintah / Skenario | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- |
| Typecheck | `npm run typecheck` | `tsc --noEmit` exit code `0`, 0 error | **PASS** |
| Build Produksi | `npm run build` | `dist/` (`app.js`, `server.js`, `src/`, `generated/`) terbentuk, exit code `0` | **PASS** |
| Test Suite Penuh | `npm test` | **59 test, 21 suite: 59 pass, 0 fail, 0 skipped** (`4780.1795ms`) | **PASS** |
| Preflight (Dev) | `npm run preflight` | `lingkungan: "development"`, `buildSiap: true`, `masalah: []`, exit `0` | **PASS** |
| Preflight (Prod valid) | `NODE_ENV=production` + `DATABASE_URL` Postgres | `databaseUrl: "postgres://***@db.kampus.ac.id:5432/absensi"`, `masalah: []`, exit `0` | **PASS** |
| Preflight (Prod gagal) | `NODE_ENV=production`, `PORT=70000`, `DATABASE_URL` kosong | 2 masalah terdeteksi (`PORT`, `DATABASE_URL`), exit `1` | **PASS** |
| Server Produksi Live | `NODE_ENV=production PORT=3015 DATABASE_URL="file:./prisma/dev.db" node dist/server.js` | `GET /health` `200`, `GET /ready` `200`, `GET /openapi.json` `200`, `GET /docs` `200` | **PASS** |
| Client OpenAPI | `npm run client` terhadap `dist/server.js` | 10 langkah kontrak OpenAPI 3.1.0 selesai, exit `0` | **PASS** |
| Graceful Shutdown (`SIGTERM`) | Request `/slow-check` aktif saat `SIGTERM` (`timeoutMs: 10000`) pada hasil `dist/` | Request selesai `200 {"ok":true,"selesai":true}` lalu Prisma disconnect, exit `0` | **PASS** |
| Shutdown Timeout Paksa | Request aktif melampaui `timeoutMs: 1` pada hasil `dist/` | Log batas waktu terlewati dan proses dihentikan paksa, exit `1` | **PASS** |
| Docker Build & Compose | `docker build` / `docker compose up` | **Belum dapat dijalankan** karena CLI `docker` tidak terpasang di mesin Windows ini | **BELUM DIUJI (Lingkungan)** |

> **Catatan Windows:** Pengujian sinyal `SIGTERM` pada Node.js dijalankan dengan memancarkan event `SIGTERM` langsung ke proses Node (`process.emit("SIGTERM", "SIGTERM")`), karena pada Windows pengiriman sinyal dari proses induk `TerminateProcess` tidak masuk ke handler JavaScript.

---

## 10. Kesimpulan

Backend **Sistem Informasi Absensi Mahasiswa** pada `pertemuan-15/Tugas-Finalisasi-Deployment/` telah difinalisasi menuju kesiapan deployment produksi: seluruh 59 unit dan integration test lulus, `npm run typecheck` dan `npm run build` bebas error, `dist/server.js` beroperasi normal pada mode `production`, kontrak OpenAPI 3.1.0 (`/openapi.json`, `/docs`, `/health`, `/ready`) tervalidasi oleh `client.ts`, serta mekanisme `preflight` dan *graceful shutdown* telah diverifikasi secara nyata. Manifes `Dockerfile` dan `compose.yaml` telah disiapkan sesuai modul, namun eksekusi build kontainer Docker belum dapat dijalankan di mesin ini karena Docker belum terpasang.
