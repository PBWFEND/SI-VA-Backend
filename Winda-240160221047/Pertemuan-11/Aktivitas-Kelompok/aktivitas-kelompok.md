# AKTIVITAS KELOMPOK – PERTEMUAN 11
## Security Checklist Sistem Informasi Perpustakaan
**Domain Kelompok:** Sistem Informasi Perpustakaan
**Anggota Kelompok 3:**
1. Nur Octaviani T.W
2. Muhammad Khotim
3. Winda Nurhidayah  

## 1. Deskripsi

Security checklist ini disusun untuk mengidentifikasi dan menguji keamanan API pada Sistem Informasi Perpustakaan. Pemeriksaan dilakukan berdasarkan autentikasi, otorisasi, validasi input, pembatasan request, dan perlindungan API.

## 2. Pembagian Hak Akses

| Endpoint | Admin | Mahasiswa |
|---|---|---|
| GET /buku | Diizinkan | Diizinkan |
| GET /buku/:id | Diizinkan | Diizinkan |
| POST /buku | Diizinkan | Ditolak |
| PATCH /buku/:id | Diizinkan | Ditolak |
| DELETE /buku/:id | Diizinkan | Ditolak |
| GET /anggota | Diizinkan | Ditolak |

## 3. Security Checklist

### A. Autentikasi Pengguna

- **Risiko yang dicegah:** Pengguna yang belum login dapat mengakses endpoint yang seharusnya dilindungi.
- **Konfigurasi:** Menggunakan autentikasi JWT melalui middleware `autentikasiWajib`. Token harus diperiksa sebelum pengguna mengakses endpoint yang dilindungi.
- **Perintah pengujian:**

```bash
curl -i http://localhost:3011/anggota
```

- **Hasil yang diharapkan:** `401 Unauthorized`, karena request tidak menyertakan token JWT.

### B. Otorisasi Berdasarkan Role

- **Risiko yang dicegah:** Mahasiswa dapat melakukan tindakan yang hanya boleh dilakukan oleh admin.
- **Konfigurasi:** Menggunakan middleware `periksaRole("admin")` pada endpoint yang hanya boleh diakses admin.
- **Perintah pengujian:**

```bash
curl -i -H "Authorization: Bearer TOKEN_MAHASISWA" http://localhost:3011/anggota
```

- **Hasil yang diharapkan:** `403 Forbidden`, karena mahasiswa sudah terautentikasi tetapi tidak memiliki hak akses sebagai admin.

### C. Validasi Input

- **Risiko yang dicegah:** Data tidak valid atau data yang tidak sesuai ketentuan masuk ke dalam database.
- **Konfigurasi:** Memeriksa tipe data, panjang judul, tahun terbit, dan stok buku sebelum data diproses.
- **Perintah pengujian:**

```bash
curl -i -X POST http://localhost:3011/buku -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN_ADMIN" -d "{\"judul\":\"AB\",\"penulis\":\"Winda\",\"tahun\":2024,\"stok\":10}"
```

- **Hasil yang diharapkan:** `400 Bad Request`, karena judul hanya memiliki 2 karakter.

### D. Rate Limiting

- **Risiko yang dicegah:** Request berlebihan yang dapat mengganggu kinerja API atau menjadi bagian dari serangan brute force.
- **Konfigurasi:** Menggunakan `express-rate-limit` untuk membatasi jumlah request dalam periode tertentu.
- **Perintah pengujian:** Contoh berikut mengirimkan request berulang ke endpoint login.

```bash
for i in {1..11}; do
  curl -i -X POST http://localhost:3011/auth/login -H "Content-Type: application/json" -d "{\"email\":\"contoh@gmail.com\",\"password\":\"salah\"}"
done
```

- **Hasil yang diharapkan:** Setelah batas percobaan tercapai, server memberikan status `429 Too Many Requests`.

### E. Perlindungan CORS

- **Risiko yang dicegah:** Website dari origin yang tidak diizinkan memperoleh izin untuk membaca respons API melalui browser.
- **Konfigurasi:** Menggunakan middleware CORS dengan daftar origin yang diizinkan.
- **Perintah pengujian:**

```bash
curl -i -H "Origin: http://contoh.com" http://localhost:3011/health
```

- **Hasil yang diharapkan:** Respons tidak memiliki header `Access-Control-Allow-Origin` untuk origin yang tidak terdaftar. Browser akan membatasi akses respons tersebut melalui mekanisme CORS.

### F. HTTP Security Headers

- **Risiko yang dicegah:** Beberapa risiko serangan melalui browser, seperti clickjacking dan MIME-type sniffing.
- **Konfigurasi:** Menggunakan Helmet untuk menambahkan HTTP security headers.
- **Perintah pengujian:**

```bash
curl -i http://localhost:3011/health
```

- **Hasil yang diharapkan:** Respons memiliki header keamanan seperti `X-Content-Type-Options`, `X-Frame-Options`, dan `Content-Security-Policy`.

### G. Perlindungan SQL Injection

- **Risiko yang dicegah:** Input pengguna dimanfaatkan untuk mengubah atau menyisipkan perintah SQL secara tidak sah.
- **Konfigurasi:** Menggunakan Prisma ORM dan menghindari penggabungan input pengguna secara langsung ke dalam perintah SQL.
- **Perintah pengujian:**

```bash
curl -i "http://localhost:3011/buku/abc"
```

- **Hasil yang diharapkan:** `400 Bad Request`, karena ID buku harus berupa angka positif. Penggunaan Prisma ORM juga membantu mencegah SQL Injection melalui query yang diparameterisasi.

## 4. Kesimpulan

Berdasarkan security checklist, keamanan Sistem Informasi Perpustakaan perlu diterapkan melalui beberapa lapisan perlindungan. Autentikasi memastikan identitas pengguna, otorisasi membatasi hak akses berdasarkan role, sedangkan validasi input dan rate limiting membantu melindungi API dari request yang tidak sesuai aturan.

Penggunaan CORS, Helmet, dan Prisma ORM juga mendukung perlindungan aplikasi dari berbagai risiko keamanan. Setiap aturan perlu diuji menggunakan request agar hasil penerapannya dapat dibuktikan.

## 5. Pengujian Antarkelompok

Checklist ini dapat ditukarkan dengan kelompok lain untuk menguji apakah setiap aturan keamanan benar-benar berjalan sesuai ketentuan. Hasil pengujian dicatat berdasarkan status HTTP dan respons yang diberikan server.