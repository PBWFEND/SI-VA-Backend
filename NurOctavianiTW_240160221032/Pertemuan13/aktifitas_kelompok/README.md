# Aktivitas Kelompok — Pertemuan 13
## Peta Kasus Uji REST API Sistem Informasi Perpustakaan

**Kelompok 3:**
1. Nur Octaviani
2. Muhammad Khotim
3. Winda

---

## 1. Tujuan

Menyusun **Peta Kasus Uji** untuk **Sistem Informasi Perpustakaan** yang mencakup kasus positif, minimal dua kasus negatif dari client per endpoint utama, kondisi database/server, serta assertion kontrak (`status`, `code`, `details`, dan `requestId`).

---

## 2. Peta Kasus Uji Endpoint Utama

| Endpoint | Kasus Positif | Kasus Negatif Client (Min. 2) | Kondisi Database / Server | Assertion Kontrak |
| :--- | :--- | :--- | :--- | :--- |
| `GET /api/health` | Mengembalikan status `up` & koneksi DB aktif | — (endpoint publik baca) | Koneksi SQLite terhubung vs gagal | `status=200`, `success=true`, `X-Request-Id` cocok dengan `body.requestId` |
| `POST /auth/register` | Mendaftarkan pengguna baru dengan role default `"anggota"` | 1. Format `nim` tidak valid / `password` < 8 char (`400`)<br>2. Mengirim field `role: "admin"` (`400`) | Duplikasi `email` atau `nim` di DB (`P2002` -> `409`) | `201`/`400`/`409`, `code` (`VALIDATION_ERROR`/`CONFLICT`), `details` array, `passwordHash` tidak ada di body |
| `POST /auth/login` | Login kredensial benar mengembalikan JWT & profil publik | 1. Format email salah / tipe password bukan string (`400`)<br>2. Password salah atau email tidak ada (`401`) | Hash `scrypt` terverifikasi di DB | `200`/`400`/`401`, `code` (`VALIDATION_ERROR`/`UNAUTHORIZED`), `data.token` string, `requestId` UUID |
| `GET /protected/me` | Token valid mengembalikan profil akun terkait | 1. Tanpa header `Authorization` (`401`)<br>2. Token dimodifikasi / rusak (`401`) | Pengguna ditemukan atau dihapus (`404`) | `200`/`401`/`404`, `code=UNAUTHORIZED` saat ditolak, `requestId` cocok header |
| `GET /buku` | Mengambil daftar buku, mendukung filter `?judul=` & `?minStok=` | 1. `minStok=abc` (`400`)<br>2. Tanpa token (`401`) | Query terparameterisasi ke SQLite | `200`/`400`/`401`, `code=VALIDATION_ERROR`, `details`, `data` array |
| `POST /buku` | Petugas/admin menambah buku valid (termasuk `stok: 0`) | 1. `judul` terlalu pendek (< 3 char) atau `stok: -1` (`400`)<br>2. Role `anggota` mencoba menambah buku (`403`) | Persistensi baris baru di tabel `Buku` | `201`/`400`/`403`, `code` (`VALIDATION_ERROR`/`FORBIDDEN`), `data.id` angka |
| `PATCH /buku/:id` | Petugas/admin memperbarui sebagian field buku | 1. Body kosong `{}` atau field tidak dikenal (`400`)<br>2. ID tidak ditemukan (`404`) | Prisma `P2025` dipetakan `404` | `200`/`400`/`404`, `code=NOT_FOUND` atau `VALIDATION_ERROR`, `requestId` |
| `DELETE /buku/:id` | Petugas/admin menghapus buku berdasarkan ID | 1. ID bukan angka (`400`)<br>2. ID tidak ada (`404`) / role `anggota` (`403`) | Prisma `P2025` dipetakan `404` | `204` tanpa body, atau `400`/`403`/`404` dengan `code` & `requestId` |
| `POST /anggota` | Petugas/admin menambah anggota baru | 1. Format `nim` tidak valid / field wajib kosong (`400`)<br>2. Role `anggota` mencoba akses (`403`) | Duplikasi `nim` (`P2002` -> `409`) | `201`/`400`/`403`/`409`, `code=CONFLICT` saat NIM sama |
| `DELETE /anggota/:id` | Admin menghapus data anggota | 1. Role `petugas` mencoba hapus (`403`)<br>2. ID tidak ditemukan (`404`) | Prisma `P2025` dipetakan `404` | `204` atau `403`/`404` dengan `code=FORBIDDEN`/`NOT_FOUND` |
| `GET /tidak-ada` | — | Endpoint asing | Middleware `notFoundMiddleware` | `404`, `code=NOT_FOUND`, `X-Request-Id` === `body.requestId` |
