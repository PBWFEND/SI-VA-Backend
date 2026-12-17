# Tugas Pertemuan 13 — Testing REST API (Test Suite)

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (`SI-VA`)  
**Studi Kasus:** Sistem Informasi Perpustakaan  
**Port Default:** `3013`

---

## 1. Deskripsi Singkat

Proyek ini melanjutkan hasil Pertemuan 12 dengan menambahkan **test suite otomatis** menggunakan runner bawaan Node.js (`node:test` dan `node:assert/strict`) tanpa library testing eksternal:
- **Unit Test** (`tests/unit/validasi.test.ts`): Menguji fungsi validasi pada `src/validation/perpustakaan.validation.ts` secara terisolasi.
- **Integration Test** (`tests/integration/perpustakaan.test.ts`): Menguji endpoint `/api/health`, `/auth/register`, `/auth/login`, `/protected/*`, `/buku/*`, `/anggota/*`, serta `/tidak-ada` pada port dinamis `app.listen(0, "127.0.0.1")` dengan isolasi database pengujian (`prisma/test.db`) dan pembersihan tabel di `beforeEach`.
- **Koleksi Postman** (`postman/perpustakaan.postman_collection.json` & `postman/perpustakaan.postman_environment.json`): Siap dijalankan manual di Postman maupun via Newman (`npm run test:postman`).

---

## 2. Cara Menjalankan

```bash
npm install
cp .env.example .env    # isi JWT_SECRET lokal minimal 32 byte
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm test
npm start
```

---

## 3. Daftar Endpoint yang Diuji

1. `GET /api/health` dan `GET /tidak-ada` (korelasi `X-Request-Id` dan error `404 NOT_FOUND`)
2. `POST /auth/register` dan `POST /auth/login` (positif `201`/`200`, negatif `409 CONFLICT`, `401 UNAUTHORIZED`)
3. `GET /protected/me` dan `GET /protected/pengguna` (`401` tanpa/token rusak, `403 FORBIDDEN` untuk `anggota`, `200` untuk `admin`)
4. `GET /buku`, `POST /buku`, `PATCH /buku/:id`, `DELETE /buku/:id` (termasuk `stok: 0`, filter case-insensitive `?judul=clean`, `403 FORBIDDEN`, `400 VALIDATION_ERROR`, `404 NOT_FOUND`)
5. `GET /anggota`, `POST /anggota`, `DELETE /anggota/:id` (positif CRUD, `409 CONFLICT`, `403 FORBIDDEN` untuk `petugas`, dan determinisme `beforeEach`)

---

## 4. Hasil Pemeriksaan dan Pengujian Aktual

- `npx prisma migrate dev --name init`: **Berhasil** (`20261217070623_init`).
- `npx prisma generate`: **Berhasil** (Prisma Client 7.10.1).
- `npm run typecheck`: **Lulus (exit code 0)**.
- `npm test` (dijalankan **2 kali** berturut-turut):
  - **Run 1:** `22` tests, `11` suites, `22` pass, `0` fail (`duration_ms 7108.6786`).
  - **Run 2:** `22` tests, `11` suites, `22` pass, `0` fail (`duration_ms 9704.5451`).

```text
ℹ tests 22
ℹ suites 11
ℹ pass 22
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 7108.6786
```

---

## 5. Penggunaan AI sebagai Coding Assistant

AI membantu memisahkan fungsi validasi ke `perpustakaan.validation.ts` serta menyusun kerangka `tests/helpers.ts`, `tests/unit/validasi.test.ts`, `tests/integration/perpustakaan.test.ts`, dan koleksi Postman. Seluruh test dijalankan dua kali berturut-turut dan diverifikasi lulus 22/22 bersama `npm run typecheck`.
