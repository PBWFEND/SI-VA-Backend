# Tugas Keamanan API - Pertemuan 11

**Nama:** Winda Nurhidayah
**Kelas:** SI-VA  
**Mata Kuliah:**  Pemrograman Backend  

## Deskripsi

Project ini merupakan implementasi keamanan backend dan API menggunakan Express.js, TypeScript, Prisma ORM, dan SQLite. Project ini dibuat untuk menerapkan beberapa langkah pengamanan API, seperti validasi input, penggunaan security headers, pengaturan CORS, pembatasan request, serta penanganan error.

## Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- Helmet
- CORS
- Express Rate Limit

## Struktur Folder

```text
tugas-keamanan-api/
├── prisma/
├── src/
│   ├── controller/
│   ├── middleware/
│   ├── routes/
│   └── service/
├── generated/
├── app.ts
├── client.ts
├── server.ts
├── prisma.config.ts
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Konfigurasi dan Instalasi

1. Install seluruh dependency:

   ```bash
   npm install
   ```

2. Salin file `.env.example` menjadi `.env`:

   ```bash
   Copy-Item .env.example .env
   ```

3. Sesuaikan konfigurasi pada file `.env`, terutama `JWT_SECRET` dengan secret acak yang aman.

4. Generate Prisma Client:

   ```bash
   npx prisma generate
   ```

5. Jalankan migrasi database:

   ```bash
   npx prisma migrate dev
   ```

6. Jalankan server:

   ```bash
   npm run dev
   ```

Server berjalan pada:

`http://localhost:3011`

## Fitur Keamanan API

1. **Validasi Input**  
   Memeriksa data yang dikirim pengguna, termasuk judul, penulis, tahun, stok, ID buku, dan parameter query.

2. **Penggunaan Prisma ORM**  
   Menggunakan Prisma ORM untuk mengakses database sehingga input pengguna tidak digabungkan langsung ke dalam perintah SQL.

3. **Security Headers dengan Helmet**  
   Menggunakan Helmet untuk menambahkan HTTP security headers pada setiap response.

4. **CORS Allowlist**  
   Membatasi origin yang diizinkan mengakses API berdasarkan konfigurasi `CORS_ORIGIN`.

5. **Rate Limiting**  
   Membatasi jumlah request untuk mengurangi risiko penyalahgunaan API, termasuk pembatasan khusus pada endpoint autentikasi.

6. **Pembatasan Ukuran Request**  
   Membatasi ukuran JSON request maksimal 100 KB.

7. **Penanganan Error**  
   Menggunakan pesan error yang aman agar detail internal aplikasi tidak ditampilkan kepada pengguna.

8. **Request ID**  
   Memberikan identitas unik pada setiap request melalui header `X-Request-Id`.

## Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa kondisi server |
| GET | `/buku` | Menampilkan seluruh buku |
| GET | `/buku/:id` | Menampilkan buku berdasarkan ID |
| POST | `/buku` | Menambahkan buku |
| PATCH | `/buku/:id` | Mengubah data buku |
| DELETE | `/buku/:id` | Menghapus buku |

## Hasil Pengujian

Pengujian dilakukan menggunakan terminal dengan `curl.exe` dan PowerShell.

| Pengujian | Hasil |
|---|---|
| Menampilkan daftar buku | Berhasil |
| Menambahkan buku valid | Berhasil |
| Validasi judul terlalu pendek | HTTP 400 |
| Validasi stok negatif | HTTP 400 |
| Validasi parameter `minStok` | HTTP 400 untuk input tidak valid |
| Validasi ID buku tidak valid | HTTP 400 |
| ID buku tidak ditemukan | HTTP 404 |
| Endpoint tidak ditemukan | HTTP 404 |
| Security headers Helmet | Berhasil |
| CORS origin diizinkan | Berhasil |
| CORS origin tidak diizinkan | Tidak memberikan header Allow-Origin |
| Rate limit autentikasi | HTTP 429 |
| Request melebihi 100 KB | HTTP 413 |
| Format JSON tidak valid | HTTP 400 |

## Keamanan Konfigurasi

File `.env` digunakan untuk menyimpan konfigurasi dan secret aplikasi. File tersebut tidak disertakan dalam repository. Sebagai gantinya, repository menyediakan `.env.example` sebagai contoh konfigurasi tanpa menggunakan secret asli.