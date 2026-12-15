# Tugas Dokumentasi API & Demo Integrasi Client — Sistem Informasi Perpustakaan (Pertemuan 14)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Kelas:** SI-VA
- **Kelompok:** 6 (Raihan Anugrah Pratama, Yosep Adipura Herdi, Sarah Azkiya)
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Fitur Dokumentasi & Kontrak API (§22)

1. **OpenAPI 3.1.0 ([`src/docs/openapi.ts`](./src/docs/openapi.ts)):**
   Mendefinisikan `info`, `servers`, `tags`, `paths` (`/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/buku`, `/api/buku/{id}`, `/api/anggota`), `components.securitySchemes`, `components.schemas` (`Buku`, `BukuBaru`, `Anggota`, `AnggotaBaru`, `ResponsBuku`, `ResponsDaftarBuku`, `ResponsError`), rujukan `$ref`, serta header `X-Request-Id`.
2. **Penyajian Dokumen ([`src/routes/docs.routes.ts`](./src/routes/docs.routes.ts)):**
   - `GET /openapi.json`: Mengirim spesifikasi JSON dengan header `Cache-Control: no-store`.
   - `GET /docs`: Menampilkan daftar endpoint dalam halaman HTML dengan HTML escaping `amankan()`.
3. **Contract Testing ([`src/docs/skema.ts`](./src/docs/skema.ts) & `tests/`):**
   - Unit test (`tests/unit/dokumen.test.ts`): Memvalidasi seluruh `$ref` dan contoh skema.
   - Integration test (`tests/integration/integrasi.test.ts`): Memastikan response nyata endpoint `/api/health`, `POST /api/buku`, `GET /api/buku`, dan `404` cocok dengan skema OpenAPI.
4. **Demo Integrasi Client ([`client.ts`](./client.ts)):**
   Mengambil `/openapi.json`, memetakan path template (`/api/buku/{id}`), lalu mengirim request `GET /api/health`, `GET /api/buku`, dan `GET /api/buku/999999` sambil memvalidasi status code dan skema JSON sebelum memakai data.

---

## Cara Menjalankan & Melihat Dokumentasi

```powershell
Copy-Item .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm test
npm start
# Pada terminal terpisah saat server aktif:
npm run client
```
- Dokumen JSON: `http://localhost:3014/openapi.json`
- Penampil HTML: `http://localhost:3014/docs`

---

## Hasil Pengujian Aktual

- **`npm run typecheck`:** Lulus (`0` error).
- **`npm test`:** `tests 6`, `suites 2`, `pass 6`, `fail 0`.
- **`npm run client` (dijalankan 2x saat server aktif):**
  ```text
  1. Kontrak dimuat: API Sistem Informasi Perpustakaan v1.0.0
  2. GET /api/health -> status: 200 valid sesuai skema
  3. GET /api/buku -> status: 200 jumlah buku: 1
  4. GET /api/buku/999999 -> status: 404 code: NOT_FOUND
  ```
