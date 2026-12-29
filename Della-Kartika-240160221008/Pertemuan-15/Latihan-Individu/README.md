# LATIHAN INDIVIDU — PERTEMUAN 15: DEPLOYMENT DAN FINALISASI PROJECT

- **Nama:** Della Kartika
- **NIM:** 240160221008
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Acuan:** Kode referensi resmi dosen (`code/pertemuan-15`, resource `Buku` — API Perpustakaan) pada commit `e989db382b971837d4663b41f2d4fe63cfb4a13c`

---

## 1. Tujuan & Materi yang Dipelajari

Mempraktikkan kesiapan deployment API Node.js + Express 5 + TypeScript ke lingkungan production secara terpisah dari proyek utama Sistem Informasi Absensi Mahasiswa (`../Tugas-Finalisasi-Deployment/`):
1. Kompilasi TypeScript (`tsconfig.build.json`) menghasilkan `dist/server.js` dengan `rewriteRelativeImportExtensions`.
2. Validasi environment terpusat (`bacaKonfigurasi`), pembekuan dengan `Object.freeze`, pelaporan semua masalah sekaligus via `KonfigurasiError`, serta penyamaran `DATABASE_URL`.
3. Skrip preflight (`scripts/preflight.ts`) dengan exit code pipeline (`0` atau `1`).
4. Pemisahan endpoint kesehatan liveness (`/health`) dan readiness (`/ready`).
5. Graceful shutdown (`SIGTERM`/`SIGINT`) dengan batas waktu `BATAS_TUTUP_MS`.
6. Multi-stage `Dockerfile`, `compose.yaml`, dan `.dockerignore`.

---

## 2. Daftar File pada `Latihan-Individu/`

- `app.ts` & `server.ts` — Ekspor Express `app` serta proses server + handler `SIGTERM`, `SIGINT`, `uncaughtException`, `unhandledRejection`
- `tsconfig.json` & `tsconfig.build.json` — Konfigurasi typecheck & build produksi ke `dist/`
- `scripts/preflight.ts` — Pemeriksa Node.js >= 22, konfigurasi env, dan keberadaan `dist/server.js`
- `src/config/env.ts` & `src/config/jenis.ts` — Validasi environment (termasuk variabel baru `CORS_ORIGIN` pada Latihan 5)
- `src/health/kesiapan.ts` & `src/routes/health.routes.ts` — Liveness `/health` & readiness `/ready`
- `src/controller/buku.controller.ts`, `src/service/buku.service.ts`, `src/validation/buku.validation.ts`, `src/routes/buku.routes.ts`, `src/errors/*`, `src/middleware/*`
- `tests/unit/konfigurasi.test.ts`, `tests/unit/kesiapan.test.ts`, `tests/integration/deploy.test.ts`, `tests/helpers.ts`
- `Dockerfile`, `compose.yaml`, `.dockerignore`, `.gitignore`, `.env.example`

---

## 3. Hasil & Penjelasan Enam Latihan Individu

### Latihan 1 — Perbandingan `npm run preflight` Tanpa `NODE_ENV` vs `NODE_ENV=production`

1. **Tanpa `NODE_ENV` (`NODE_ENV` kosong, `dist/server.js` sudah dibangun):**
   - `lingkungan` otomatis memakai default `"development"`, `databaseUrl` memakai `"file:./data/dev.db"`, `buildSiap: true`, `masalah: []`.
   - **Exit code:** `0` (*preflight lulus*).
2. **`NODE_ENV=production` tanpa `DATABASE_URL`:**
   - `lingkungan` tampil `"(tidak valid)"`, `masalah: ["DATABASE_URL wajib diisi ketika NODE_ENV=production"]`.
   - **Exit code:** `1` (*preflight gagal: 1 masalah ditemukan*).
3. **`NODE_ENV=production` dengan `DATABASE_URL="postgres://user:rahasia@db.kampus.ac.id:5432/app"` dan `dist/` tersedia:**
   - `databaseUrl` tercetak tersamar menjadi `"postgres://***@db.kampus.ac.id:5432/app"`, `buildSiap: true`, `masalah: []`.
   - **Exit code:** `0`.

### Latihan 2 — Hapus `dist/` lalu Jalankan `NODE_ENV=production npm run preflight`
- Setelah folder `dist/` dihapus dan dijalankan dengan `NODE_ENV=production` + `DATABASE_URL=file:./data/production.db`, `preflight` mengembalikan:
  - `buildSiap: false`
  - `masalah: ["dist/server.js belum ada; jalankan npm run build sebelum deploy"]`
  - **Exit code:** `1`
- **Penjelasan:** Di mode `production`, aplikasi dijalankan lewat `node dist/server.js` tanpa transpilasi eksperimental. Menghapus `dist/` memicu gagal di tahap `preflight` sebelum trafik dialihkan. (`npm run build` kemudian dijalankan kembali untuk memulihkan `dist/`.)

### Latihan 3 — Menguji `PORT=70000`
- Saat dijalankan dengan `PORT=70000`, `bacaKonfigurasi()` menolak port di luar rentang TCP `1–65535`:
  - `masalah: ["PORT harus bilangan bulat 1 sampai 65535 (diterima \"70000\")"]`
  - **Exit code:** `1`
- Nilai `PORT` dikembalikan normal (`3015`) setelah pengujian selesai.

### Latihan 4 — Mengirim `SIGTERM` Saat Request Sedang Diproses (`dist/`)
- Pengujian dijalankan menggunakan hasil build `dist/` dengan request HTTP lambat (150 ms) yang sedang berjalan saat sinyal `SIGTERM` diterima:
  ```text
  {"waktu":"2026-12-17T05:36:36.044Z","tingkat":"info","pesan":"sinyal diterima","sinyal":"SIGTERM"}
  INFLIGHT_RESPONSE: 200 {"ok":true,"selesai":true}
  {"waktu":"2026-12-17T05:36:39.186Z","tingkat":"info","pesan":"server berhenti"}
  Exit code: 0
  ```
- **Catatan lingkungan Windows:** Di Windows, memanggil `TerminateProcess` dari proses luar tidak memicu signal handler JS POSIX `SIGTERM`, sehingga pengujian in-flight menggunakan `process.emit("SIGTERM", "SIGTERM")` di dalam proses Node.js; di lingkungan Linux/container Docker, `docker stop` atau orchestrator langsung mengirim `SIGTERM` asli ke handler `process.on("SIGTERM", tutupServer)` di `dist/server.js`.

### Latihan 5 — Menambahkan Variabel `CORS_ORIGIN`
- **Perubahan:**
  1. Menambahkan `corsOrigin: string` ke tipe `Konfigurasi` dan fungsi validator `bacaCorsOrigin()` pada [src/config/env.ts](src/config/env.ts) (default `"*"`, atau daftar URL `http://`/`https://` dipisah koma; nilai selain keduanya ditolak dalam daftar `masalah`).
  2. Menampilkan `corsOrigin` pada laporan JSON [scripts/preflight.ts](scripts/preflight.ts).
  3. Mendokumentasikan `CORS_ORIGIN` di [.env.example](.env.example), [tests/unit/kesiapan.test.ts](tests/unit/kesiapan.test.ts), serta menambahkan unit test `"Latihan 5: CORS_ORIGIN valid diterima dan nilai tidak valid ditolak"` di [tests/unit/konfigurasi.test.ts](tests/unit/konfigurasi.test.ts).
- **Hasil:** Unit test `CORS_ORIGIN` valid & invalid **LULUS**.

### Latihan 6 — `Dockerfile` Multi-Stage dan Risiko `BATAS_TUTUP_MS = 1`
- **Status Docker di mesin lokal:** Pemeriksaan `Get-Command docker` menunjukkan **Docker CLI tidak terpasang** pada komputer Windows ini. Oleh karena itu, perintah `docker build` belum dapat dijalankan secara nyata pada mesin lokal untuk mengukur selisih ukuran image sebelum/sesudah `npm prune --omit=dev`. Secara rancangan pada [Dockerfile](Dockerfile), tahap `build` membuang `typescript`, `@types/node`, dan `@types/express` melalui `npm prune --omit=dev`, lalu tahap `runtime` hanya menyalin `package.json`, `node_modules` produksi, dan `dist/`.
- **Pengujian Risiko `BATAS_TUTUP_MS = 1`:**
  Diuji secara terkontrol saat request lambat (150 ms) sedang berjalan ketika `SIGTERM` tiba:
  ```text
  {"waktu":"2026-12-17T05:36:39.606Z","tingkat":"info","pesan":"sinyal diterima","sinyal":"SIGTERM"}
  {"waktu":"2026-12-17T05:36:39.608Z","tingkat":"error","pesan":"penutupan melewati batas","batasMs":1}
  Exit code: 1
  ```
- **Penjelasan Risiko:** Menetapkan `BATAS_TUTUP_MS = 1` (1 milidetik) membuat server langsung memaksa proses berhenti dengan `exit(1)` hampir seketika, sehingga request aktif yang masih memproses query database atau I/O terputus di tengah jalan (client mengalami *connection reset*/gagal). Nilai `BATAS_TUTUP_MS` tetap dipertahankan `10_000` ms pada `server.ts`.

---

## 4. Cara Menjalankan & Hasil Pengujian

```bash
cd Della-Kartika-240160221008/Pertemuan-15/Latihan-Individu
npm install
npm run typecheck
npm test
npm run build
npm run preflight
npm start
```

- `npm run typecheck`: **Lulus (0 error)**
- `npm test`: **25/25 test lulus, 0 gagal** (`689.45 ms`)
- `npm run build`: **Lulus (`dist/server.js` dan `dist/app.js` terbentuk)**
- Live server `NODE_ENV=production node dist/server.js`: **Lulus (`/health` 200, `/ready` 200)**
