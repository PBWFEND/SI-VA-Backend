# Latihan Individu — Pertemuan 11 (Keamanan API)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)

---

## 1. Batas Laju Lebih Ketat pada `POST /api/buku`

- Ditambahkan middleware `pembatasiTulisBuku` pada `src/middleware/security.middleware.ts` dengan batas `POST_BUKU_RATE_LIMIT_MAX` default `5` request per `15_000` ms dan dipasang khusus pada `POST /api/buku` di `src/routes/buku.routes.ts`.
- Request ke-6 pada window yang sama langsung ditolak dengan status `429 Too Many Requests` dan payload `{"success":false,"message":"Terlalu banyak permintaan tambah buku, coba lagi nanti"}`.

## 2. Validasi Panjang Minimal `judul`

- Pada `src/controller/buku.controller.ts` (`bacaBuku`), ditambahkan aturan `judul.length < 3` → mengembalikan `400 Bad Request` dengan pesan `"judul minimal 3 karakter"`.
- Kasus uji `{"judul":"AB","penulis":"Alya","stok":1}` ditolak dengan `400`.

## 3. Pengujian `Origin` Tidak Terdaftar pada CORS

- Ketika mengirim header `Origin: https://evil.test` (tidak ada di `CORS_ORIGIN`), server **tidak mengirim** header `Access-Control-Allow-Origin` pada response, sehingga browser memblokir pembacaan response tersebut oleh script di origin asing.
- Sebaliknya, request dengan `Origin: http://localhost:5173` (terdaftar pada `CORS_ORIGIN`) menerima header `Access-Control-Allow-Origin: http://localhost:5173`.

## 4. Mengapa `helmet` Tidak Dapat Mencegah SQL Injection

`helmet` bekerja pada lapisan **HTTP response headers** (misalnya `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`) yang memberi instruksi keamanan ke **browser**. SQL injection terjadi di **sisi server / database** ketika input request digabungkan langsung ke dalam string query SQL. Karena itu `helmet` tidak memeriksa atau memparameterisasi query database; SQL injection hanya dicegah dengan **query terparameterisasi / ORM** (seperti Prisma) dan validasi input.

## 5. Skenario yang Tidak Dapat Diselesaikan oleh Filter Input dan Mitigasinya

- **Skenario:** *Broken Access Control / IDOR* — misalnya seorang mahasiswa yang sudah login mencoba mengakses atau menghapus data milik pengguna lain atau endpoint admin (`DELETE /buku/1`) dengan ID integer yang valid dan lolos seluruh filter format input.
- **Mitigasi yang tepat:** Menegakkan **authentication (`401`)** dan **role/ownership authorization (`403`)** di sisi server melalui middleware/service, bukan sekadar memfilter format input.
