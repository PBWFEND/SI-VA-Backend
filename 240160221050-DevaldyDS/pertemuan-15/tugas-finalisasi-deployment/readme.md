# Pertemuan 15 — Finalisasi & Deployment

Repository ini memuat hasil **Pertemuan 15 (Finalisasi & Deployment)** untuk menyiapkan aplikasi backend Node.js/Express agar dapat dijalankan secara konsisten pada lingkungan _production_ (`dist/server.js`) tanpa bergantung pada _transpilation_ ulang atau alat pengembangan.

## Catatan Penyimpanan & Ruang Lingkup

Contoh ini berfokus pada kesiapan _deployment_ (build TypeScript, validasi _environment_, pemisahan _liveness_ `/health` dan _readiness_ `/ready`, _graceful shutdown_ `SIGTERM`/`SIGINT`, skrip `preflight`, serta `Dockerfile` multi-stage dan `compose.yaml`), sehingga belum menyertakan koneksi database aktif. Meski demikian, pada `NODE_ENV=production`, `DATABASE_URL` tetap diwajibkan agar _instance_ yang belum terkonfigurasi tidak menerima trafik.

## 1. Identitas Proyek

| Keterangan | Detail                                                            |
| ---------- | ----------------------------------------------------------------- |
| Nama       | Devaldy Dzikri Syach Mas'ud                                       |
| NIM        | 240160221050                                                      |
| Repository | `SI-VA-Backend` (branch `240160221050`)                           |
| Folder     | `240160221050-DevaldyDS/pertemuan-15/tugas-finalisasi-deployment` |
| Stack      | Node.js, Express 5, TypeScript, `node:test`, Docker (multi-stage) |

## 2. Daftar Variabel Environment

Mengacu pada `.env.example` dan `src/config/env.ts` (seluruh kesalahan divalidasi sekaligus dalam `KonfigurasiError` sebelum server membuka _port_):

| Variabel       | Wajib saat Production | Default         | Keterangan                                                    |
| -------------- | --------------------- | --------------- | ------------------------------------------------------------- |
| `NODE_ENV`     | Ya (`production`)     | `development`   | Harus `development`, `production`, atau `test`                |
| `PORT`         | Ya (dari platform)    | `3015`          | Bilangan bulat `1`–`65535`                                    |
| `APP_NAME`     | Tidak                 | `rest-api-buku` | Nama aplikasi                                                 |
| `APP_VERSION`  | Tidak                 | `1.0.0`         | Versi rilis                                                   |
| `LOG_LEVEL`    | Tidak                 | `info`          | `debug`, `info`, `warn`, atau `error`                         |
| `DATABASE_URL` | Ya                    | `""`            | Disamarkan lewat `samarkanDatabaseUrl` pada log/laporan       |
| `CORS_ORIGIN`  | Tidak                 | `*`             | Asal _origin_ yang diizinkan (diselaraskan di `compose.yaml`) |

## 3. Struktur Folder

```text
pertemuan-15/tugas-finalisasi-deployment/
├── scripts/
│   └── preflight.ts
├── src/
│   ├── config/
│   │   ├── env.ts
│   │   └── jenis.ts
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-handler.ts
│   ├── health/
│   │   └── kesiapan.ts
│   ├── middleware/
│   │   ├── not-found.middleware.ts
│   │   └── request-context.middleware.ts
│   └── routes/
│       └── health.routes.ts
├── tests/
│   └── unit/
│       └── env-kesiapan.test.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── app.ts
├── compose.yaml
├── Dockerfile
├── package.json
├── README.md
├── server.ts
├── tsconfig.build.json
└── tsconfig.json
```

## 4. Cara Menjalankan

```powershell
cd 240160221050-DevaldyDS/pertemuan-15/tugas-finalisasi-deployment
npm install
npm run typecheck
npm test
npm run build
npm run preflight
```

### Menjalankan Server Hasil Build (`dist/server.js`)

Mode _development_:

```powershell
$env:NODE_ENV = "development"
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
npm start
```

Mode _production_:

```powershell
$env:NODE_ENV = "production"
$env:DATABASE_URL = "file:./data/app.db"
npm start
```

### Endpoint Kesehatan

- `GET /health` — _liveness_ (`200`, tidak bergantung pada database).
- `GET /ready` — _readiness_ (`200` jika konfigurasi siap, `503` jika belum siap).

## 5. Bukti Pengujian & Verifikasi

### 5.1 `npm test` & `npm run build`

_(Tempel keluaran asli dari terminalmu.)_

```text

```

### 5.2 `npm run preflight` (Development & Production + Exit Code)

_(Tempel keluaran asli beserta `$LASTEXITCODE` untuk skenario tanpa `DATABASE_URL` = `1` dan setelah diisi = `0`.)_

```text

```

### 5.3 Bukti _Fail-Fast_ Saat `NODE_ENV=production` Tanpa `DATABASE_URL`

```text
KonfigurasiError: Konfigurasi environment tidak valid:
- DATABASE_URL wajib diisi ketika NODE_ENV=production
```

### 5.4 Uji `/health`, `/ready`, & _Graceful Shutdown_ (`SIGTERM`/`SIGINT`)

_(Tempel respons `curl.exe -i` dan log JSON penutupan server.)_

```text

```

### 5.5 Docker & Compose (Opsional / Jika Docker Aktif)

```powershell
docker build -t prak-backend-15 .
docker compose config
```

## 6. Audit Keamanan Git & Pemanfaatan AI

- Pastikan `node_modules/`, `dist/`, `.env`, dan berkas `*.db` / `*.db-journal` tidak ikut di-_commit_ (`git status --short` dan `git log --oneline -n 3 -- .env`).
- Asisten AI digunakan untuk membantu menyusun struktur modul konfigurasi, _preflight_, _health/ready_, _graceful shutdown_, dan _Dockerfile_ multi-stage; seluruh hasil diverifikasi langsung di lingkungan lokal.
