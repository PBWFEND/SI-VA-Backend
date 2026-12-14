# Aktivitas Kelompok — Pertemuan 13 (Peta Kasus Uji REST API)

- **Mata Kuliah:** Praktikum Pemrograman Backend
- **Kelas:** SI-VA
- **Kelompok:** 2

## Anggota Kelompok

1. Muhammad Zaky
2. Alya Ayu Meysha (`240160221003`)
3. Sandika Yusuf Permana
4. Imam Abdillah Aulia

---

## Peta Kasus Uji Mini Project (Sistem Informasi Perpustakaan)

Peta ini diturunkan langsung dari **Peta Kegagalan Pertemuan 12**. Setiap *endpoint* memiliki minimal satu kasus positif, dua kasus negatif dari *client*, dan satu kondisi *server*/database, lengkap dengan *assertion* kontrak (`status`, `code`, `details`, `requestId` yang cocok dengan header `X-Request-Id`).

| Endpoint | Kasus Positif | Kasus Negatif Client 1 | Kasus Negatif Client 2 | Kondisi Server / Database | Assertion Utama |
|:---------|:--------------|:-----------------------|:-----------------------|:--------------------------|:----------------|
| `GET /health` | Server sehat (`200`, `data.status: "up"`) | Melebihi rate limit (`429`, `RATE_LIMITED`) | Header JSON tidak relevan / CORS ditolak | Proses tidak bisa terhubung (shutdown) | `status`, `success`, `requestId` == `X-Request-Id` |
| `POST /auth/register` | Registrasi valid (`201`, tanpa `passwordHash`) | Nama/email/password `< 8` (`400`, `VALIDATION_ERROR`) | Mengirim field `role` pada payload (`400`, `VALIDATION_ERROR`) | Email sudah terdaftar (`Prisma P2002` -> `409`, `CONFLICT`) | `status`, `code`, `details`, `requestId`, tanpa kebocoran `passwordHash` |
| `POST /auth/login` | Login kredensial valid (`200`, token JWT returned) | Password salah (`401`, `UNAUTHORIZED`) | Body JSON rusak `{broken` (`400`, `VALIDATION_ERROR`) | DB gagal saat cari akun (`500`, `INTERNAL`) | `status`, `code`, `requestId`, pesan generik pada `401` |
| `GET /protected/me` | Bearer token valid (`200`, profil pengguna) | Tanpa header `Authorization` (`401`, `UNAUTHORIZED`) | Token kedaluwarsa / secret salah (`401`, `UNAUTHORIZED`) | User pada klaim `sub` terhapus di DB (`404`, `NOT_FOUND`) | `status`, `code`, `requestId`, field user |
| `GET /protected/pengguna` | Role `dosen` (`200`, daftar pengguna) | Role `mahasiswa` atau `staf` (`403`, `FORBIDDEN`) | Tanpa token (`401`, `UNAUTHORIZED`) | Query pengguna gagal (`500`, `INTERNAL`) | `status`, `code`, `requestId` |
| `GET /buku` | Daftar buku + filter `?minStok=3&judul=clean` (`200`) | `minStok=abc` (`400`, `VALIDATION_ERROR`) | `judul` berupa array (`400`, `VALIDATION_ERROR`) | Koneksi DB putus (`500`, `INTERNAL`) | `status`, `code`, `details`, array `data`, `requestId` |
| `GET /buku/:id` | ID valid & buku ada (`200`, detail buku) | ID bukan angka `abc` (`400`, `VALIDATION_ERROR`) | ID negatif `0` (`400`, `VALIDATION_ERROR`) | ID `999` tidak ditemukan (`404`, `NOT_FOUND`) | `status`, `code`, `requestId` |
| `POST /buku` | Role `dosen`/`staf`, payload valid + `stok: 0` (`201`) | Role `mahasiswa` (`403`, `FORBIDDEN`) | Judul & penulis kosong (`400`, `VALIDATION_ERROR` + `details`) | Pelanggaran unique constraint (`P2002` -> `409`, `CONFLICT`) | `status`, `code`, `details`, `requestId` |
| `PATCH /buku/:id` | Update `stok` / `judul` valid (`200`) | Mengirim `id` atau payload kosong `{}` (`400`, `VALIDATION_ERROR`) | Role bukan `dosen`/`staf` (`403`, `FORBIDDEN`) | ID tidak ada (`P2025` -> `404`, `NOT_FOUND`) | `status`, `code`, `details`, `requestId` |
| `DELETE /buku/:id` | Hapus buku yang ada oleh `dosen`/`staf` (`204`) | ID bukan angka (`400`, `VALIDATION_ERROR`) | Tanpa token / role `mahasiswa` (`401` / `403`) | ID tidak ada (`P2025` -> `404`, `NOT_FOUND`) | `status`, `code`, `X-Request-Id` |
| `GET /anggota` & `GET /anggota/:id` | Token valid (`200`) | Tanpa token (`401`, `UNAUTHORIZED`) | `:id` bukan angka (`400`, `VALIDATION_ERROR`) | Anggota tidak ditemukan (`404`, `NOT_FOUND`) | `status`, `code`, `requestId` |
| `POST /anggota` & `PATCH /anggota/:id` | Role `dosen`/`staf`, data valid (`201`/`200`) | Field kosong / field asing (`400`, `VALIDATION_ERROR`) | Role `mahasiswa` (`403`, `FORBIDDEN`) | NIM duplikat (`P2002` -> `409`, `CONFLICT`) | `status`, `code`, `details`, `requestId` |
| `DELETE /anggota/:id` | Role `dosen`/`staf`, hapus sukses (`204`) | Role `mahasiswa` (`403`, `FORBIDDEN`) | `:id` invalid (`400`, `VALIDATION_ERROR`) | Anggota tidak ada (`P2025` -> `404`, `NOT_FOUND`) | `status`, `code`, `X-Request-Id` |
| `GET /tidak-ada` | - | Route tidak terdaftar (`404`, `NOT_FOUND`) | Body > 100 KB (`413`, `VALIDATION_ERROR`) | Fallback error handler (`500`, `INTERNAL`) | `status`, `success: false`, `code`, `requestId` |

---

## Verifikasi Kemandirian & Isolasi Kasus Uji

1. **Test Unit (`tests/unit/`):** menguji fungsi murni (validasi, hash `scrypt`, JWT sign/verify, `AppError` & logger redaction) tanpa jaringan dan tanpa database.
2. **Test Integrasi (`tests/integration/`):** menyalakan `app` pada port `0` (`127.0.0.1`), menjaga agar tidak bentrok port tetap.
3. **Determinisme:** kasus uji database mengosongkan tabel sebelum tiap test (`beforeEach`), sedangkan koleksi Postman memakai variabel unik berbasis timestamp (`emailUnik`, `nimUnik`, `judulUnik`) sehingga dapat dijalankan berulang kali pada server yang sama tanpa ketergantungan urutan.

---

## Koleksi Postman

Peta kasus uji di atas juga disimpan dalam format koleksi Postman pada:
- [perpustakaan.postman_collection.json](../tugas_test_suite/postman/perpustakaan.postman_collection.json)
- [perpustakaan.postman_environment.json](../tugas_test_suite/postman/perpustakaan.postman_environment.json)
