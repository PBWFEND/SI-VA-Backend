# Aktivitas Kelompok — Pertemuan 15
## Checklist Finalisasi Produksi Sistem Informasi Perpustakaan

**Kelompok 3:**
1. Nur Octaviani
2. Muhammad Khotim
3. Winda

---

## 1. Tujuan

Menyusun dan memverifikasi **Checklist Finalisasi Produksi** untuk **Sistem Informasi Perpustakaan** agar aplikasi siap dibangun (`dist/server.js`), divalidasi konfigurasinya sebelum membuka port, dipantau kesehatannya melalui `/health` dan `/ready`, dihentikan secara terkendali (`SIGTERM`), serta didokumentasikan untuk dijalankan pada lingkungan baru.

---

## 2. Checklist Finalisasi Produksi

| No | Item Finalisasi | Implementasi pada Project | Kriteria Lulus |
| :-: | :--- | :--- | :--- |
| 1 | **Build TypeScript Produksi** | `tsconfig.build.json` (`rewriteRelativeImportExtensions: true`, `outDir: "dist"`) | `npm run build` menghasilkan `dist/server.js` dan `dist/prisma/generated/client.js`; `npm start` menjalankan `node dist/server.js` |
| 2 | **Validasi Environment Terpusat** | `src/config/env.ts` (`bacaKonfigurasi`, `KonfigurasiError`, `Object.freeze`) | Seluruh masalah variabel dikumpulkan sekaligus; pada `NODE_ENV=production`, `DATABASE_URL` wajib diisi |
| 3 | **Penyamaran Secret & URL DB** | `samarkanDatabaseUrl()` dan logger `redaksi()` | Kredensial pada `DATABASE_URL` dan `JWT_SECRET` tidak tercetak pada log/preflight |
| 4 | **Pemisahan `/health` dan `/ready`** | `src/health/kesiapan.ts` & `src/routes/health.routes.ts` | `/health` selalu `200` jika proses hidup (tanpa DB); `/ready` memeriksa DB & konfigurasi (`200` / `503`) |
| 5 | **Graceful Shutdown Berbatas Waktu** | `server.ts` (`SIGINT`, `SIGTERM`, `BATAS_TUTUP_MS = 10_000`) | Server menutup request aktif lalu memutus koneksi Prisma dan keluar kode `0` |
| 6 | **Berkas Ignore & Contoh Konfigurasi** | `.env.example`, `.gitignore`, `.dockerignore` | `node_modules/`, `dist/`, `.env`, `*.db`, `prisma/generated/` tidak masuk Git maupun build context Docker |
| 7 | **Dockerfile Multi-Stage & Compose** | `Dockerfile` (`node:22-alpine` + toolchain `better-sqlite3` + `prisma generate` + `USER node`) & `compose.yaml` | Volume persisten SQLite `/app/data` disiapkan dengan kepemilikan `node` dan healthcheck `/health` |
| 8 | **Preflight Check Sebelum Deploy** | `scripts/preflight.ts` (`npm run preflight`) | Exit code `0` jika siap, `1` jika konfigurasi/build bermasalah |
| 9 | **Dokumentasi Clone Baru** | `README.md` + `.env.example` | Penguji dapat menjalankan dari `npm ci` -> `migrate` -> `typecheck` -> `test` -> `build` -> `preflight` -> `start` tanpa penjelasan lisan |
