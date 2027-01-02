# TUGAS JWT DAN AUTHORIZATION

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Pemrograman Backend
**Pertemuan:** 10

## 1. Deskripsi Project

Project ini merupakan pengembangan REST API Perpustakaan menggunakan Express.js, TypeScript, dan Prisma ORM dengan database SQLite.

Pada pertemuan ini, project dikembangkan dengan menambahkan sistem autentikasi menggunakan JSON Web Token (JWT) dan pembatasan hak akses berdasarkan role pengguna.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- JSON Web Token (JWT)
- bcryptjs
- Postman dan PowerShell untuk pengujian API

## 3. Fitur yang Dikembangkan

1. Registrasi pengguna dengan password yang di-hash menggunakan bcryptjs.
2. Login pengguna menggunakan email dan password.
3. Pembuatan access token menggunakan JWT.
4. Middleware autentikasi untuk memeriksa token.
5. Pembatasan akses berdasarkan role pengguna.
6. Masa berlaku access token selama 15 menit.
7. Validasi data pengguna dan penanganan kesalahan.

## 4. Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login dan mendapatkan access token |
| GET | `/profil` | Mengakses profil dengan token |
| GET | `/admin` | Mengakses halaman khusus admin |

## 5. Pengujian API

Pengujian dilakukan menggunakan PowerShell dengan hasil sebagai berikut:

| Pengujian | Hasil |
|---|---|
| Registrasi pengguna | Berhasil (201) |
| Login pengguna | Berhasil (200) |
| Akses profil tanpa token | Ditolak (401) |
| Akses profil dengan token valid | Berhasil (200) |
| Akses admin menggunakan role mahasiswa | Ditolak (403) |
| Akses profil menggunakan token tidak valid | Ditolak (401) |

## 6. Konfigurasi Keamanan

- Password pengguna disimpan dalam bentuk hash menggunakan bcryptjs.
- JWT menggunakan algoritma HS256.
- Secret key disimpan pada file `.env`.
- Access token memiliki masa berlaku 15 menit.
- Endpoint yang dilindungi memerlukan token melalui header Authorization dengan format Bearer Token.
- Informasi password tidak disertakan dalam respons API.

## 7. Cara Menjalankan Project

1. Install dependency:

   ```bash
   npm install
   ```

2. Buat file `.env` berdasarkan `.env.example` dan isi konfigurasi database serta JWT secret.

3. Jalankan migrasi database:

   ```bash
   npx prisma migrate dev
   ```

4. Generate Prisma Client:

   ```bash
   npx prisma generate
   ```

5. Jalankan server:

   ```bash
   npm run dev
   ```

Server berjalan pada:

`http://localhost:3010`

## 8. Kesimpulan

Berdasarkan hasil pengujian, fitur autentikasi menggunakan JWT dan pembatasan hak akses berdasarkan role berhasil diterapkan. Pengguna harus melakukan login untuk memperoleh access token sebelum mengakses endpoint yang dilindungi. Selain itu, sistem dapat menolak token tidak valid dan membatasi akses pengguna sesuai role yang dimiliki.