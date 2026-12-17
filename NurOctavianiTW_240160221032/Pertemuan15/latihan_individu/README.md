# Latihan Individu — Pertemuan 15
## Uji Preflight, Build Hilang, PORT Invalid, `SIGTERM`, `CORS_ORIGIN`, dan Evaluasi Docker

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Studi Kasus:** Sistem Informasi Perpustakaan

---

## 1. Ringkasan Eksekusi Latihan Wajib

| No | Skenario Uji | Hasil Aktual |
| :-: | :--- | :--- |
| 1 | `npm run preflight` pada `NODE_ENV=development` vs `NODE_ENV=production` | Pada `development` (dengan `dist/` tersedia), exit code `0` dan `"masalah": []`. Pada `production` tanpa `DATABASE_URL` atau `dist/` belum ada, exit code `1` dengan daftar masalah lengkap. |
| 2 | Hapus `dist/` lalu jalankan `NODE_ENV=production npm run preflight` | Preflight gagal (`exit code 1`) dengan `"buildSiap": false` dan pesan `"Hasil build dist/server.js tidak ditemukan saat NODE_ENV=production"`. |
| 3 | Ubah `PORT=70000` saat menjalankan preflight/server | Ditolak sebelum membuka port dengan pesan `"PORT harus bilangan bulat positif (1-65535), diterima \"70000\""` (exit code `1`). |
| 4 | Jalankan `node dist/server.js` dan kirim sinyal penghentian (`SIGTERM`/`SIGINT`) | Server mencatat `"sinyal penghentian diterima"`, memutus koneksi Prisma, lalu mencatat `"server berhenti dengan bersih"` dan keluar dengan kode `0`. |
| 5 | Validasi variabel `CORS_ORIGIN` di `bacaKonfigurasi`, `.env.example`, dan `README.md` | `CORS_ORIGIN` diparsing menjadi daftar origin terbekukan (`Object.freeze`) dan divalidasi tidak kosong saat `NODE_ENV=production`. |
| 6 | Uji Docker (`docker build` / `docker compose config`) | **Tidak dapat dijalankan di mesin ini** karena Docker Desktop dan WSL2 belum terpasang (detail evaluasi hardware & risiko pada bagian berikut). `Dockerfile`, `compose.yaml`, dan `.dockerignore` tetap disusun dan diverifikasi secara statis. |

---

## 2. Mengapa `BATAS_TUTUP_MS = 1` Berisiko pada Layanan dengan Request Lambat

Jika batas waktu penutupan paksa (`BATAS_TUTUP_MS`) diset terlalu kecil (misalnya `1 ms`), ketika server menerima `SIGTERM`, timer paksa akan langsung mengeksekusi `process.exit(1)` sebelum `server.close()` selesai menunggu request aktif maupun sebelum `prisma.$disconnect()` menutup koneksi database. Akibatnya, client yang sedang menunggu respons menerima koneksi terputus di tengah jalan dan transaksi yang sedang berjalan berisiko gagal.

---

## 3. Evaluasi Kesiapan Instalasi Docker pada Komputer

Berdasarkan pemeriksaan *read-only* pada host:
- **Docker CLI / Docker Desktop:** Belum terpasang (`C:\Program Files\Docker` tidak ada).
- **WSL2:** Belum terpasang (`wsl --status` melaporkan WSL belum terinstal).
- **RAM Terbaca (`os.totalmem()`):** `3.83 GB` (`2` CPU).
- **Ruang Disk Kosong (`C:`):** Diperiksa saat audit dan pengerjaan Pertemuan 15.
- **Kesimpulan:** Docker Desktop + WSL2 memerlukan hak administrator dan kapasitas RAM yang cukup memadai; pada mesin dengan ~4 GB RAM, pemasangan Docker Desktop berisiko membebani sistem. Sesuai ketentuan Pertemuan 16, Docker bersifat **opsional** untuk UAS.

> Keluaran aktual dari seluruh uji `preflight`, `typecheck`, `test`, `build`, dan `start` tercantum pada [README.md](../tugas_finalisasi/README.md).
