# Tugas Pertemuan 13 — Testing REST API (Unit & Integration Test Suite)

- **Mahasiswa**: Nabilla Natasya Putri (`240160221029`)
- **Studi Kasus**: Sistem Informasi Absensi Organisasi/Mahasiswa
- **Framework Test**: `node:test` & `node:assert/strict` (bawaan Node.js 22)

## Struktur Test Suite
- `src/validation/absensi.validation.ts` — Fungsi validasi murni (`validasiId`, `validasiAbsensiBaru`, `validasiAbsensiUpdate`, `validasiQueryAbsensiParams`) yang dapat diuji langsung di unit test.
- `tests/helpers.ts` — Inisialisasi database SQLite terisolasi per proses (`prisma/test-<pid>.db`) agar `prisma/dev.db` tidak tersentuh, fungsi `bersihkanDatabase()` untuk `beforeEach`, serta helper server uji (`app.listen(0, "127.0.0.1")` + `fetch`, dengan fallback aman bila lingkungan OS membatasi loopback).
- `tests/unit/validasi.test.ts` — Unit test batas validasi input, normalisasi case-insensitive status, penolakan mass-assignment, dan batas panjang field.
- `tests/integration/auth.test.ts` — Integration test `POST /auth/register`, `POST /auth/login`, dan endpoint `/protected/*` (401/403/409/400/201/200).
- `tests/integration/absensi.test.ts` — Integration test CRUD `/absensi` (`POST`, `GET` list + filter, `GET /:id`, `PATCH /:id`, `DELETE /:id`) beserta assertion `code`, `details`, dan korelasi `requestId`.
- `postman/` — Collection & environment Postman (`absensi.postman_collection.json`, `absensi.postman_environment.json`).

## Cara Menjalankan
```bash
npm install
copy .env.example .env
# Isi JWT_SECRET minimal 32 karakter pada .env
npx prisma migrate deploy
npx prisma generate
npm run typecheck
npm test
```
Untuk memverifikasi determinisme: jalankan `npm test` dua kali berturut-turut dan pastikan seluruh kasus tetap lulus tanpa sisa data.
