# AKTIVITAS KELOMPOK – PERTEMUAN 10

**Anggota Kelompok 3:**
1. Nur Octaviani T.W
2. Muhammad Khotim
3. Winda Nurhidayah

### Rancangan Endpoint Terlindungi Sistem Informasi Perpustakaan

Aktivitas kelompok ini membahas perancangan endpoint yang dilindungi menggunakan JWT pada Sistem Informasi Perpustakaan. Setiap endpoint memiliki klaim JWT dan pembatasan role sesuai dengan hak akses pengguna.

### 9.1 Rancangan Endpoint

| No. | Endpoint | Klaim JWT yang Dibutuhkan | Role yang Diizinkan |
|---|---|---|---|
| 1 | `GET /buku` | `sub`, `role` | Admin, mahasiswa |
| 2 | `GET /buku/:id` | `sub`, `role` | Admin, mahasiswa |
| 3 | `POST /buku` | `sub`, `role` | Admin |
| 4 | `PATCH /buku/:id` | `sub`, `role` | Admin |
| 5 | `DELETE /buku/:id` | `sub`, `role` | Admin |
| 6 | `GET /anggota` | `sub`, `role` | Admin |

Keterangan:
- `sub` merupakan ID pengguna yang melakukan akses.
- `role` merupakan peran pengguna dalam sistem.
- Admin memiliki hak untuk mengelola data buku dan melihat data anggota.
- Mahasiswa hanya dapat melihat daftar dan detail buku.

### 9.2 Rancangan Status Respons

| Kasus | Kondisi | Status |
|---|---|---|
| Pengguna belum login | Tidak mengirimkan token | 401 |
| Token tidak valid | Token salah atau rusak | 401 |
| Token kedaluwarsa | Masa berlaku token habis | 401 |
| Mahasiswa mengakses endpoint admin | Token valid, tetapi role tidak sesuai | 403 |
| Admin mengakses endpoint admin | Token valid dan role sesuai | 200 atau sesuai hasil operasi |
| Mahasiswa melihat daftar buku | Token valid dan role diizinkan | 200 |

### 9.3 Penerapan Middleware

Setiap endpoint yang membutuhkan autentikasi harus menggunakan middleware `autentikasiWajib` untuk memeriksa token JWT.

Untuk endpoint yang hanya dapat diakses oleh admin, digunakan middleware `periksaRole("admin")`.

Contoh penerapan:

```ts
// Melihat daftar buku
router.get(
  "/",
  autentikasiWajib,
  periksaRole("admin", "mahasiswa"),
  getBuku
);

// Menambahkan buku
router.post(
  "/",
  autentikasiWajib,
  periksaRole("admin"),
  tambahBuku
);

// Mengubah data buku
router.patch(
  "/:id",
  autentikasiWajib,
  periksaRole("admin"),
  updateBuku
);

// Menghapus buku
router.delete(
  "/:id",
  autentikasiWajib,
  periksaRole("admin"),
  hapusBuku
);
```

### 9.4 Pemeriksaan Keamanan

Beberapa hal yang harus diperhatikan dalam penerapan endpoint terlindungi:

1. **Endpoint tanpa middleware:** Endpoint yang membutuhkan login tidak boleh dibiarkan terbuka tanpa middleware autentikasi.
2. **Kebocoran data sensitif:** Payload JWT hanya memuat informasi yang diperlukan, seperti ID pengguna (`sub`) dan role. Password dan informasi sensitif lainnya tidak boleh dimasukkan ke dalam payload.
3. **Perbedaan status 401 dan 403:**
   - `401 Unauthorized` diberikan ketika pengguna belum login, token tidak valid, atau token sudah kedaluwarsa.
   - `403 Forbidden` diberikan ketika pengguna sudah login dan memiliki token valid, tetapi tidak mempunyai hak akses terhadap endpoint tersebut.

### 9.5 Hasil Review Rancangan

Berdasarkan rancangan endpoint, seluruh endpoint yang membutuhkan autentikasi harus menggunakan middleware JWT. Pembatasan role diterapkan sesuai dengan tugas pengguna dalam sistem perpustakaan.

Pemeriksaan keamanan juga memastikan bahwa data sensitif tidak dimasukkan ke dalam payload token dan respons kesalahan dapat membedakan pengguna yang belum login dengan pengguna yang tidak memiliki hak akses.