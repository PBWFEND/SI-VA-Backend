# Aktivitas Kelompok — Pertemuan 15
## Finalization Checklist & Strategi Deployment

**Mata Kuliah:** Pemrograman Berbasis Web Framework Backend  
**Domain Sistem Informasi:** Sistem Informasi Absensi Organisasi

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Checklist Finalisasi Project

- [x] `tsconfig.build.json` terpisah dari `tsconfig.json` dan `npm run build` menghasilkan `dist/server.js`
- [x] `npm start` menjalankan `node dist/server.js` tanpa `--experimental-strip-types`
- [x] Konfigurasi dibaca satu kali dari environment, divalidasi menyeluruh, seluruh masalah dilaporkan sekaligus, dan dibekukan dengan `Object.freeze`
- [x] URL database disamarkan (`samarkanDatabaseUrl`) sebelum dicetak ke log atau output preflight
- [x] `GET /health` (liveness tanpa dependensi DB) dan `GET /ready` (readiness memeriksa konfigurasi + DB `SELECT 1`) terpisah
- [x] Graceful shutdown `SIGINT` dan `SIGTERM` dengan batas waktu 10 detik + `prisma.$disconnect()`
- [x] Skrip `npm run preflight` mengembalikan exit code `0` bila siap dan `1` bila bermasalah
- [x] `.env.example`, `.gitignore`, dan `.dockerignore` konsisten
- [x] `Dockerfile` multi-stage (`node:22-alpine`, `npm ci`, `USER node`, `HEALTHCHECK`) dan `compose.yaml` tersedia
- [ ] Uji `docker build` / `docker run` lokal — **belum dapat dijalankan** pada perangkat pengujian saat ini karena keterbatasan hardware (lihat catatan di bawah)

## Catatan Kompatibilitas Docker

Pada mesin pengujian Windows 11 Home (Intel Celeron N4020, RAM 3.83 GB, ruang kosong drive `C:` 3.98 GB, WSL belum terpasang), instalasi Docker Desktop tidak dipaksakan demi menjaga kestabilan perangkat dan mematuhi persyaratan minimum Docker Desktop (WSL 2 + ruang disk & RAM memadai). Aplikasi tetap berjalan penuh secara lokal tanpa Docker menggunakan `npm run build` dan `npm start`, serta file `Dockerfile` dan `compose.yaml` tetap disediakan untuk dijalankan pada perangkat/CI yang mendukung Docker.

## Referensi Deployment Production

- **Database:** SQLite digunakan untuk pengembangan lokal. Untuk deployment multi-instance/host dengan filesystem sementara (seperti Render Free), gunakan PostgreSQL terkelola (misalnya Supabase) dan sesuaikan `provider`, `DATABASE_URL`, serta migration.
- **Migration:** Jalankan `prisma migrate deploy` sebagai langkah rilis terpisah, bukan di dalam `npm start`.
- **Secret:** Seluruh nilai rahasia (`JWT_SECRET`, `DATABASE_URL`) disuntikkan melalui platform secret manager / environment variables.
