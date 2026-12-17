# Tugas Pertemuan 14 — Dokumentasi API (OpenAPI 3.1) dan Integrasi Client

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (`SI-VA`)  
**Studi Kasus:** Sistem Informasi Perpustakaan  
**Port Default:** `3014`

---

## 1. Deskripsi Singkat

Proyek ini melanjutkan hasil Pertemuan 13 dengan menambahkan **kontrak OpenAPI 3.1** (`src/docs/openapi.ts`), pemeriksa skema (`src/docs/skema.ts`), penyajian dokumen JSON & HTML (`GET /openapi.json` dengan `Cache-Control: no-store` dan `GET /docs` dengan sanitasi karakter HTML), serta `client.ts` berbasis kontrak yang memvalidasi status HTTP dan struktur JSON response terhadap OpenAPI sebelum memakai data.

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

Untuk melihat dokumentasi dan menjalankan *contract client* (pada terminal kedua saat server menyala):
- Dokumen JSON: `http://localhost:3014/openapi.json`
- Penampil HTML: `http://localhost:3014/docs`
- Jalankan client:
  ```bash
  npm run client
  ```

---

## 3. Endpoint Dokumentasi & Cakupan OpenAPI 3.1

- `GET /openapi.json`: Menyajikan objek `dokumenOpenAPI` (`openapi: 3.1.0`) dengan header `Cache-Control: no-store`.
- `GET /docs`: Menampilkan daftar endpoint, parameter, contoh body, dan status response dengan sanitasi HTML (`amankanHtml`).
- Endpoint terdokumentasi: `/api/health`, `/auth/register`, `/auth/login`, `/protected/me`, `/buku`, `/buku/{id}` (`GET`, `PATCH`, `DELETE`), `/anggota`, dan `/anggota/{id}` (`DELETE`), lengkap dengan skema `ResponsError` (`code` enum & `requestId`) dan status `429`.

---

## 4. Hasil Pemeriksaan dan Pengujian Aktual

- `npx prisma migrate dev --name init`: **Berhasil** (`20261217071530_init`).
- `npx prisma generate`: **Berhasil** (Prisma Client 7.10.1).
- `npm run typecheck`: **Lulus (exit code 0)**.
- `npm test`: **8 tests, 2 suites, 8 pass, 0 fail** (`duration_ms 3917.5834`).

### Keluaran Aktual `npm run client` (Dijalankan 2 Kali)

```text
--- CLIENT RUN 1 ---
Menjalankan contract client ke http://localhost:3014...
[1] GET /openapi.json -> 200 (3.1.0, REST API Sistem Informasi Perpustakaan)
[2] GET /api/health -> 200 | requestId=69de1ec3-4bec-4a95-9519-4a3251040fd3
[3] POST /auth/register -> 201 | role=anggota
[4] POST /auth/login -> 200 | token diterima & tervalidasi
[5] GET /buku?judul=clean -> 200 | total=0
[6] GET /buku/999999 -> 404 | code=NOT_FOUND
Semua request client lulus verifikasi kontrak OpenAPI 3.1.

--- CLIENT RUN 2 ---
Menjalankan contract client ke http://localhost:3014...
[1] GET /openapi.json -> 200 (3.1.0, REST API Sistem Informasi Perpustakaan)
[2] GET /api/health -> 200 | requestId=5645e97e-ef29-4349-9ac6-046ffc19c641
[3] POST /auth/register -> 201 | role=anggota
[4] POST /auth/login -> 200 | token diterima & tervalidasi
[5] GET /buku?judul=clean -> 200 | total=0
[6] GET /buku/999999 -> 404 | code=NOT_FOUND
Semua request client lulus verifikasi kontrak OpenAPI 3.1.
```

---

## 5. Penggunaan AI sebagai Coding Assistant

AI membantu menyusun `src/docs/openapi.ts`, `src/docs/skema.ts`, `src/docs/halaman.ts`, dan `client.ts`. Seluruh skema dan contract client diverifikasi langsung melalui `npm test` dan eksekusi dua kali `npm run client` terhadap server lokal.
