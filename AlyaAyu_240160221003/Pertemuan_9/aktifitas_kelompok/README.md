# Aktivitas Kelompok — Pertemuan 9
## Perancangan Alur Register dan Login (Authentication)

**Kelompok:** 2

### Anggota Kelompok

1. Muhammad Zaky
2. Alya Ayu Meysha
3. Sandika Yusuf Permana
4. Imam Abdillah Aulia

---

## 1. Domain Kelompok

Domain yang digunakan adalah **Sistem Informasi Perpustakaan** (resource `buku`, `anggota`, dan akun `pengguna`). Pada Pertemuan 9, kelompok merancang alur **authentication** (`POST /auth/register` dan `POST /auth/login`) untuk memverifikasi identitas akun sebelum mekanisme JWT dan role-based authorization diterapkan pada Pertemuan 10.

---

## 2. Rancangan Endpoint `POST /auth/register`

| Aspek | Rancangan |
|---|---|
| **Input (Request Body)** | JSON object: `nama` (string, wajib), `email` (string, wajib), `password` (string, wajib) |
| **Validasi** | - Pastikan body berupa object JSON.<br>- `nama` tidak kosong setelah `trim()`.<br>- `email` valid (`trim().toLowerCase()`, format valid tanpa spasi, `@` tunggal, titik setelah `@`).<br>- `password` bertipe string minimal 8 karakter.<br>- Unique constraint `email` pada database (`@unique`) untuk mencegah race condition. |
| **Operasi Database** | 1. Buat salt acak 16 byte (`randomBytes(16)`).<br>2. Hitung derived key 64 byte dengan `scrypt`.<br>3. Simpan format `scrypt$<salt-hex>$<derived-key-hex>` pada kolom `passwordHash`.<br>4. Insert ke tabel `pengguna` melalui `prisma.pengguna.create` dengan `select` hanya field publik (`id`, `nama`, `email`, `role`, `createdAt`). |
| **Response Sukses** | `201 Created` — `{ "success": true, "message": "Akun berhasil dibuat", "data": { "id": 1, "nama": "...", "email": "...", "createdAt": "..." } }` |
| **Response Gagal** | - `400 Bad Request`: input tidak valid (daftar `errors`).<br>- `409 Conflict`: email sudah terdaftar (`P2002`).<br>- `500 Internal Server Error`: kegagalan server tak terduga. |

---

## 3. Rancangan Endpoint `POST /auth/login`

| Aspek | Rancangan |
|---|---|
| **Input (Request Body)** | JSON object: `email` (string, wajib), `password` (string, wajib) |
| **Validasi** | - Body berupa object JSON.<br>- `email` format valid (dinormalisasi lowercase).<br>- `password` bertipe string minimal 8 karakter. |
| **Operasi Database** | 1. Cari akun berdasarkan `email` melalui `prisma.pengguna.findUnique`.<br>2. Jika akun ditemukan, ekstrak `salt` dan `derivedKey` dari `passwordHash`, hitung ulang derived key memakai `scrypt`, lalu bandingkan panjang dan isi dengan `timingSafeEqual`.<br>3. Kembalikan profil publik saja (tanpa `passwordHash`). |
| **Response Sukses** | `200 OK` — `{ "success": true, "message": "Login berhasil", "data": { "id": 1, "nama": "...", "email": "...", "createdAt": "..." } }` |
| **Response Gagal** | - `400 Bad Request`: format input salah.<br>- `401 Unauthorized`: `{ "success": false, "message": "Email atau password tidak sesuai" }` (pesan seragam untuk email tidak ditemukan maupun password salah).<br>- `500 Internal Server Error`: kesalahan server. |

---

## 4. Tinjauan Risiko dan Keputusan Desain

1. **Potensi Kebocoran Password dan Hash:**
   - Password plaintext maupun `passwordHash` tidak boleh disimpan di log maupun dikirim dalam response JSON.
   - Menggunakan Prisma `select` saat `create` dan proyeksi eksplisit saat `login` agar `passwordHash` tidak ikut terkirim ke client.
2. **Email Duplikat (Race Condition):**
   - Pengecekan di controller saja tidak cukup bila dua request register datang bersamaan.
   - Database tetap wajib memasang `@unique` pada `email` dan controller menangkap error Prisma `P2002` untuk mengembalikan `409 Conflict`.
3. **Pesan Kegagalan Login:**
   - Email tidak terdaftar dan password salah harus mengembalikan status `401 Unauthorized` dan pesan umum yang sama (`"Email atau password tidak sesuai"`) agar tidak membocorkan informasi akun terdaftar (account enumeration).
4. **Pemisahan Authentication dan Authorization:**
   - Pertemuan 9 hanya memverifikasi identitas (`register` & `login`) dan menyimpan kredensial secara aman dengan `scrypt`.
   - Penerbitan token (JWT), middleware authentication, dan pembatasan hak akses berdasarkan role (`401` vs `403`) dipisahkan ke Pertemuan 10 agar tanggung jawab tiap lapisan tetap jelas.
