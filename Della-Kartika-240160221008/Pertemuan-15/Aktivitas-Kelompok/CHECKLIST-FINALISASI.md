# Checklist Finalisasi & Kesiapan Deployment — Kelompok 1

Proyek acuan: **Sistem Informasi Absensi Mahasiswa** ([`../Tugas-Finalisasi-Deployment/`](../Tugas-Finalisasi-Deployment/))

## 1. Checklist Teknis Kesiapan Deployment

| No | Kategori | Kriteria Finalisasi (Pertemuan 15) | Bukti Implementasi di `../Tugas-Finalisasi-Deployment/` | Status Verifikasi |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Build Produksi | `npm run build` mengompilasi TS ke `dist/server.js` tanpa error | `tsconfig.build.json`, `package.json` (`"main": "dist/server.js"`) | **Terverifikasi (PASS)** |
| 2 | Type Safety | `npm run typecheck` lulus tanpa error | `tsconfig.json`, seluruh `src/` & `tests/` | **Terverifikasi (PASS)** |
| 3 | Startup Produksi | `node dist/server.js` berjalan normal dengan `NODE_ENV=production` | Probe live `/health` `200`, `/ready` `200`, `npm run client` exit `0` | **Terverifikasi (PASS)** |
| 4 | Validasi Env | Gagal di awal jika env tidak valid & wajib `DATABASE_URL` di production | `src/config/env.ts` (`bacaKonfigurasi`, `Object.freeze`) | **Terverifikasi (PASS)** |
| 5 | Perlindungan Secret | URL DB disamarkan di log; `.env` tidak di-commit | `samarkanDatabaseUrl()`, `.env.example`, `.gitignore`, `.dockerignore` | **Terverifikasi (PASS)** |
| 6 | Liveness Probe | `GET /health` cepat tanpa memanggil DB | `src/routes/health.routes.ts` | **Terverifikasi (PASS)** |
| 7 | Readiness Probe | `GET /ready` memeriksa DB (`200 siap` / `503 belum`) | `src/routes/health.routes.ts`, `src/health/kesiapan.ts` | **Terverifikasi (PASS)** |
| 8 | Graceful Shutdown | Menunggu request aktif selesai sebelum tutup server & DB; timeout paksa `exit(1)` | `src/config/shutdown.ts`, probe `SIGTERM` (`0`) & timeout 1ms (`1`) | **Terverifikasi (PASS)** |
| 9 | Preflight Check | Pengecekan Node, env, dan hasil build sebelum deploy | `scripts/preflight.ts` (lulus dev/prod valid; gagal exit `1` jika invalid) | **Terverifikasi (PASS)** |
| 10 | Test Suite | Unit & integration test berjalan otomatis tanpa memodifikasi `dev.db` | `npm test` (`59/59 pass`, menggunakan `test.db` terisolasi) | **Terverifikasi (PASS)** |
| 11 | Containerization | Multi-stage `Dockerfile` non-root + `compose.yaml` + `HEALTHCHECK` | `Dockerfile`, `compose.yaml` ada, namun `docker` belum tersedia lokal | **Belum dilaksanakan / Perlu dilengkapi** |

---

## 2. Catatan Pembagian Tugas & Diskusi Kelompok 1

- **Anggota:** Della Kartika, Nadya Zahra Aulia, Rico Muhammad F, Nabilla Natasya Putri.
- **Pembagian Tugas Aktual:** **Belum dilaksanakan / Perlu dilengkapi** (menunggu koordinasi pembagian tugas antaranggota Kelompok 1).
- **Notulensi Diskusi & Review Silang:** **Belum dilaksanakan / Perlu dilengkapi**.
- **Pengujian `docker compose up` & Simulasi Kegagalan Container:** **Belum dilaksanakan / Perlu dilengkapi** (perlu dijalankan pada mesin dengan Docker Desktop / Docker Engine terpasang).
