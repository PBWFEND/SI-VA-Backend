# TUGAS PERTEMUAN 11
## Implementasi Keamanan API – Baloh Kopi Adhikari

### 1. Identitas

- **Nama:** Resa Khoerunnisa
- **NIM:** 240160221038

### 2. Deskripsi Project

Project ini merupakan pengembangan API untuk Sistem Informasi Manajemen Baloh Kopi Adhikari. Pada pertemuan 11, project dikembangkan dengan menambahkan beberapa lapisan keamanan API agar proses pertukaran data dapat berjalan dengan lebih aman dan terkontrol.

### 3. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- Helmet
- CORS
- Express Rate Limit
- Postman untuk pengujian API

### 4. Implementasi Keamanan API

Berikut merupakan tujuh lapisan keamanan yang diterapkan pada project:

**1. Input Validation**

Validasi input diterapkan pada fitur menu dan autentikasi. Pada menu, sistem memeriksa nama, kategori, harga, stok, dan status ketersediaan. Pada Register dan Login, sistem memeriksa format email, password minimal 8 karakter, serta nama pengguna saat pendaftaran.

Jika input tidak sesuai, API akan memberikan respons HTTP 400.

**2. Parameterized Query**

Pengaksesan database menggunakan Prisma ORM melalui fungsi seperti `findMany()`, `findUnique()`, `create()`, `update()`, dan `delete()`. Penggunaan Prisma membantu mengelola query database tanpa menyusun perintah SQL dengan menggabungkan input pengguna secara langsung.

**3. Helmet**

Helmet digunakan untuk menambahkan HTTP security headers pada respons API. Lapisan ini membantu meningkatkan perlindungan terhadap beberapa risiko keamanan pada aplikasi web.

**4. CORS Selektif**

CORS dikonfigurasi menggunakan daftar origin yang diizinkan, yaitu `http://localhost:3008`. Permintaan dari origin browser yang tidak terdaftar tidak diberikan izin akses lintas origin.

**5. Rate Limiting**

Rate limiting diterapkan untuk membatasi jumlah permintaan ke API. Pengaturan yang digunakan adalah maksimal 5 request dalam waktu 1 menit. Jika batas terlampaui, API memberikan respons HTTP 429.

**6. Batas Ukuran Request Body**

Ukuran JSON request body dibatasi maksimal 10 KB menggunakan konfigurasi `express.json({ limit: "10kb" })`. Jika ukuran request melebihi batas, API memberikan respons HTTP 413.

**7. Error Handler**

Error handler digunakan untuk menangani kesalahan yang terjadi pada API. Respons kepada pengguna dibuat secara umum agar tidak menampilkan informasi internal server, seperti detail kesalahan program.

### 5. Pengujian Keamanan API

Pengujian dilakukan menggunakan Postman untuk memastikan fitur keamanan berjalan sesuai konfigurasi.

| No. | Pengujian | Hasil yang Diharapkan |
|---|---|---|
| 1 | Input tidak valid | HTTP 400 |
| 2 | Penggunaan Prisma ORM | Query database dikelola melalui Prisma |
| 3 | Pemeriksaan Helmet | Security headers tersedia |
| 4 | Pengujian CORS | Origin yang tidak diizinkan ditolak |
| 5 | Request melebihi batas | HTTP 429 |
| 6 | Body lebih dari 10 KB | HTTP 413 |
| 7 | Terjadi kesalahan server | Pesan error umum tanpa detail internal |

### 6. Cara Menjalankan Project

1. Buka folder project melalui Visual Studio Code.
2. Pastikan Node.js sudah terpasang.
3. Jalankan perintah berikut untuk memasang dependency:

   ```bash
   npm install
   ```

4. Jalankan project menggunakan perintah:

   ```bash
   npm run dev
   ```

5. Buka alamat berikut untuk memeriksa API:

   `http://localhost:3008`

6. Gunakan Postman untuk melakukan pengujian endpoint API.

### 7. Kesimpulan

Pada pertemuan 11, project Baloh Kopi Adhikari telah dilengkapi dengan tujuh lapisan keamanan API, yaitu input validation, parameterized query, Helmet, CORS selektif, rate limiting, pembatasan ukuran request body, dan error handler. Penerapan keamanan ini bertujuan agar API dapat mengelola permintaan dengan lebih aman dan mengurangi risiko kesalahan maupun penyalahgunaan.