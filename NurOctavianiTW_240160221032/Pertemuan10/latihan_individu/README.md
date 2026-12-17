# Latihan Individu — Pertemuan 10
## Penambahan Role Ketiga, Pengujian JWT, Verifikasi `exp`, dan Umur Token

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Studi Kasus:** Sistem Informasi Perpustakaan

---

## 1. Penerapan Tiga Role pada Sistem Informasi Perpustakaan

Sistem menggunakan tiga role terstruktur:
1. **`anggota`** — role default aman hasil registrasi publik; hanya dapat melihat profil sendiri (`/protected/me`) dan membaca katalog buku (`GET /buku`, `GET /buku/:id`).
2. **`petugas`** — staf perpustakaan; dapat mengelola katalog buku (`POST/PATCH/DELETE /buku`), membaca & mengelola data anggota (`GET/POST/PATCH /anggota`), dan mengakses `/protected/petugas`.
3. **`admin`** — administrator sistem; memiliki seluruh akses `petugas` ditambah akses penghapusan anggota (`DELETE /anggota/:id`) dan manajemen pengguna (`/protected/pengguna`).

---

## 2. Mengapa Klaim `exp` Wajib Diverifikasi pada Setiap Request

- Klaim `exp` (*expiration time*) membatasi jangka waktu validitas sebuah JWT setelah diterbitkan.
- Tanpa verifikasi `exp`, token yang pernah bocor atau dicuri tetap dapat dipakai selamanya meskipun sesi pengguna seharusnya sudah berakhir.
- `jwt.verify(token, secret, { algorithms: ["HS256"] })` secara otomatis memeriksa `exp` dan melempar `TokenExpiredError` apabila waktu saat ini melewati `exp`, sehingga middleware langsung menolak dengan `401 Unauthorized`.

---

## 3. Perbandingan Dampak Access Token 15 Menit vs 24 Jam

| Aspek | Access Token 15 Menit (`15m`) | Access Token 24 Jam (`24h`) |
| :--- | :--- | :--- |
| **Jendela penyalahgunaan saat token bocor** | Singkat (maksimal 15 menit sejak diterbitkan) | Sangat panjang (hingga 1 hari penuh) |
| **Dampak keterlambatan pencabutan role** | Perubahan atau pencabutan role cepat berlaku karena token segera kedaluwarsa | Pengguna yang sudah dicabut hak aksesnya masih bisa memakai token lama hingga 24 jam |
| **Pengalaman pengguna** | Memerlukan login ulang lebih sering jika belum memakai refresh token | Lebih jarang login, tetapi risiko keamanan jauh lebih tinggi |

---

## 4. Hasil Pengujian Aktual Kasus Wajib Latihan

Pengujian dijalankan terhadap `Pertemuan10/tugas_jwt_authorization/` menggunakan tiga akun uji (`admin`, `petugas`, `anggota`) pada port `3010`.

| No | Skenario Uji | Status Aktual | Ringkasan Hasil |
| :-: | :--- | :---: | :--- |
| 1 | Akses `/protected/me` tanpa header `Authorization` | `401 Unauthorized` | `"Token tidak ditemukan"` |
| 2 | Akses `/protected/me` dengan token diubah 1 karakter / rusak | `401 Unauthorized` | `"Token tidak valid atau kedaluwarsa"` |
| 3 | `anggota` mengakses `POST /buku` atau `GET /protected/pengguna` | `403 Forbidden` | `"Anda tidak memiliki izin untuk endpoint ini"` |
| 4 | `petugas` mengakses `GET /protected/petugas` dan `POST /buku` | `200 OK` / `201 Created` | Diizinkan sesuai role `petugas` |
| 5 | `petugas` mengakses `GET /protected/pengguna` (khusus `admin`) | `403 Forbidden` | Ditolak karena bukan `admin` |
| 6 | `admin` mengakses `GET /protected/pengguna` | `200 OK` | Mengembalikan daftar akun publik tanpa `passwordHash` |

> Keluaran lengkap pengujian tersimpan pada [README.md](../tugas_jwt_authorization/README.md).
