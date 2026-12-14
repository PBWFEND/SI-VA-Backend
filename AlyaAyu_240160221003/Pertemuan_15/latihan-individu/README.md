# Latihan Individu — Pertemuan 15: Konfigurasi, Build, Preflight, dan Shutdown

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Kelas:** SI-VA
- **Mata Kuliah:** Praktikum Backend Web Framework

---

## Deskripsi Folder

Folder ini berisi proyek latihan terfokus (`code/pertemuan-15`) untuk mempraktikkan seluruh 6 poin **Latihan Individu** pada Modul Pertemuan 15 (`15-Pertemuan-15.md`).

```powershell
npm install
npm run typecheck
npm run build
npm test
```

- `npm run typecheck`: **PASS** (exit code `0`).
- `npm run build`: **PASS** (`dist/server.js` terbentuk).
- `npm test`: **24/24 test PASS** (`0 fail`, `0 skipped`, durasi `2040.1869 ms`).

---

## Hasil Pengerjaan 6 Poin Latihan Individu

### 1. Perbandingan `npm run preflight` Tanpa `NODE_ENV` vs `NODE_ENV=production`
- **Tanpa `NODE_ENV` (`development` bawaan, exit code `0`):**
  ```json
  {
    "node": "24.21.0",
    "envLokal": false,
    "lingkungan": "development",
    "port": 3015,
    "versi": "1.0.0",
    "logLevel": "info",
    "databaseUrl": "file:./data/dev.db",
    "buildSiap": true,
    "masalah": []
  }
  ```
  Keluaran: `preflight lulus: konfigurasi dan hasil build siap` (exit code `0`).
- **Dengan `NODE_ENV=production` tanpa `DATABASE_URL` (exit code `1`):**
  ```json
  {
    "node": "24.21.0",
    "envLokal": false,
    "lingkungan": "(tidak valid)",
    "port": "-",
    "versi": "-",
    "logLevel": "-",
    "databaseUrl": "-",
    "buildSiap": false,
    "masalah": [
      "DATABASE_URL wajib diisi ketika NODE_ENV=production"
    ]
  }
  ```
  Keluaran: `preflight gagal: 1 masalah ditemukan` (exit code `1`).

### 2. Menghapus `dist/` lalu Menjalankan `NODE_ENV=production npm run preflight`
- Saat folder `dist/` dihapus dan dijalankan `NODE_ENV=production` + `DATABASE_URL=file:./data/prod.db`, hasil preflight gagal dengan exit code `1`:
  ```json
  {
    "node": "24.21.0",
    "envLokal": false,
    "lingkungan": "production",
    "port": 3015,
    "versi": "1.0.0",
    "logLevel": "info",
    "databaseUrl": "file:./data/prod.db",
    "buildSiap": false,
    "masalah": [
      "dist/server.js belum ada; jalankan npm run build sebelum deploy"
    ]
  }
  ```
- **Penjelasan:** Pada lingkungan production, perintah `npm start` menjalankan `node dist/server.js` hasil kompilasi TypeScript. Jika `dist/server.js` belum dibangun, proses startup pasti gagal sehingga `preflight` menggagalkan pipeline lebih awal. Setelah pengamatan, `npm run build` dijalankan kembali sehingga `dist/` tersedia.

### 3. Mengubah `PORT` menjadi `70000` lalu Mengembalikan Nilainya
- Saat `PORT=70000` diberikan ke `npm run preflight`, validasi gagal dengan exit code `1` dan pesan:
  `"PORT harus bilangan bulat 1 sampai 65535 (diterima \"70000\")"`
- Variabel sementara `PORT=70000` telah dihapus sehingga konfigurasi kembali menggunakan port bawaan `3015`.

### 4. Mengirim `SIGTERM` ke `dist/server.js` Saat Request Diproses
- Pengujian dijalankan pada `node dist/server.js` dengan request aktif ke `/ready` saat `SIGTERM` dipicu:
  ```json
  {"waktu":"2026-12-11T14:41:43.502Z","tingkat":"info","pesan":"server berjalan","port":3015,"lingkungan":"development","versi":"1.0.0"}
  {"waktu":"2026-12-11T14:41:44.403Z","tingkat":"info","pesan":"sinyal diterima","sinyal":"SIGTERM"}
  {"waktu":"2026-12-11T14:41:44.407Z","tingkat":"info","pesan":"server berhenti"}
  ```
- Log membuktikan server mencatat penerimaan `SIGTERM` dan menutup koneksi secara bersih sebelum keluar (`exit code 0`).

### 5. Penambahan Variabel `CORS_ORIGIN`
- **Implementasi permanen pada latihan ini:**
  - `src/config/env.ts`: tipe `Konfigurasi` dan fungsi `bacaKonfigurasi` membaca `CORS_ORIGIN` (dipisah koma, nilai bawaan `["http://localhost:5173", "http://localhost:3000"]`) dan menolak nilai kosong melalui `KonfigurasiError`.
  - `.env.example`: menambahkan `CORS_ORIGIN=http://localhost:5173,http://localhost:3000`.
  - `tests/unit/konfigurasi.test.ts` & `tests/unit/kesiapan.test.ts`: diperbarui agar memeriksa `corsOrigin` bawaan (`24/24` test lulus).

### 6. Analisis `docker build`, `npm prune --omit=dev`, dan Risiko `BATAS_TUTUP_MS = 1`
- **Keterbatasan pengujian Docker:** Docker Engine / Docker CLI tidak terpasang pada mesin Windows ini sehingga ukuran image sebelum dan sesudah `npm prune --omit=dev` **tidak dapat diukur secara langsung** (tidak ada angka ukuran image yang dikarang). Secara struktur `Dockerfile` multi-stage, `npm prune --omit=dev` menghapus seluruh `devDependencies` (seperti `typescript` dan `@types/*`) sebelum tahap `runtime` menyalin `node_modules/`, sehingga hanya dependency runtime (`express`) yang ikut ke image akhir.
- **Risiko jika `BATAS_TUTUP_MS` diubah menjadi `1` ms:** Pada layanan yang memiliki request lambat (misalnya query database > 1 ms), handler shutdown akan memicu `setTimeout(..., 1)` dan menjalankan `process.exit(1)` hampir seketika sebelum request aktif sempat selesai dan sebelum koneksi database ditutup dengan bersih, sehingga client menerima koneksi terputus mendadak (*connection reset*). Nilai bawaan `10_000` ms dijaga agar request aktif mempunyai waktu wajar untuk selesai.
