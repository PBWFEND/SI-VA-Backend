# AKTIVITAS KELOMPOK — PERTEMUAN 11
## Keamanan API Sistem Informasi Perpustakaan

## Anggota Kelompok 6

1. Dadika Yudiana — 240160221006
2. Faatin Ashri Widiatin — 240160221011
3. Marsya Nurdrianti — 240160221022

## LATAR BELAKANG DAN TUJUAN KEAMANAN

Sistem Informasi Perpustakaan merupakan aplikasi yang mengelola data buku, anggota, petugas, dan transaksi peminjaman. Data tersebut harus dilindungi agar tidak dapat diakses atau dimanipulasi oleh pihak yang tidak memiliki izin.

Tanpa penerapan keamanan API yang baik, sistem dapat mengalami beberapa risiko, antara lain:

1. **Input Manipulation:** Pengguna mengirimkan data buku atau peminjaman dengan format tidak sesuai, seperti stok negatif atau judul kosong.
2. **SQL Injection:** Penyerang memasukkan karakter atau pola manipulatif melalui fitur pencarian buku untuk mencoba mengubah perilaku query database.
3. **Unauthorized Access:** Pengguna yang belum login mencoba mengakses endpoint yang membutuhkan autentikasi.
4. **Privilege Escalation:** Anggota perpustakaan mencoba menggunakan hak akses staf atau admin untuk mengubah dan menghapus data.
5. **Identity Spoofing:** Anggota mengubah identitas pengguna pada request peminjaman agar transaksi tercatat atas nama orang lain.
6. **Denial of Service (DoS):** Request berulang atau payload berukuran terlalu besar membebani server.
7. **CORS Misconfiguration:** Origin website yang tidak dikenal memperoleh izin akses lintas origin.
8. **Information Disclosure:** Pesan error menampilkan stack trace, informasi database, atau detail internal aplikasi.
9. **Request Tracking Failure:** Request sulit dilacak ketika terjadi kesalahan karena tidak memiliki identitas request.

Tujuan aktivitas ini adalah menyusun security checklist yang menjelaskan risiko, konfigurasi keamanan, dan perintah `curl` untuk menguji apakah API menolak request yang tidak sesuai aturan.

---

## CHECKLIST DAN STANDAR IMPLEMENTASI KEAMANAN API

Kelompok 6 menyusun 9 lapisan perlindungan keamanan untuk Sistem Informasi Perpustakaan.

| No. | Komponen Keamanan | Standar Implementasi | Risiko yang Dicegah |
|---|---|---|---|
| 1 | Security Headers (Helmet) | Menggunakan `helmet()` untuk menambahkan header keamanan seperti `X-Content-Type-Options: nosniff` dan `X-Frame-Options: SAMEORIGIN`. | MIME sniffing dan clickjacking. |
| 2 | CORS Origin Whitelist | Mengizinkan origin yang terdaftar, misalnya `http://localhost:3000` dan `http://localhost:5173`. | Akses lintas origin dari website yang tidak dipercaya. |
| 3 | Payload Size Limitation | Menggunakan `express.json({ limit: "100kb" })`. | Payload terlalu besar yang membebani memori server. |
| 4 | Rate Limiting | Membatasi jumlah request umum dan request POST dalam periode tertentu. | Request flooding dan penyalahgunaan endpoint. |
| 5 | Anti-Spoofing Identity Enforcement | Identitas peminjam diambil dari JWT terverifikasi (`req.user.id`), bukan dari `userId` yang dikirim pengguna. | Manipulasi identitas peminjam. |
| 6 | Input Validation | Memvalidasi judul, penulis, stok, ID buku, dan data peminjaman sebelum diproses. | Input tidak valid dan manipulasi data. |
| 7 | Parameterized Queries | Menggunakan Prisma ORM dengan operasi query terstruktur dan tidak menyusun SQL dari input pengguna. | SQL Injection. |
| 8 | Role-Based Authorization (RBAC) | Membatasi pengelolaan buku dan transaksi berdasarkan peran `mahasiswa`, `staf`, dan `admin`. | Akses ilegal dan eskalasi hak akses. |
| 9 | Safe Error Handling dan X-Request-Id | Menggunakan UUID sebagai identitas request dan error handler yang tidak mengirim detail internal ke client. | Information disclosure dan kesulitan pelacakan error. |

### Penjelasan Role-Based Access Control

| Fitur | Mahasiswa | Staf | Admin |
|---|---|---|---|
| Melihat daftar buku | Diizinkan | Diizinkan | Diizinkan |
| Melihat detail buku | Diizinkan | Diizinkan | Diizinkan |
| Menambahkan buku | Ditolak | Diizinkan | Diizinkan |
| Mengubah data buku | Ditolak | Diizinkan | Diizinkan |
| Menghapus buku | Ditolak | Ditolak | Diizinkan |
| Mengajukan peminjaman | Diizinkan | Ditolak | Diizinkan |
| Melihat transaksi peminjaman | Sesuai kepemilikan | Diizinkan | Diizinkan |
| Mengelola pengguna | Ditolak | Ditolak | Diizinkan |

**Catatan:** Tabel role merupakan rancangan hak akses sistem. Implementasi harus memeriksa role dan kepemilikan data pada backend, bukan hanya menyembunyikan tombol pada frontend.

---

## ARSITEKTUR KEAMANAN ENDPOINT PERPUSTAKAAN

Alur keamanan request pada Sistem Informasi Perpustakaan dirancang sebagai berikut:

```text
[ Client Request ]
       |
       v
[ Layer 1: X-Request-Id ]
       |
       v
[ Layer 2: Helmet Security Headers ]
       |
       v
[ Layer 3: CORS Whitelist ]
       |
       v
[ Layer 4: Global Rate Limiter ]
       |
       v
[ Layer 5: JSON Body Size Limit ]
       |
       v
[ Endpoint Router ]
       |
       +---- /api/buku
       |        |
       |        v
       |   [ Input Validation ]
       |        |
       |        v
       |   [ Role Authorization ]
       |        |
       |        v
       |   [ Prisma ORM ]
       |
       +---- /api/peminjaman
                |
                v
          [ JWT Authentication ]
                |
                v
          [ Role Authorization ]
                |
                v
          [ Identity Enforcement ]
                |
                v
          [ Input Validation ]
                |
                v
          [ Prisma ORM ]
                |
                v
          [ SQLite Database ]
```

### Penjelasan Alur

1. Request memperoleh `X-Request-Id` untuk kebutuhan pelacakan.
2. Helmet menambahkan HTTP security headers.
3. CORS memeriksa origin yang diizinkan.
4. Rate limiter membatasi frekuensi request.
5. JSON body parser membatasi ukuran payload.
6. Router meneruskan request ke endpoint yang sesuai.
7. JWT authentication memeriksa identitas pengguna pada endpoint yang membutuhkan login.
8. Role authorization memeriksa hak akses pengguna.
9. Input validation memastikan data sesuai aturan.
10. Identity enforcement memastikan transaksi peminjaman menggunakan identitas pengguna dari token.
11. Prisma ORM mengakses database menggunakan operasi query yang aman.

---

## SKENARIO PENGUJIAN KEAMANAN DENGAN CURL

Pengujian berikut dirancang untuk membuktikan bahwa API memberikan penolakan terhadap request yang melanggar aturan keamanan.

**Konfigurasi pengujian:**

```env
PORT=3011
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
RATE_LIMIT_WINDOW_MS=15000
RATE_LIMIT_MAX=20
POST_RATE_LIMIT_WINDOW_MS=10000
POST_RATE_LIMIT_MAX=3
```

Base URL pengujian:

```text
http://localhost:3011
```

### 1. Verifikasi Security Headers dan X-Request-Id

**Tujuan:** Memastikan response memiliki header keamanan dan identitas request.

Perintah:

```bash
curl -i http://localhost:3011/health
```

Ekspektasi response:

```text
HTTP/1.1 200 OK
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-Request-Id: <uuid>
```

**Bukti keamanan:** Response menyediakan header keamanan dan ID request untuk membantu pelacakan.

### 2. Pengujian CORS Origin Whitelist

**Tujuan:** Memastikan origin asing tidak mendapatkan izin CORS.

Perintah:

```bash
curl -i \
  -H "Origin: https://evil.example" \
  http://localhost:3011/health
```

Ekspektasi keamanan:

Response tidak memiliki header:

```text
Access-Control-Allow-Origin: https://evil.example
```

**Bukti keamanan:** Origin yang tidak terdaftar tidak memperoleh izin CORS.

Catatan: CORS merupakan pembatasan akses lintas origin pada browser. `curl` tetap dapat mengirim request secara langsung, sehingga yang diperiksa adalah header izin CORS, bukan kemampuan `curl` mengirim request.

### 3. Pengujian Payload Size Limitation

**Tujuan:** Memastikan server menolak request body yang melebihi 100 KB.

Perintah:

```bash
python3 -c 'print("{\"judul\":\"Buku Uji\",\"penulis\":\"Penulis\",\"stok\":1,\"tambahan\":\"" + "A"*110000 + "\"}")' > payload.json

curl -i -X POST http://localhost:3011/api/buku \
  -H "Content-Type: application/json" \
  --data-binary @payload.json
```

Ekspektasi response:

```text
HTTP/1.1 413 Payload Too Large
```

**Bukti keamanan:** Server menolak payload yang melebihi batas ukuran request body.

### 4. Pengujian Rate Limiting

**Tujuan:** Memastikan request berulang dibatasi oleh server.

Perintah:

```bash
for i in $(seq 1 26); do
  curl -s -o /dev/null -w "%{http_code}\n" \
    http://localhost:3011/health
done
```

Ekspektasi response:

```text
200
200
...
429
```

**Bukti keamanan:** Setelah batas request terlampaui, server mengembalikan HTTP `429 Too Many Requests`.

### 5. Pengujian Anti-Spoofing Identitas Peminjam

**Tujuan:** Memastikan anggota tidak dapat mengajukan peminjaman menggunakan identitas pengguna lain.

Contoh: pengguna yang login memiliki identitas `userId` sendiri, tetapi mencoba mengirimkan `userId` lain melalui body.

Perintah:

```bash
curl -i -X POST http://localhost:3011/api/peminjaman \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_MAHASISWA>" \
  -d '{
    "userId": "ID_PENGGUNA_LAIN",
    "bukuId": 1
  }'
```

Ekspektasi keamanan:

- Backend tidak menggunakan `userId` dari body sebagai identitas peminjam.
- Backend mengambil identitas dari JWT yang telah diverifikasi.
- Transaksi hanya dapat dicatat atas nama pemilik token yang sah.

**Bukti keamanan:** Manipulasi identitas pada request body tidak mengubah identitas peminjam.

### 6. Pengujian Input Validation

**Tujuan:** Memastikan server menolak data buku yang tidak sesuai aturan.

Perintah:

```bash
curl -i -X POST http://localhost:3011/api/buku \
  -H "Content-Type: application/json" \
  -d '{
    "judul": "AB",
    "penulis": "Penulis Uji",
    "stok": -5
  }'
```

Ekspektasi response:

```text
HTTP/1.1 400 Bad Request
```

**Bukti keamanan:** Server menolak judul yang terlalu pendek dan stok negatif.

### 7. Pengujian Parameterized Query (Anti-SQL Injection)

**Tujuan:** Memastikan input pencarian tidak diperlakukan sebagai instruksi SQL.

Perintah:

```bash
curl -i -G http://localhost:3011/api/buku \
  --data-urlencode "judul=' OR 1=1 --"
```

Ekspektasi keamanan:

- Server memproses input sebagai teks pencarian biasa.
- Input tidak mengubah struktur query database.
- Hasil pencarian mengikuti filter yang diterapkan.

**Bukti keamanan:** Karakter manipulatif diperlakukan sebagai nilai input, bukan perintah SQL.

### 8. Pengujian Role-Based Authorization

**Tujuan:** Memastikan mahasiswa tidak dapat mengakses fitur khusus staf atau admin.

Perintah:

```bash
curl -i -X POST http://localhost:3011/api/buku \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_MAHASISWA>" \
  -d '{
    "judul": "Buku Uji",
    "penulis": "Penulis Uji",
    "stok": 5
  }'
```

Ekspektasi response:

```text
HTTP/1.1 403 Forbidden
```

**Bukti keamanan:** Pengguna yang telah terautentikasi tetapi tidak mempunyai hak akses tidak dapat menambahkan buku.

### 9. Pengujian Safe Error Handling

**Tujuan:** Memastikan error response tidak membocorkan detail internal aplikasi.

Perintah:

```bash
curl -i -X POST http://localhost:3011/api/buku \
  -H "Content-Type: application/json" \
  -d '{broken'
```

Ekspektasi response:

```text
HTTP/1.1 400 Bad Request
```

Contoh pesan umum:

```json
{
  "success": false,
  "message": "Body JSON tidak valid"
}
```

**Bukti keamanan:** Response tidak menampilkan stack trace, informasi database, atau konfigurasi rahasia.

## KESIMPULAN

Melalui aktivitas kelompok Pertemuan 11, Kelompok 6 menyusun sembilan lapisan perlindungan keamanan API untuk Sistem Informasi Perpustakaan.

Penerapan security headers, CORS whitelist, pembatasan ukuran payload, dan rate limiting membantu melindungi server dari request yang tidak sesuai aturan. Input validation dan Prisma ORM membantu menjaga keamanan data yang masuk ke database.

Selain itu, authentication, role-based authorization, dan anti-spoofing memastikan bahwa pengguna hanya dapat melakukan tindakan sesuai identitas dan hak aksesnya. Safe error handling serta X-Request-Id juga membantu mencegah kebocoran informasi internal dan memudahkan proses pelacakan request.

Dengan demikian, keamanan API perlu dirancang secara berlapis (*defense in depth*) agar kerahasiaan, integritas, dan ketersediaan data Sistem Informasi Perpustakaan tetap terjaga.