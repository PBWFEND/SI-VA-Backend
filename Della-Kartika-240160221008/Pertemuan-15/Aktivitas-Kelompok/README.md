# Aktivitas Kelompok Pertemuan 15 — Finalisasi & Checklist Kesiapan Produksi

- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Pertemuan:** 15 — Finalisasi dan Kesiapan Deployment
- **Kelompok:** Kelompok 1
- **Anggota Kelompok:**
  - Della Kartika
  - Nadya Zahra Aulia
  - Rico Muhammad F
  - Nabilla Natasya Putri
- **Studi Kasus Rujukan:** Sistem Informasi Absensi Mahasiswa (`../Tugas-Finalisasi-Deployment/`)

> **Catatan Kejujuran Pelaporan:**
> Dokumen ini menyusun checklist finalisasi produksi berdasarkan artefak backend aktual pada [`../Tugas-Finalisasi-Deployment/`](../Tugas-Finalisasi-Deployment/) serta hasil pengujian yang benar-benar telah dijalankan di lingkungan lokal. Pembagian tugas antaranggota, catatan rapat diskusi sinkron, serta hasil pengujian kontainerisasi Docker belum dilaksanakan dan ditandai secara eksplisit pada dokumen ini.

---

## 1. Status Bagian Aktivitas Kelompok

| Komponen Aktivitas Kelompok (Bagian 18 Modul) | Status | Keterangan |
| :--- | :--- | :--- |
| Audit teknis kesiapan produksi backend | **Selesai (Teknis)** | Seluruh aspek konfigurasi, build, healthcheck, shutdown, dan keamanan Git diaudit terhadap `../Tugas-Finalisasi-Deployment/` |
| Checklist finalisasi & mitigasi deployment | **Selesai (Teknis)** | Disusun di [`CHECKLIST-FINALISASI.md`](./CHECKLIST-FINALISASI.md) |
| Pembagian tugas masing-masing anggota | **Belum dilaksanakan / Perlu dilengkapi** | Belum ada kesepakatan pembagian peran resmi antaranggota Kelompok 1 |
| Catatan diskusi & peer review silang | **Belum dilaksanakan / Perlu dilengkapi** | Sesi diskusi tatap muka / review antaranggota belum dijalankan |
| Uji coba image Docker & Compose bersama | **Belum dilaksanakan / Perlu dilengkapi** | CLI `docker` tidak tersedia pada mesin Windows saat pengujian berlangsung |

---

## 2. Ringkasan Hasil Pemeriksaan Teknis Proyek Kelompok (Rujukan `../Tugas-Finalisasi-Deployment/`)

1. **Kompilasi TypeScript Produksi:** `npm run build` (`tsc -p tsconfig.build.json`) berhasil menghasilkan `dist/server.js`, `dist/app.js`, `dist/src/`, dan `dist/generated/` tanpa error.
2. **Validasi Konfigurasi Fail-Fast:** `src/config/env.ts` memvalidasi seluruh environment variable dalam satu kali startup (`KonfigurasiError`), membekukan objek konfigurasi dengan `Object.freeze`, mewajibkan `DATABASE_URL` pada `NODE_ENV=production`, dan menyamarkan kredensial melalui `samarkanDatabaseUrl()`.
3. **Pemisahan Probe Kesiapan:** `/health` (liveness, tanpa query database) terpisah dari `/ready` (readiness, mengecek `SELECT 1` pada SQLite dan merespons `200` atau `503`).
4. **Graceful Shutdown & Lifecycle:** `server.ts` memasang `SIGINT`, `SIGTERM`, `unhandledRejection`, dan `uncaughtException` menggunakan `createProcessLifecycleHandlers` dengan batas waktu `SHUTDOWN_TIMEOUT_MS` (default `10000` ms).
5. **Preflight & Keamanan Artefak:** `scripts/preflight.ts` memverifikasi versi Node.js, konfigurasi tervalidasi, dan keberadaan `dist/server.js`; `.gitignore` dan `.dockerignore` mengecualikan `.env`, `node_modules`, `dist`, `generated`, dan file `*.db`.
6. **Pengujian Otomatis:** `npm run typecheck` (exit `0`) dan `npm test` (`59/59 pass`, `0 fail`, `4780.1795ms`) lulus seluruhnya.

---

## 3. Tindak Lanjut yang Diperlukan Kelompok

- Mengisi pembagian tugas aktual tiap anggota pada tabel kontribusi di [`CHECKLIST-FINALISASI.md`](./CHECKLIST-FINALISASI.md) setelah diskusi kelompok dilakukan.
- Melakukan review silang kode `Dockerfile` dan `compose.yaml` di lingkungan yang memiliki Docker Engine (`docker compose build` dan `docker compose up -d`) lalu mencatat log verifikasinya.
