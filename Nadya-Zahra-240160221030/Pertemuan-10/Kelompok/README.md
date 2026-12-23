# Aktivitas Kelompok — Pertemuan 10
## JWT dan Authorization: Access Token, Middleware, dan Role

**Mata Kuliah:** Pemrograman Berbasis Web Framework Backend  
**Domain Sistem Informasi:** Sistem Informasi Absensi Organisasi

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## 1. Desain Klaim JWT

Access token ditandatangani menggunakan algoritma `HS256` dengan secret dari environment (`JWT_SECRET` minimal 32 byte) dan masa berlaku singkat (`JWT_EXPIRES_IN=15m`).

| Klaim | Isi | Alasan |
|:--|:--|:--|
| `sub` | `id` akun pengguna | Identitas unik subjek |
| `role` | `admin` / `pengurus` / `anggota` | Evaluasi cepat hak akses (RBAC) |
| `iat` | Issued at (Unix timestamp) | Waktu penerbitan |
| `exp` | Expiration (Unix timestamp) | Membatasi umur token bila bocor |

**Data yang DILARANG ada di payload:** `password`, `passwordHash`, dan data sensitif lain karena payload JWT hanya disandikan *base64url*, **bukan dienkripsi**.

---

## 2. Matriks Endpoint Terlindungi & RBAC

| Method | Endpoint | Autentikasi | Role Diizinkan | Tanpa/Invalid Token | Role Tidak Sesuai |
|:--|:--|:-:|:--|:-:|:-:|
| `POST` | `/auth/register` | Publik | - (role dipaksa `anggota`) | - | - |
| `POST` | `/auth/login` | Publik | - | - | - |
| `GET` | `/auth/me` | Wajib | Semua role terautentikasi | `401` | - |
| `GET` | `/pengguna` | Wajib | `admin` | `401` | `403` |
| `GET` | `/anggota` | Wajib | `admin`, `pengurus`, `anggota` | `401` | - |
| `GET` | `/anggota/:id` | Wajib | `admin`, `pengurus`, `anggota` | `401` | - |
| `POST` | `/anggota` | Wajib | `admin`, `pengurus` | `401` | `403` |
| `PATCH` | `/anggota/:id` | Wajib | `admin`, `pengurus` | `401` | `403` |
| `DELETE` | `/anggota/:id` | Wajib | `admin` | `401` | `403` |
| `GET` | `/absensi` | Wajib | `admin`, `pengurus`, `anggota` | `401` | - |
| `GET` | `/absensi/:id` | Wajib | `admin`, `pengurus`, `anggota` | `401` | - |
| `POST` | `/absensi` | Wajib | `admin`, `pengurus` | `401` | `403` |
| `PATCH` | `/absensi/:id` | Wajib | `admin`, `pengurus` | `401` | `403` |
| `DELETE` | `/absensi/:id` | Wajib | `admin` | `401` | `403` |

---

## 3. Hasil Tinjauan Desain Kelompok

1. Semua route terlindungi memasang middleware `autentikasiWajib` dan `periksaRole(...)` di lapisan router — tidak diverifikasi manual satu per satu di controller.
2. Endpoint register publik menolak pengiriman field `role` (`400 Bad Request`) agar pengguna tidak bisa melakukan *privilege escalation*.
3. Verifikasi JWT mengunci algoritma `algorithms: ["HS256"]` dan menolak token tanpa header `Bearer `, signature rusak, maupun `exp` yang sudah lewat.
4. Perbedaan status dipatuhi konsisten: `401 Unauthorized` (belum/gagal autentikasi) dan `403 Forbidden` (sudah autentikasi, tetapi hak akses tidak mencukupi).
