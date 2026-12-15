# Aktivitas Kelompok — Peta Kasus Uji Sistem Informasi Perpustakaan (Pertemuan 13)

## Identitas Kelompok 6
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA)
- **Studi Kasus:** Sistem Informasi Perpustakaan
- **Anggota Kelompok:**
  1. Raihan Anugrah Pratama — 240160221036
  2. Yosep Adipura Herdi — 240160221048
  3. Sarah Azkiya — 240160221057

---

## Peta Kasus Uji Endpoint Utama (§18)

| Endpoint | Kasus Positif | Kasus Negatif Client 1 | Kasus Negatif Client 2 | Kondisi Server / DB | Assertion Kontrak |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /api/health` | Status `200`, `success: true`, koneksi SQLite aktif | Endpoint asing `/api/tidak-ada` → `404 NOT_FOUND` | Method tidak cocok → `404 NOT_FOUND` | Database terputus → `500 INTERNAL` | `status`, `code`, `requestId == X-Request-Id` |
| `GET /api/buku` | Daftar buku `200`, filter `?judul=clean&minStok=3` | `?minStok=abc` → `400 VALIDATION_ERROR` | `?minStok=999999999999` → `400 VALIDATION_ERROR` | Query DB gagal → `500 INTERNAL` | `status`, `code`, `details`, `requestId` |
| `GET /api/buku/:id` | Detail buku ditemukan → `200` | `:id` non-numerik (`/abc`) → `400 VALIDATION_ERROR` | `:id` tidak terdaftar (`/999999`) → `404 NOT_FOUND` | Koneksi Prisma gagal → `500 INTERNAL` | `status`, `code`, `requestId` |
| `POST /api/buku` | Input lengkap oleh `staf` → `201 Created` | `judul`/`penulis` kosong atau >100 kar → `400 VALIDATION_ERROR` | Duplikat `(judul, penulis)` → `409 CONFLICT` (plus `401`/`403`) | Constraint unik DB (`P2002`) → `409` | `status`, `code`, `details`, `requestId` |
| `PATCH /api/buku/:id` | Update `stok` oleh `staf` → `200` | Body kosong `{}` → `400 VALIDATION_ERROR` | ID tidak ditemukan → `404 NOT_FOUND` | Prisma `P2025` → `404 NOT_FOUND` | `status`, `code`, `requestId` |
| `DELETE /api/buku/:id` | Hapus buku oleh `staf` → `204 No Content` | `:id` non-numerik → `400 VALIDATION_ERROR` | Buku tidak ditemukan → `404 NOT_FOUND` | Prisma `P2025` → `404 NOT_FOUND` | `status`, `code`, `requestId` |
| `POST /api/anggota` | Registrasi anggota oleh `staf` → `201` | Akses oleh `mahasiswa` → `403 FORBIDDEN` | NIM duplikat → `409 CONFLICT` | Prisma `P2002` → `409 CONFLICT` | `status`, `code`, `requestId` |
| `POST /api/auth/register` & `/login` | Register (`201`) & login sukses mengembalikan token (`200`) | Mengirim `role` di register → `400 VALIDATION_ERROR` | Password salah / email tak terdaftar → `401 UNAUTHORIZED` | Unique constraint email/NIM → `409` | `status`, `code`, tanpa `passwordHash` |

## Koleksi Postman
Koleksi dan environment tersedia di [`../Tugas-Test-Suite/postman/perpustakaan.postman_collection.json`](../Tugas-Test-Suite/postman/perpustakaan.postman_collection.json) dan [`../Tugas-Test-Suite/postman/perpustakaan.postman_environment.json`](../Tugas-Test-Suite/postman/perpustakaan.postman_environment.json). Setiap kasus pada suite test integrasi dijalankan terisolasi menggunakan `beforeEach(resetDatabase)` sehingga tidak bergantung pada data test lain.
