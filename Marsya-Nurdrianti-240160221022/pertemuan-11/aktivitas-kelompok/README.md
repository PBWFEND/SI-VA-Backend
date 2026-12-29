# AKTIVITAS KELOMPOK 4
## PERTEMUAN 11 — KEAMANAN BACKEND DAN API

### STUDI KASUS: SISTEM INFORMASI ABSENSI MAHASISWA

## A. IDENTITAS KELOMPOK

- **Kelompok:** 4
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Studi Kasus:** Sistem Informasi Absensi Mahasiswa
- **Materi:** Security Checklist Backend API

---

## B. PENDAHULUAN

Sistem Informasi Absensi Mahasiswa merupakan aplikasi yang digunakan untuk mengelola data kehadiran mahasiswa. Keamanan API sangat penting agar data mahasiswa tidak dapat diakses, diubah, atau dimanipulasi oleh pihak yang tidak memiliki hak akses.

Oleh karena itu, diperlukan beberapa lapisan keamanan seperti validasi input, query terparameterisasi, Helmet, CORS selektif, rate limiting, pembatasan ukuran request body, serta error handler yang aman.

## C. SECURITY CHECKLIST

| No. | Komponen Keamanan | Risiko yang Dicegah | Konfigurasi yang Digunakan |
|---|---|---|---|
| 1 | Input Validation | Mencegah data absensi tidak valid masuk ke database. | Memeriksa tipe data, format NIM 8–20 digit, panjang mata kuliah minimal 3 karakter, dan status absensi. |
| 2 | Parameterized Query | Mencegah serangan SQL Injection. | Menggunakan Prisma ORM dan menghindari penyusunan query SQL secara langsung dari input pengguna. |
| 3 | Helmet | Mencegah beberapa serangan berbasis browser seperti Clickjacking dan MIME-sniffing. | Menggunakan middleware `helmet()`. |
| 4 | CORS Selektif | Membatasi akses lintas origin dari website yang tidak dipercaya. | Menggunakan `cors()` dengan whitelist origin yang diperbolehkan. |
| 5 | Rate Limiting | Mencegah spam request dan penyalahgunaan endpoint. | Menggunakan `express-rate-limit` untuk membatasi request berdasarkan IP. |
| 6 | Body Size Limit | Mencegah pengiriman payload berukuran terlalu besar. | Menggunakan `express.json({ limit: "10kb" })`. |
| 7 | Error Handler | Mencegah kebocoran informasi internal server. | Menggunakan global error handler tanpa menampilkan stack trace kepada pengguna. |
| 8 | Authentication | Mencegah pengguna yang tidak memiliki akun atau token mengakses endpoint terlindungi. | Menggunakan JWT untuk memverifikasi identitas pengguna. |
| 9 | Authorization | Mencegah pengguna mengakses fitur yang bukan haknya. | Menggunakan pemeriksaan role seperti ADMIN, DOSEN, dan MAHASISWA. |

---

## D. PENGUJIAN KEAMANAN MENGGUNAKAN CURL

Pengujian dilakukan menggunakan perintah `curl` untuk memastikan setiap aturan keamanan dapat memberikan respons sesuai ketentuan.

### 1. Pengujian Helmet Security Headers

**Risiko:** Serangan Clickjacking dan MIME-sniffing.

**Perintah:**

```bash
curl -i http://localhost:3000/api/absensi
```

**Hasil yang diharapkan:**

- Server mengirimkan header `X-Content-Type-Options: nosniff`.
- Server mengirimkan header `X-Frame-Options`.
- Header keamanan lainnya sesuai konfigurasi Helmet.

### 2. Pengujian CORS Origin Tidak Terdaftar

**Risiko:** Website asing mengakses response API melalui browser.

**Perintah:**

```bash
curl -i -H "Origin: http://evil-site.com" http://localhost:3000/api/absensi
```

**Hasil yang diharapkan:**

- Origin tidak terdaftar tidak mendapatkan header `Access-Control-Allow-Origin`.
- Browser tidak mengizinkan JavaScript dari origin tersebut membaca response API.

### 3. Pengujian Input Validation

**Risiko:** Data absensi yang tidak sesuai ketentuan masuk ke database.

**Perintah:**

```bash
curl -i -X POST http://localhost:3000/api/absensi \
-H "Content-Type: application/json" \
-d '{
  "nim": "123",
  "mataKuliah": "PB",
  "status": "BOLOS"
}'
```

**Hasil yang diharapkan:**

- HTTP `400 Bad Request`.
- Data tidak disimpan ke database.
- Server memberikan pesan validasi gagal.

### 4. Pengujian Rate Limiting

**Risiko:** Spam request dan penyalahgunaan endpoint.

**Perintah:**

```bash
for i in {1..10}; do
  curl -i http://localhost:3000/api/absensi
done
```

**Hasil yang diharapkan:**

- Request yang masih dalam batas diperbolehkan.
- Request yang melewati batas mendapatkan HTTP `429 Too Many Requests`.

### 5. Pengujian Body Size Limit

**Risiko:** Payload berukuran besar dapat membebani memori server.

**Perintah:**

```bash
python -c "print('{\"keterangan\":\"' + 'A'*12000 + '\"}')" > payload.json

curl -i -X POST http://localhost:3000/api/absensi \
-H "Content-Type: application/json" \
--data-binary @payload.json
```

**Hasil yang diharapkan:**

- HTTP `413 Payload Too Large`.
- Request ditolak oleh middleware sebelum masuk ke controller.

### 6. Pengujian Parameterized Query

**Risiko:** SQL Injection melalui input pencarian.

**Perintah:**

```bash
curl -i -G "http://localhost:3000/api/absensi" \
--data-urlencode "search=' OR '1'='1"
```

**Hasil yang diharapkan:**

- Input diperlakukan sebagai teks biasa.
- Query tetap berjalan dengan aman menggunakan Prisma ORM.
- Tidak terjadi kebocoran seluruh data absensi.

### 7. Pengujian Authentication

**Risiko:** Pengguna tanpa autentikasi mengakses endpoint terlindungi.

**Perintah:**

```bash
curl -i -X POST http://localhost:3000/api/absensi \
-H "Content-Type: application/json" \
-d '{
  "nim": "240160221022",
  "mataKuliah": "Pemrograman Backend",
  "status": "HADIR"
}'
```

**Hasil yang diharapkan:**

- Request tanpa token ditolak.
- HTTP `401 Unauthorized`.

### 8. Pengujian Error Handler

**Risiko:** Kebocoran informasi internal server.

**Perintah:**

```bash
curl -i -X POST http://localhost:3000/api/absensi \
-H "Content-Type: application/json" \
-d '{"nim":'
```

**Hasil yang diharapkan:**

- HTTP `400 Bad Request`.
- Tidak menampilkan stack trace, lokasi file, maupun detail database.

### 9. Pengujian Authorization dan Identity Enforcement

**Risiko:** Mahasiswa melakukan manipulasi NIM atau mencatat absensi atas nama mahasiswa lain.

**Perintah:**

```bash
curl -i -X POST http://localhost:3000/api/absensi \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <TOKEN_MAHASISWA>" \
-d '{
  "nim": "240160221999",
  "mataKuliah": "Pemrograman Backend",
  "status": "HADIR"
}'
```

**Hasil yang diharapkan:**

- Backend memeriksa identitas dari JWT.
- Mahasiswa tidak dapat mencatat absensi menggunakan identitas mahasiswa lain.
- Request manipulasi ditolak.

---

## E. TABEL HASIL PENGUJIAN

| No. | Skenario Pengujian | Status yang Diharapkan | Hasil Aktual |
|---|---|---|---|
| 1 | Pemeriksaan Helmet | Header keamanan tersedia | Belum diuji |
| 2 | CORS origin tidak terdaftar | Tidak ada header izin origin asing | Belum diuji |
| 3 | Input NIM dan status tidak valid | 400 | Belum diuji |
| 4 | Rate limiting | 429 | Belum diuji |
| 5 | Request body melebihi batas | 413 | Belum diuji |
| 6 | SQL Injection | Input diperlakukan sebagai teks biasa | Belum diuji |
| 7 | Request tanpa token | 401 | Belum diuji |
| 8 | JSON tidak valid | 400 tanpa detail internal | Belum diuji |
| 9 | Manipulasi identitas NIM | Ditolak oleh backend | Belum diuji |

## F. REVIEW ANTARKELOMPOK

Checklist keamanan ini digunakan untuk melakukan pertukaran dan peninjauan dengan kelompok lain.

Aspek yang diperiksa:

1. Memastikan seluruh middleware keamanan sudah diterapkan.
2. Memastikan input tidak valid ditolak oleh server.
3. Memastikan CORS hanya mengizinkan origin yang terdaftar.
4. Memastikan rate limiting dapat membatasi request berulang.
5. Memastikan request body yang terlalu besar ditolak.
6. Memastikan query database menggunakan Prisma ORM secara aman.
7. Memastikan authentication dan authorization berjalan sesuai hak akses.
8. Memastikan error handler tidak membocorkan informasi internal.

Setiap kelompok harus mencoba perintah `curl` yang tersedia dan mencocokkan hasil aktual dengan hasil yang diharapkan.

## G. KESIMPULAN

Penerapan security checklist pada Sistem Informasi Absensi Mahasiswa merupakan langkah penting untuk melindungi data mahasiswa dan menjaga keamanan backend API.

Dengan menerapkan input validation, parameterized query, Helmet, CORS selektif, rate limiting, body size limit, serta error handler yang aman, risiko penyalahgunaan API dapat dikurangi.

Pengujian menggunakan `curl` membantu membuktikan bahwa setiap aturan keamanan berjalan sesuai konfigurasi. Hasil pengujian aktual harus dicatat agar setiap klaim keamanan dapat dipertanggungjawabkan.