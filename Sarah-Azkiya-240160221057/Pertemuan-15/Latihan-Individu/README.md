# Latihan Individu — Deployment dan Finalisasi Project (Pertemuan 15)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Penyelesaian 6 Poin Latihan (§19)

### 1. Perbandingan `npm run preflight` (`development` vs `production`)
- **Mode `development` (sebelum `npm run build`):** Exit code `0`, `buildSiap: false`, `masalah: []` — proses pengembangan tetap diizinkan walau `dist/server.js` belum dikompilasi.
- **Mode `production` (sesudah `npm run build`):** Exit code `0`, `buildSiap: true`, `masalah: []`.

### 2. Menghapus `dist/` lalu menjalankan `NODE_ENV=production npm run preflight`
- **Hasil aktual:** Exit code **`1`** dengan output:
  ```json
  {
    "node": "24.21.0",
    "envLokal": true,
    "lingkungan": "production",
    "port": 3015,
    "versi": "1.0.0",
    "logLevel": "info",
    "databaseUrl": "file:./prisma/dev.db",
    "buildSiap": false,
    "masalah": [
      "Hasil build dist/server.js belum tersedia (jalankan npm run build)"
    ]
  }
  ```
- **Penjelasan:** Pada lingkungan production, runtime menjalankan `node dist/server.js` (bukan TypeScript langsung). Jika `dist/server.js` tidak ada, `npm start` pasti gagal, sehingga preflight wajib menolak rilis sejak awal dengan exit code `1`.

### 3. Mengubah `PORT` menjadi `70000`
- **Hasil aktual:** Exit code **`1`** dengan pesan masalah:
  `"PORT harus bilangan bulat positif 1-65535 (diterima \"70000\")"`. Nilai port dikembalikan ke `3015` setelah pengujian.

### 4. Penanganan `SIGTERM` / `SIGINT` saat server aktif
- Diimplementasikan pada [`../Tugas-Finalisasi/server.ts`](../Tugas-Finalisasi/server.ts): memanggil `server.close()` (berhenti menerima request baru sambil menyelesaikan request yang sedang berjalan), memanggil `prisma.$disconnect()`, dan memasang timer paksa `BATAS_TUTUP_MS` (`10_000` ms) dengan `.unref()`.
- *Catatan lingkungan:* Pada Windows PowerShell/Node.js `child.kill("SIGTERM")` menghentikan proses secara langsung oleh OS (karena POSIX signal `SIGTERM` tidak dikirim seperti pada Linux/container), sedangkan jalur `SIGINT` (`Ctrl+C`) dan handler `SIGTERM` akan aktif penuh di Linux/Docker.

### 5. Penambahan `CORS_ORIGIN` ke Konfigurasi, `.env.example`, dan `README.md`
- `CORS_ORIGIN` sudah dibaca dan divalidasi oleh `bacaKonfigurasi()` di [`src/config/env.ts`](../Tugas-Finalisasi/src/config/env.ts) (sebagai daftar origin terpisah koma yang dibekukan dengan `Object.freeze`), didokumentasikan pada [`.env.example`](../Tugas-Finalisasi/.env.example) dan [`../Tugas-Finalisasi/README.md`](../Tugas-Finalisasi/README.md).

### 6. Analisis Docker & Risiko `BATAS_TUTUP_MS=1`
- **Status Docker di lingkungan pengujian:** Perintah `docker` tidak terpasang pada sistem operasi saat audit (`docker not found`), sehingga `docker build` dan `docker run` **belum terverifikasi secara runtime** dan hanya diperiksa secara statis pada [`Dockerfile`](../Tugas-Finalisasi/Dockerfile) (multi-stage `build` → `npm prune --omit=dev` → `runtime` non-root `USER node`) dan [`compose.yaml`](../Tugas-Finalisasi/compose.yaml).
- **Risiko `BATAS_TUTUP_MS=1`:** Jika batas waktu penutupan diatur hanya `1` ms, proses akan memicu timeout dan memanggil `process.exit(1)` sebelum request lambat (misalnya query database atau penulisan response besar) sempat diselesaikan oleh `server.close()`. Akibatnya koneksi client terputus paksa di tengah jalan dan koneksi database bisa belum tertutup bersih.
