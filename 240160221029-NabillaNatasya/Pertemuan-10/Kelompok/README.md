# Aktivitas Kelompok — Pertemuan 10: Perancangan JWT dan Authorization

**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Domain Studi Kasus:** Sistem Informasi Absensi Organisasi/Mahasiswa  

## Anggota Kelompok 1

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## 1. Tujuan Rancangan

Rancangan ini memperluas sistem authentication dari Pertemuan 9 dengan menambahkan **JSON Web Token (JWT)** untuk mempertahankan konteks login secara *stateless* serta **Role-Based Access Control (RBAC)** untuk membatasi akses endpoint **Sistem Informasi Absensi Organisasi/Mahasiswa**.

---

## 2. Klaim Token JWT dan Ketentuan Keamanan

| Aspek | Rancangan Implementasi | Alasan Teknis |
|---|---|---|
| **Algoritma Signature** | `HS256` via `jsonwebtoken` | Algoritma simetris standar; verifikasi membatasi `algorithms: ["HS256"]` untuk mencegah serangan *algorithm confusion*. |
| **Payload Klaim** | `{ sub: number, role: string, iat, exp }` | Hanya memuat ID pengguna (`sub`) dan hak akses (`role`); tidak memuat `password`, `passwordHash`, atau informasi sensitif lain karena payload JWT hanya disandikan Base64URL (bukan dienkripsi). |
| **Secret (`JWT_SECRET`)** | Dibaca dari environment `.env`, minimal 32 byte acak | Aplikasi menolak startup apabila secret kosong atau `< 32` byte. |
| **Masa Berlaku (`JWT_EXPIRES_IN`)** | Singkat, default `"15m"` | Membatasi jendela waktu penyalahgunaan jika token bocor. |
| **Pengiriman Token** | Header `Authorization: Bearer <token>` | Mencegah kebocoran token melalui log URL atau riwayat browser dibanding query string `?token=`. |
| **Registrasi Publik** | Role dipaksa `"mahasiswa"`, menolak field `role` dari body (`400`) | Mencegah *privilege escalation* saat pendaftaran akun baru. |

---

## 3. Tabel Rancangan Endpoint Publik dan Terlindungi

| Method | Endpoint | Autentikasi (`401`) | Role Diizinkan (`403` jika ditolak) | Klaim yang Dipakai | Fungsi pada Sistem Absensi |
|---|---|---|---|---|---|
| `GET` | `/` | Tidak perlu (Publik) | Semua | — | Status dasar API & identitas proyek |
| `GET` | `/api/health` | Tidak perlu (Publik) | Semua | — | Pemeriksaan koneksi basis data SQLite |
| `POST` | `/auth/register` | Tidak perlu (Publik) | Semua (menolak field `role` dengan `400`) | — | Registrasi akun baru dengan role default `mahasiswa` |
| `POST` | `/auth/login` | Tidak perlu (Publik) | Semua | — | Verifikasi kredensial & penerbitan JWT (`sub`, `role`) |
| `GET` | `/protected/me` | Wajib JWT (`401`) | Semua role terautentikasi | `sub` | Membaca profil akun pengguna yang sedang login dari DB |
| `GET` | `/protected/staf` | Wajib JWT (`401`) | `staf`, `pengurus`, `admin`, `dosen` | `role` | Melihat ringkasan rekap status absensi (`Hadir/Izin/Sakit/Alpa`) |
| `GET` | `/protected/pengguna` | Wajib JWT (`401`) | `admin`, `dosen` | `role` | Melihat daftar seluruh pengguna terdaftar |
| `GET` | `/absensi` | Wajib JWT (`401`) | Semua role terautentikasi (`mahasiswa`, `staf`, `pengurus`, `admin`, `dosen`) | `sub`, `role` | Melihat daftar data absensi dengan filter opsional |
| `GET` | `/absensi/:id` | Wajib JWT (`401`) | Semua role terautentikasi | `sub`, `role` | Melihat detail satu record absensi |
| `POST` | `/absensi` | Wajib JWT (`401`) | Semua role terautentikasi | `sub`, `role` | Mencatat data absensi baru |
| `PATCH` / `PUT` | `/absensi/:id` | Wajib JWT (`401`) | `staf`, `pengurus`, `admin`, `dosen` (`mahasiswa` $\rightarrow$ `403`) | `role` | Mengubah status/keterangan absensi yang sudah tercatat |
| `DELETE` | `/absensi/:id` | Wajib JWT (`401`) | `admin`, `dosen` (`mahasiswa` / `staf` $\rightarrow$ `403`) | `role` | Menghapus record absensi secara permanen |

---

## 4. Perbedaan Status `401 Unauthorized` dan `403 Forbidden`

| Kondisi Request | Status HTTP | Makna pada Sistem |
|---|:---:|---|
| Tidak ada header `Authorization` atau tidak berawalan `Bearer ` | `401 Unauthorized` | **Belum login / belum membawa bukti identitas.** |
| Token rusak, dimodifikasi, ditandatangani secret lain, atau kedaluwarsa (`exp`) | `401 Unauthorized` | **Bukti identitas tidak valid atau sudah kedaluwarsa.** |
| Token valid milik `mahasiswa`, tetapi mengakses `PATCH /absensi/:id` atau `GET /protected/pengguna` | `403 Forbidden` | **Identitas terbukti (sudah login), tetapi role tidak memiliki izin.** |

---

## 5. Tinjauan Keamanan Rancangan (Peer Review)

1. **Pemasangan Middleware di Tingkat Router:** Dengan memasang `router.use(autentikasiWajib)` pada `absensi.routes.ts` dan `protected.routes.ts`, tidak ada endpoint baru di dalam router tersebut yang berisiko terlupa diproteksi.
2. **Pemisahan `401` dan `403`:** Middleware `autentikasiWajib` selalu dijalankan sebelum `periksaRole(...)` sehingga urutan pemeriksaan selalu *Authentication* terlebih dahulu baru *Authorization*.
3. **Risiko Payload JWT:** Karena payload dapat di-decode siapa saja tanpa mengetahui secret, data sensitif seperti password hash atau secret tidak pernah dimasukkan ke payload, dan perubahan role di database mengharuskan login ulang untuk token *stateless* (atau query ulang untuk informasi profil di `/protected/me`).

---

## 6. Kesimpulan

Rancangan Pertemuan 10 mengintegrasikan penerbitan access token JWT dan middleware otorisasi berbasis role ke Sistem Informasi Absensi Organisasi/Mahasiswa sehingga endpoint sensitif (`PATCH`, `PUT`, `DELETE`, rekap staf, daftar pengguna) terlindungi dengan perbedaan status `401` dan `403` yang tegas.

