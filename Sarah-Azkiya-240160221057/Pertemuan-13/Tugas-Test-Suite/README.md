# Tugas Test Suite Endpoint Utama — Sistem Informasi Perpustakaan (Pertemuan 13)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Kelas:** SI-VA
- **Kelompok:** 6 (Raihan Anugrah Pratama, Yosep Adipura Herdi, Sarah Azkiya)
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Cakupan Test Suite (§22)

1. **Test Unit ([`tests/unit/validasi.test.ts`](./tests/unit/validasi.test.ts)):**
   Menguji fungsi murni `validasiDataBuku`, `validasiFilter`, `bacaId`, dan `validasiDataAnggota` (6 kasus uji).
2. **Test Integrasi ([`tests/integration/api.test.ts`](./tests/integration/api.test.ts)):**
   Menggunakan server HTTP sementara (`app.listen(0, "127.0.0.1")`) dan `beforeEach(resetDatabase)` agar deterministik. Mencakup **4 endpoint utama**:
   - `/api/health` (positif `200` + `requestId`, negatif `404 NOT_FOUND`)
   - `/api/buku` (positif CRUD + filter case-insensitive; negatif validasi `400`, judul >100 kar `400`, duplikat `409 CONFLICT`, JSON rusak `400`, ID non-angka `400`, ID tidak ditemukan `404`)
   - `/api/anggota` (positif daftar/buat/hapus; negatif role mahasiswa `403 FORBIDDEN`, NIM duplikat `409 CONFLICT`)
   - `/api/auth` (positif register `201` + login `200`; negatif `role` di register `400`, login salah `401 UNAUTHORIZED`)
3. **Koleksi Postman:** Tersedia di [`postman/perpustakaan.postman_collection.json`](./postman/perpustakaan.postman_collection.json) dan [`postman/perpustakaan.postman_environment.json`](./postman/perpustakaan.postman_environment.json).

---

## Cara Menjalankan Test & Typecheck

```powershell
Copy-Item .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm test
```

---

## Hasil Pengujian Aktual (2x Eksekusi Berurutan)

- **`npm run typecheck`:** Lulus (`0` error).
- **`npm test` — Run 1:** `tests 15`, `suites 5`, `pass 15`, `fail 0` (`duration_ms 7714.775`).
- **`npm test` — Run 2:** `tests 15`, `suites 5`, `pass 15`, `fail 0` (`duration_ms 7230.3241`).
