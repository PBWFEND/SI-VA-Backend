# Aktivitas Kelompok — Pertemuan 9
## Perancangan Authentication: Register dan Login pada Sistem Informasi Perpustakaan

**Kelompok 3:**
1. Nur Octaviani
2. Muhammad Khotim
3. Winda

---

## 1. Tujuan Rancangan

Merancang alur *authentication* (`POST /auth/register` dan `POST /auth/login`) untuk **Sistem Informasi Perpustakaan** menggunakan model `Pengguna` pada database SQLite dengan Prisma ORM, sebelum penerapan JWT dan *authorization* pada pertemuan berikutnya.

---

## 2. Pemisahan Konsep pada Sistem Informasi Perpustakaan

| Konsep | Penerapan pada Sistem Informasi Perpustakaan |
| :--- | :--- |
| **Identity** | Atribut `id`, `nim`, dan `email` pada entitas `Pengguna` yang membedakan setiap akun. |
| **Authentication** | Verifikasi kredensial `email` dan `password` pada `POST /auth/login` menggunakan hash `scrypt` dan `timingSafeEqual`. |
| **Authorization** | Pembatasan hak akses endpoint `/buku` dan `/anggota` berdasarkan `role` (`anggota`, `petugas`, `admin`) yang diterapkan pada Pertemuan 10. |

---

## 3. Rancangan Endpoint `POST /auth/register`

### 3.1 Tabel Input, Validasi, dan Operasi Database

| Aspek | Rancangan |
| :--- | :--- |
| **Method & Path** | `POST /auth/register` |
| **Request Body** | `{ nim, nama, email, password }` |
| **Validasi Input** | - Body wajib objek JSON (bukan null/array).<br>- Field `role` tidak boleh dikirim oleh client publik (ditolak `400`).<br>- `nim`: string, hanya digit angka, panjang 8–15 karakter.<br>- `nama`: string, minimal 2 karakter setelah `trim()`.<br>- `email`: string, format email valid, dinormalisasi ke huruf kecil.<br>- `password`: string, panjang 8–128 karakter. |
| **Proses Keamanan** | Buat salt acak 16 byte (`randomBytes(16)`), hitung derived key 64 byte dengan `scrypt`, simpan dalam format `scrypt$<saltHex>$<hashHex>`. Tetapkan `role` default `"anggota"` di server. |
| **Operasi Database** | `prisma.pengguna.create(...)` dengan unique constraint pada `email` dan `nim`. |
| **Response Sukses (`201`)** | Mengembalikan profil publik `{ id, nim, nama, email, role }` tanpa `password` atau `passwordHash`. |
| **Response Gagal** | - `400 Bad Request`: validasi tipe/format/panjang gagal atau field terlarang seperti `role` dikirim.<br>- `409 Conflict`: `email` atau `nim` sudah terdaftar (termasuk tangkapan Prisma `P2002`).<br>- `500 Internal Server Error`: kesalahan tak terduga server. |

---

## 4. Rancangan Endpoint `POST /auth/login`

### 4.1 Tabel Input, Validasi, dan Operasi Database

| Aspek | Rancangan |
| :--- | :--- |
| **Method & Path** | `POST /auth/login` |
| **Request Body** | `{ email, password }` |
| **Validasi Input** | - Body wajib objek JSON.<br>- `email`: string berformat email valid.<br>- `password`: string tidak kosong. |
| **Operasi Database** | `prisma.pengguna.findUnique({ where: { email } })` |
| **Proses Verifikasi** | Ekstrak `salt` dan `derivedKey` dari `passwordHash`, hitung ulang `scrypt` dari password input, bandingkan dengan `timingSafeEqual` (pastikan panjang buffer sama sebelum pembandingan). |
| **Response Sukses (`200`)** | Mengembalikan pesan login berhasil dan profil publik `{ id, nim, nama, email, role }`. |
| **Response Gagal** | - `400 Bad Request`: format email atau tipe input tidak valid.<br>- `401 Unauthorized`: email tidak ditemukan **atau** password salah (pesan dibuat sama: `"Email atau password salah"`). |

---

## 5. Tinjauan Potensi Risiko dan Mitigasi

| Risiko yang Ditinjau | Dampak jika Terjadi | Mitigasi pada Rancangan |
| :--- | :--- | :--- |
| **Kebocoran password atau `passwordHash`** | Penyerang dapat menyalahgunakan kredensial atau melakukan serangan *cracking* offline. | Gunakan `select` eksplisit di Prisma/DTO publik; jangan pernah menyertakan `passwordHash` pada response maupun log. |
| **Pendaftaran ganda bersamaan (*race condition*)** | Dua akun memiliki `email` atau `nim` sama jika hanya mengandalkan `findUnique` di controller/service. | Terapkan `@unique` di `schema.prisma` untuk `email` dan `nim` serta tangani error Prisma `P2002` menjadi `409 Conflict`. |
| **Account enumeration via pesan login** | Penyerang mengetahui email mana yang terdaftar dari perbedaan pesan `"Email tidak ditemukan"` vs `"Password salah"`. | Gunakan satu pesan umum `"Email atau password salah"` dengan status `401 Unauthorized` untuk kedua kasus. |
| **Privilege escalation saat register** | Pengguna publik mengirim `"role": "admin"` dan langsung mendapat hak akses administratif. | Tolak field `role` pada payload registrasi publik (`400`) dan tetapkan `"anggota"` secara eksplisit di service. |
| **Pencampuran authentication dan authorization** | Sistem menganggap semua pengguna yang berhasil login boleh mengubah atau menghapus data buku/anggota. | Fokus Pertemuan 9 hanya verifikasi kredensial; pembatasan hak akses endpoint diterapkan terpisah via middleware pada Pertemuan 10. |
