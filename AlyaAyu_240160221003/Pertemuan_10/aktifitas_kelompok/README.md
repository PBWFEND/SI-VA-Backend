# Aktivitas Kelompok — Pertemuan 10
## Perancangan Endpoint Terlindungi, JWT, dan Role-Based Authorization

**Kelompok:** 2

### Anggota Kelompok

1. Muhammad Zaky
2. Alya Ayu Meysha
3. Sandika Yusuf Permana
4. Imam Abdillah Aulia

---

## 1. Domain Kelompok

Melanjutkan **Sistem Informasi Perpustakaan** dari Pertemuan 9, kelompok merancang mekanisme **JWT Access Token** (`Authorization: Bearer <token>`) dan **Role-Based Authorization** untuk memisahkan endpoint publik, endpoint terautentikasi, dan endpoint khusus role tertentu (`mahasiswa`, `staf`, `dosen`).

---

## 2. Tabel Rancangan Endpoint Terlindungi

| Endpoint | Middleware | Klaim Dibutuhkan | Role Diizinkan | Tanpa/Salah Token | Role Tidak Sesuai |
|---|---|---|---|---|---|
| `POST /auth/register` | - (Publik) | - | Semua (default `mahasiswa`, menolak field `role`) | - | - |
| `POST /auth/login` | - (Publik) | - | Semua | `401` (kredensial salah) | - |
| `GET /buku`, `GET /buku/:id` | - (Publik / Katalog) | - | Semua | - | - |
| `POST /buku`, `PATCH /buku/:id`, `DELETE /buku/:id` | `autentikasiWajib`, `periksaRole("dosen", "staf")` | `sub`, `role`, `exp` | `dosen`, `staf` | `401 Unauthorized` | `403 Forbidden` |
| `GET /anggota`, `GET /anggota/:id` | `autentikasiWajib` | `sub`, `role`, `exp` | Semua role terautentikasi | `401 Unauthorized` | - |
| `POST /anggota`, `PATCH /anggota/:id`, `DELETE /anggota/:id` | `autentikasiWajib`, `periksaRole("dosen", "staf")` | `sub`, `role`, `exp` | `dosen`, `staf` | `401 Unauthorized` | `403 Forbidden` |
| `GET /protected/me` | `autentikasiWajib` | `sub`, `role`, `exp` | Semua role terautentikasi | `401 Unauthorized` | - |
| `GET /protected/pengguna` | `autentikasiWajib`, `periksaRole("dosen")` | `sub`, `role`, `exp` | `dosen` | `401 Unauthorized` | `403 Forbidden` |

---

## 3. Tinjauan Risiko dan Perbedaan `401` vs `403`

1. **Endpoint yang Lupa Memasang Middleware:**
   - Memasang `router.use(autentikasiWajib)` pada tingkat router (`protected.routes.ts`) memastikan seluruh endpoint di bawah prefix `/protected` otomatis terlindungi sehingga endpoint baru tidak terlupa.
2. **Kebocoran Data Sensitif pada Payload JWT:**
   - Payload JWT hanya disandikan dengan *base64url*, **bukan dienkripsi**, sehingga siapa pun yang memegang token dapat membacanya.
   - Payload cukup memuat klaim minimal (`sub` dan `role`, ditambah `iat` dan `exp` dari `jsonwebtoken`). Password, `passwordHash`, maupun data pribadi sensitif tidak boleh dimasukkan ke payload.
3. **Perbedaan `401 Unauthorized` dan `403 Forbidden`:**
   - **`401 Unauthorized`**: request belum membawa bukti identitas yang sah (header `Authorization` kosong, bukan skema `Bearer`, signature tidak valid, atau token kedaluwarsa).
   - **`403 Forbidden`**: identitas client sudah terbukti sah melalui token valid, tetapi role yang dimiliki (`mahasiswa`) tidak memiliki izin untuk mengakses endpoint tersebut (misalnya `GET /protected/pengguna` atau `POST /buku`).
4. **Pengelolaan `JWT_SECRET`:**
   - `JWT_SECRET` wajib dibaca dari environment variable dan divalidasi minimal 32 byte saat server mulai berjalan agar aplikasi langsung gagal (*fail fast*) jika secret belum dikonfigurasi.
