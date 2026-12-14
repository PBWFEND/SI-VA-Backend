# Pertemuan 11 — KEAMANAN BACKEND DAN API

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

### 1. Rate Limiting pada POST /api/buku

Rate limiting digunakan untuk membatasi jumlah permintaan dari satu alamat IP agar server tidak menerima terlalu banyak request dalam waktu singkat.

Pada latihan ini digunakan konfigurasi:
- Maksimal request: 3 kali.
- Waktu pembatasan: 10 detik.
- Jika melebihi batas, server memberikan status HTTP 429 (Too Many Requests).

### 2. Validasi Panjang Judul Buku

Validasi dilakukan untuk memastikan judul buku memiliki panjang minimal 3 karakter dan maksimal 100 karakter.

Jika judul kurang dari 3 karakter atau lebih dari 100 karakter, permintaan akan ditolak dengan status HTTP 400 (Bad Request).

### 3. Pengujian CORS

CORS digunakan untuk mengatur origin yang diizinkan mengakses resource dari server.

Origin yang diizinkan pada latihan ini:
- `http://localhost:5173`
- `http://localhost:3000`

Jika origin tidak terdaftar, server tidak mengirimkan header `Access-Control-Allow-Origin`.

### 4. Fungsi Helmet dan Pencegahan SQL Injection

Helmet berfungsi menambahkan HTTP security headers untuk meningkatkan keamanan aplikasi.

Namun, Helmet tidak dapat mencegah SQL Injection karena Helmet tidak mengatur proses query database.

Pencegahan SQL Injection dapat dilakukan dengan menggunakan parameterized query atau Prisma ORM agar input pengguna diperlakukan sebagai data, bukan perintah SQL.

### 5. Contoh Celah Keamanan yang Tidak Cukup Dicegah dengan Input Validation

Salah satu contohnya adalah BOLA (Broken Object Level Authorization), yaitu kondisi ketika pengguna dapat mengakses data milik pengguna lain tanpa izin.

Pencegahannya dilakukan dengan memeriksa hak akses dan kepemilikan data pada backend sebelum data ditampilkan atau diubah.

### 6. Hasil Pengujian

Pengujian dilakukan menggunakan perintah:

```bash
npx tsx test-latihan-11.ts
```

Hasil pengujian:

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Judul kurang dari 3 karakter ditolak | PASS |
| 2 | Judul valid diterima | PASS |
| 3 | Tiga request pertama diizinkan | PASS |
| 4 | Request keempat dibatasi | PASS |
| 5 | Origin terdaftar menerima header CORS | PASS |
| 6 | Origin asing tidak menerima header CORS | PASS |
| 7 | Header keamanan tersedia | PASS |
| 8 | Payload SQL Injection diperlakukan sebagai teks pencarian | PASS |

**Ringkasan hasil:**
- Total pengujian: 8
- Berhasil: 8
- Gagal: 0
- Persentase keberhasilan: 100%

Catatan: Pengujian dilakukan pada simulasi middleware menggunakan TypeScript, bukan pengujian langsung pada server Express.

### Kesimpulan

Latihan ini menunjukkan penerapan dasar keamanan backend dan API melalui rate limiting, validasi input, pemeriksaan CORS, security headers, serta penggunaan query terparameterisasi untuk membantu mencegah SQL Injection.