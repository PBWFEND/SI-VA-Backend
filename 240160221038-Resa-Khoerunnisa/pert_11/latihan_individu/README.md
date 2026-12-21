
# LAPORAN LATIHAN INDIVIDU
## PERTEMUAN 11 — KEAMANAN API

### Identitas Mahasiswa

| Keterangan | Identitas |
|---|---|
| Nama | Resa Khoerunnisa |
| NIM | 240160221038 |
| Program Studi | Sistem Informasi |
| Fakultas | Teknologi Informasi |
| Universitas | Universitas Sebelas April |

---

### 1. Deskripsi

Latihan ini membahas penerapan keamanan API pada project Baloh Kopi Adhikari menggunakan Node.js, Express, TypeScript, dan Prisma ORM. Latihan dilakukan untuk memahami pembatasan request, validasi input, serta pengujian CORS.

### 2. Hasil Pengerjaan

**1. Menambahkan Rate Limiting**

Menambahkan pembatasan request pada endpoint POST /menu sebanyak maksimal 3 request dalam waktu 1 menit. Apabila melebihi batas tersebut, server memberikan respons HTTP 429.

**2. Menambahkan Validasi Panjang Minimal**

Menambahkan validasi nama menu dengan panjang minimal 3 karakter. Jika nama yang dimasukkan kurang dari 3 karakter, server memberikan respons HTTP 400.

**3. Pengujian Origin yang Tidak Terdaftar**

Melakukan pengujian menggunakan origin http://localhost:9999 yang tidak termasuk dalam daftar origin yang diizinkan. Hasil pengujian menunjukkan bahwa server tidak mengirimkan header Access-Control-Allow-Origin untuk origin tersebut.

**4. Mengapa Helmet Tidak Dapat Mencegah SQL Injection?**

Helmet berfungsi untuk mengatur HTTP security headers agar komunikasi melalui browser lebih aman. Helmet tidak memeriksa query database sehingga tidak dapat mencegah SQL Injection. Pencegahannya dapat dilakukan menggunakan query terparameterisasi atau ORM seperti Prisma.

**5. Skenario yang Tidak Dapat Diselesaikan oleh Filter Input**

Salah satu contohnya adalah pengguna yang mencoba mengakses data milik pengguna lain. Walaupun input yang dikirim sudah sesuai format, pengguna tetap dapat mengakses data apabila sistem tidak memeriksa hak akses.

Mitigasinya adalah menerapkan autentikasi dan otorisasi di sisi server agar setiap pengguna hanya dapat mengakses data sesuai haknya.

### 3. Teknologi yang Digunakan

- Node.js
- Express
- TypeScript
- Prisma ORM
- SQLite
- CORS
- Express Rate Limit

### 4. Hasil Pengujian

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Validasi nama menu terlalu pendek | HTTP 400 |
| 2 | Origin tidak terdaftar | Header ACAO tidak dikirim |
| 3 | Rate limiting percobaan pertama | HTTP 201 |
| 4 | Rate limiting percobaan kedua | HTTP 201 |
| 5 | Rate limiting percobaan ketiga | HTTP 201 |
| 6 | Rate limiting percobaan keempat | HTTP 429 |

### 5. Cara Menjalankan Program

1. Jalankan server latihan menggunakan perintah:

   `node --experimental-strip-types latihan.ts`

2. Buka terminal baru.
3. Jalankan pengujian menggunakan perintah:

   `node --experimental-strip-types test-latihan.ts`

4. Server latihan berjalan pada alamat:

   `http://localhost:3011`

### 6. Kesimpulan

Berdasarkan latihan yang telah dilakukan, dapat dipahami bahwa keamanan API memerlukan beberapa perlindungan, seperti rate limiting, validasi input, dan pengaturan CORS. Selain itu, keamanan database dan pemeriksaan hak akses juga diperlukan untuk mengurangi risiko serangan terhadap API.
