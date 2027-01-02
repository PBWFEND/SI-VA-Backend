# AKTIVITAS KELOMPOK — PERTEMUAN 15

## FINALISASI & PERSIAPAN DEPLOYMENT PRODUCTION — SISTEM INFORMASI AKADEMIK / MANAJEMEN DATA MAHASISWA

---

### Identitas Kelompok

- **Kelompok:** 3
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Studi Kasus:** Sistem Informasi Akademik / Manajemen Data Mahasiswa
- **Anggota Kelompok:**
  1. Devaldy Dzikri S
  2. Eka Bareeq Ibrahim
  3. Faishal Rizky Fadhilah
  4. Fauzan Zainul Arifin

---

## 1. Tujuan Aktivitas

Menyiapkan mini project **Sistem Informasi Akademik / Manajemen Data Mahasiswa** agar siap dijalankan pada lingkungan production melalui 6 langkah wajib Pertemuan 15, dengan implementasi nyata di [`../Tugas-Finalisasi-dan-Deployment/`](../Tugas-Finalisasi-dan-Deployment/).

## 2. Checklist 6 Langkah Finalisasi Kelompok

|  No | Komponen                    | Implementasi pada Working Copy P15                                                                                                                                                                                                                                                          |
| --: | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | Build TypeScript Production | `tsconfig.build.json` (`rewriteRelativeImportExtensions: true`, `outDir: "dist"`), script `build` membersihkan `dist/` lintas platform lalu menghasilkan `dist/server.js`, `npm start` menjalankan `node dist/server.js` tanpa `--experimental-strip-types`.                                |
|   2 | Konfigurasi Environment     | `src/config/env.ts` membaca `NODE_ENV`, `PORT`, `APP_VERSION`, `LOG_LEVEL`, `DATABASE_URL`, `CORS_ORIGIN`, `JWT_SECRET`, `JWT_EXPIRES_IN` melalui `bacaKonfigurasi(env)`. Semua kesalahan dikumpulkan sekaligus dalam `KonfigurasiError` dan hasil konfigurasi dibekukan (`Object.freeze`). |
|   3 | Endpoint Kesehatan          | `GET /health` (liveness, tidak menyentuh DB, `200` selama proses hidup) dan `GET /ready` (readiness, mengecek konfigurasi + ping SQLite `SELECT 1`, `200` bila siap / `503` bila tidak siap).                                                                                               |
|   4 | Graceful Shutdown           | `server.ts` menangani `SIGTERM` dan `SIGINT`, berhenti menerima koneksi baru, menunggu request aktif selesai, menutup `prisma.$disconnect()`, memiliki batas waktu `BATAS_TUTUP_MS` (`10000` ms default), dan mencegah shutdown ganda.                                                      |
|   5 | Berkas Pendukung & Docker   | `.env.example` (tanpa secret asli), `.gitignore`, `.dockerignore`, `Dockerfile` multi-stage (`node:24-bookworm-slim` untuk kompatibilitas native `better-sqlite3` & Prisma, `USER node`, `HEALTHCHECK`), dan `compose.yaml` satu layanan.                                                   |
|   6 | Preflight Script            | `scripts/preflight.ts` (`npm run preflight`) memeriksa versi Node.js, validasi environment, `DATABASE_URL` production (disamarkan via `samarkanDatabaseUrl`), dan keberadaan `dist/server.js`. Mengembalikan JSON dan exit code `0`/`1`.                                                    |

## 3. Strategi & Keterbatasan Database Production

- Proyek praktikum menggunakan **SQLite (`better-sqlite3` + Prisma 7)** pada volume lokal untuk kemudahan demonstrasi satu instance.
- **Keterbatasan SQLite:** tidak dirancang untuk deployment _multi-instance_ / horizontal scaling karena file `.db` bersifat lokal per container dan rentan _locking_ saat konkurensi tulis tinggi.
- **Rekomendasi produksi nyata:** migrasi ke **PostgreSQL** terkelola dengan mengubah provider datasource Prisma dan `DATABASE_URL` (tidak dilakukan pada repositori ini agar tetap konsisten dengan stack praktikum P1–P14).

## 4. Catatan Review Silang

_(Catatan jujur: pertukaran dan uji coba langsung oleh kelompok lain **belum dilakukan**. Seluruh langkah instalasi, preflight, build, test, dan shutdown telah diverifikasi secara internal pada [`../Tugas-Finalisasi-dan-Deployment/README.md`](../Tugas-Finalisasi-dan-Deployment/README.md).)_

## 5. Penggunaan AI sebagai Coding Assistant

AI digunakan untuk membantu merancang struktur finalisasi P15, adaptar Dockerfile multi-stage untuk Prisma 7 + `better-sqlite3`, serta menyusun skenario pengujian. Tidak ada secret atau isi `.env` asli yang dibagikan atau disimpan ke repository.
