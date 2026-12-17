# Aktivitas Kelompok — Pertemuan 10
## Perancangan Endpoint Terlindungi, Klaim JWT, dan Authorization Berbasis Role

**Kelompok 3:**
1. Nur Octaviani
2. Muhammad Khotim
3. Winda

---

## 1. Tujuan Rancangan

Merancang mekanisme *authorization* berbasis *JSON Web Token* (JWT) dan *Role-Based Access Control* (RBAC) pada **Sistem Informasi Perpustakaan** sebagai kelanjutan dari *authentication* pada Pertemuan 9.

---

## 2. Klaim JWT yang Digunakan

| Klaim | Isi | Keterangan |
| :--- | :--- | :--- |
| `sub` | ID pengguna (`pengguna.id`) | Identitas subjek akun yang sudah terverifikasi |
| `role` | `"admin"`, `"petugas"`, atau `"anggota"` | Hak akses pengguna pada sistem perpustakaan |
| `iat` | *Issued at* (timestamp) | Waktu penerbitan token oleh server |
| `exp` | *Expiration time* (`JWT_EXPIRES_IN`, mis. `15m`) | Batas masa berlaku access token |

> **Catatan keamanan:** Payload JWT hanya disandikan dengan *base64url*, tidak terenkripsi. Oleh karena itu `password`, `passwordHash`, maupun data sensitif tidak dimasukkan ke dalam payload JWT, dan secret penandatanganan (`JWT_SECRET`, minimal 32 byte) hanya disimpan pada environment variable.

---

## 3. Matriks Endpoint Terlindungi & Role

| Method & Endpoint | Autentikasi (`401`) | Role Diizinkan (`403` jika ditolak) | Keterangan |
| :--- | :---: | :--- | :--- |
| `GET /` & `GET /api/health` | Publik | Semua | Status server dan koneksi database |
| `POST /auth/register` | Publik | Semua (role dipaksa `"anggota"`) | Pendaftaran akun baru; menolak field `role` dari publik (`400`) |
| `POST /auth/login` | Publik | Semua | Verifikasi kredensial dan penerbitan access token JWT |
| `GET /protected/me` | Wajib | `admin`, `petugas`, `anggota` | Melihat profil akun sendiri berdasarkan klaim `sub` |
| `GET /protected/petugas` | Wajib | `admin`, `petugas` | Area operasional staf perpustakaan |
| `GET /protected/pengguna` | Wajib | `admin` | Daftar seluruh akun pengguna sistem |
| `GET /buku`, `GET /buku/:id` | Wajib | `admin`, `petugas`, `anggota` | Membaca katalog dan detail buku |
| `POST /buku`, `PATCH /buku/:id`, `DELETE /buku/:id` | Wajib | `admin`, `petugas` | Operasi administratif pengelolaan katalog buku |
| `GET /anggota`, `GET /anggota/:id` | Wajib | `admin`, `petugas` | Melihat daftar dan detail anggota perpustakaan |
| `POST /anggota`, `PATCH /anggota/:id` | Wajib | `admin`, `petugas` | Menambah dan memperbarui data anggota |
| `DELETE /anggota/:id` | Wajib | `admin` | Penghapusan data anggota hanya oleh administrator |

---

## 4. Pemisahan `401 Unauthorized` vs `403 Forbidden`

| Kondisi Request | Status HTTP | Alasan |
| :--- | :---: | :--- |
| Header `Authorization` tidak ada atau bukan `Bearer <token>` | `401 Unauthorized` | Server belum menerima bukti identitas |
| Token dimodifikasi, rusak, memakai algoritma `none`, atau kedaluwarsa (`exp`) | `401 Unauthorized` | Bukti identitas tidak valid |
| Token valid, tetapi role `"anggota"` mencoba `POST /buku` atau `GET /protected/pengguna` | `403 Forbidden` | Identitas terverifikasi, tetapi hak akses tidak mencukupi |
| Token valid dan role sesuai | `200` / `201` / `204` | Request diteruskan ke controller |
