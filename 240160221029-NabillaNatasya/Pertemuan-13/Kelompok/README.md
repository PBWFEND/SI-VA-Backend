# Aktivitas Kelompok — Pertemuan 13 (Testing REST API)

**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Domain Studi Kasus:** Sistem Informasi Absensi Organisasi/Mahasiswa  

## Anggota Kelompok 1

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Peta Kasus Uji REST API Sistem Absensi

Setiap endpoint diuji minimal dengan 1 skenario **positif**, 2 skenario **negatif (kesalahan client)**, serta 1 skenario **kondisi server / basis data / keamanan**. Seluruh skenario gagal menegaskan kontrak error (`status`, `code`, `details` bila ada, dan `requestId` yang cocok dengan header `X-Request-Id`).

| Endpoint | Kasus Positif | Kasus Negatif Client 1 | Kasus Negatif Client 2 | Kondisi Server / Basis Data / Auth |
|----------|---------------|------------------------|------------------------|------------------------------------|
| `POST /auth/register` | Registrasi mahasiswa valid -> `201`, role default `"mahasiswa"`, tanpa `passwordHash` di response | Email duplikat -> `409`, `code: "CONFLICT"`, `requestId` terisi | Payload menyisipkan `role: "admin"` / format salah -> `400`, `code: "VALIDATION_ERROR"`, `details` berupa array | Unique constraint SQLite/Prisma (`P2002`) dipetakan ke `CONFLICT`; JSON rusak -> `400 VALIDATION_ERROR` |
| `POST /auth/login` | Login kredensial benar -> `200`, memperoleh JWT `token` valid | Password salah / email tidak ada -> `401`, `code: "UNAUTHORIZED"`, `requestId` | Body melebihi `100kb` atau JSON malformed -> `413` / `400`, `code: "VALIDATION_ERROR"` | Rate limiter `/auth` mencegah brute-force (`429 TOO_MANY_REQUESTS`) |
| `GET /protected/pengguna` | *(uji RBAC)* Akses admin/dosen terotentikasi -> `200` | Tanpa header `Authorization` -> `401`, `code: "UNAUTHORIZED"` | Token role `mahasiswa` mencoba akses -> `403`, `code: "FORBIDDEN"` | Penanganan error tanpa kebocoran klaim/secret JWT |
| `GET /absensi` | Ambil daftar + filter `?status=hadir` (case-insensitive) -> `200`, `total` akurat | Query `?status=Cuti` di luar whitelist -> `400`, `code: "VALIDATION_ERROR"`, `details` | Tanpa token JWT -> `401`, `code: "UNAUTHORIZED"` | Database dibersihkan per test (`beforeEach`) sehingga query selalu deterministik |
| `GET /absensi/:id` | ID valid tersedia -> `200`, detail sesuai data di DB | ID bukan angka (`abc`) / `<= 0` -> `400`, `code: "VALIDATION_ERROR"` | ID valid namun tidak ada di DB (`999999`) -> `404`, `code: "NOT_FOUND"`, header `X-Request-Id == body.requestId` | Isolasi file DB per worker (`prisma/test-<pid>.db`) agar eksekusi paralel aman |
| `POST /absensi` | Payload valid oleh user login -> `201`, data tersimpan di SQLite | NIM `< 8` digit atau status ilegal -> `400`, `code: "VALIDATION_ERROR"`, `details` terisi | Panjang `nama > 100` atau field ilegal (`role`) -> `400`, `code: "VALIDATION_ERROR"` | Memastikan trim spasi & normalisasi status tersimpan konsisten |
| `PATCH /absensi/:id` | Staf/Admin mengubah status (`Sakit`) -> `200`, record di DB terbarui | Mahasiswa biasa mencoba update -> `403`, `code: "FORBIDDEN"` | Body kosong `{}` -> `400`, `code: "VALIDATION_ERROR"` | ID tidak ditemukan -> `404`, `code: "NOT_FOUND"` |
| `DELETE /absensi/:id` | Admin/Dosen menghapus data valid -> `204 No Content` | Mahasiswa biasa mencoba hapus -> `403`, `code: "FORBIDDEN"` | Menghapus ID yang sudah dihapus / tidak ada -> `404`, `code: "NOT_FOUND"` | Memastikan data benar-benar terhapus pada lookup berikutnya |

---

## Koleksi Postman Bersama
- Collection: [absensi.postman_collection.json](file:///D:/SI-VA-Backend/240160221029-NabillaNatasya/Pertemuan-13/tugas-test-suite/postman/absensi.postman_collection.json)
- Environment: [absensi.postman_environment.json](file:///D:/SI-VA-Backend/240160221029-NabillaNatasya/Pertemuan-13/tugas-test-suite/postman/absensi.postman_environment.json)
