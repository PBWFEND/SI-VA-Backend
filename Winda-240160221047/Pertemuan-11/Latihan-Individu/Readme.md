# LATIHAN INDIVIDU – PERTEMUAN 11
## Backend Development

**Nama:** Winda Nurhidayah  
**Kelas:** SI-VA  
**Mata Kuliah:** Backend Development  
**Pertemuan:** 11

## 1. Deskripsi

Latihan individu ini bertujuan untuk menerapkan pengamanan pada REST API, meliputi pembatasan jumlah request (rate limiting), validasi input, pengujian konfigurasi CORS, serta memahami fungsi Helmet dan keamanan API.

## 2. Implementasi

### A. Rate Limiting pada Endpoint POST /buku

Menambahkan pembatasan request khusus pada endpoint `POST /buku` dengan ketentuan maksimal 5 request dalam waktu 15 menit.

Jika pengguna mengirimkan request melebihi batas tersebut, server akan memberikan status `429 Too Many Requests`.

### B. Validasi Panjang Judul

Menambahkan validasi pada input `judul` dengan ketentuan:
- Judul harus berupa teks.
- Panjang minimal 3 karakter.
- Panjang maksimal 100 karakter.

Jika judul tidak memenuhi ketentuan, server memberikan status `400 Bad Request`.

## 3. Hasil Pengujian

### A. Pengujian Rate Limiting

Pengujian dilakukan dengan mengirimkan 6 request POST secara berurutan ke endpoint `/buku`.

**Hasil pengujian:**

| Request | Status HTTP | Keterangan |
|---|---|---|
| 1 | 201 | Berhasil menambahkan buku |
| 2 | 201 | Berhasil menambahkan buku |
| 3 | 201 | Berhasil menambahkan buku |
| 4 | 201 | Berhasil menambahkan buku |
| 5 | 201 | Berhasil menambahkan buku |
| 6 | 429 | Ditolak karena melewati batas request |

Hasil tersebut menunjukkan bahwa rate limiting berhasil membatasi maksimal 5 request dalam waktu 15 menit. Request berikutnya ditolak oleh server.

### B. Pengujian Validasi Judul

Pengujian dilakukan dengan mengirimkan data buku menggunakan judul `"AB"` yang hanya terdiri dari 2 karakter.

**Hasil pengujian:**
- Status HTTP: `400 Bad Request`
- Pesan respons: `Judul harus berupa teks dengan panjang 3 sampai 100 karakter.`

Hasil tersebut menunjukkan bahwa sistem berhasil menolak judul yang tidak memenuhi batas minimal 3 karakter.

### C. Pengujian CORS

Pengujian dilakukan menggunakan Origin `http://contoh.com` yang tidak terdaftar dalam konfigurasi CORS.

**Hasil pengujian:**
- Status HTTP: `200 OK`
- Header `Access-Control-Allow-Origin`: Tidak ditemukan.
- Respons server: `{"status":"OK"}`

Hasil tersebut menunjukkan bahwa server tidak memberikan izin CORS kepada origin yang tidak terdaftar. Meskipun server memberikan respons `200 OK`, browser tetap membatasi akses respons tersebut dari JavaScript pada origin yang tidak diizinkan.

## 4. Jawaban Pertanyaan

### A. Mengapa Helmet Tidak Dapat Mencegah SQL Injection?

Helmet berfungsi menambahkan HTTP security headers untuk membantu melindungi aplikasi dari beberapa jenis serangan melalui browser. Namun, Helmet tidak memeriksa atau mengamankan perintah SQL yang dijalankan aplikasi.

SQL Injection terjadi ketika input pengguna dimasukkan ke dalam perintah SQL secara tidak aman. Pencegahannya dilakukan dengan menggunakan parameterized query atau ORM seperti Prisma serta menghindari penggabungan input pengguna secara langsung ke dalam perintah SQL.

### B. Contoh Serangan yang Tidak Dapat Dicegah Hanya dengan Input Filter

Salah satu contohnya adalah IDOR (Insecure Direct Object Reference). Serangan ini terjadi ketika pengguna mengubah ID pada URL untuk mencoba mengakses data milik pengguna lain.

Misalnya, seorang mahasiswa membuka data pribadinya melalui alamat `/mahasiswa/10`, kemudian mengganti angka 10 menjadi 11 untuk mencoba melihat data mahasiswa lain.

Serangan ini tidak dapat dicegah hanya dengan input filter karena angka yang dimasukkan merupakan input yang valid secara format. Masalahnya terletak pada hak akses pengguna terhadap data tersebut.

Cara mengatasinya adalah dengan menerapkan autentikasi dan otorisasi. Sistem harus memastikan bahwa pengguna hanya dapat mengakses data yang menjadi haknya serta menerapkan pembatasan hak akses berdasarkan peran pengguna.

## 5. Kesimpulan

Berdasarkan latihan yang telah dilakukan, penerapan rate limiting dapat membatasi jumlah request yang masuk ke API. Validasi input membantu memastikan data yang diterima sesuai ketentuan, sedangkan pengujian CORS menunjukkan bahwa origin yang tidak terdaftar tidak memperoleh izin akses melalui mekanisme CORS.

Selain itu, keamanan API tidak cukup hanya mengandalkan satu jenis perlindungan. Diperlukan penerapan beberapa mekanisme keamanan seperti Helmet, validasi input, autentikasi, otorisasi, dan penggunaan query yang aman agar API lebih terlindungi.