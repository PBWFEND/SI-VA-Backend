# 18. Aktivitas Kelompok

Studi kasus kelompok : Absensi Organisasi
Anggota kelompok
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3. Khoirunnisa sholeha ( 240160221018 )

# SECURITY CHECKLIST
## Sistem Informasi Absensi Organisasi

### 1. Deskripsi Sistem

Sistem Informasi Absensi Organisasi merupakan sistem yang digunakan untuk mengelola data anggota, kegiatan, jadwal, dan kehadiran anggota organisasi. Sistem ini dirancang untuk membantu proses pencatatan absensi serta pembuatan laporan agar lebih terstruktur.

Dalam sistem ini terdapat beberapa hak akses pengguna, yaitu Admin, Ketua, Pengurus, dan Anggota. Setiap pengguna memiliki hak akses yang berbeda sesuai dengan perannya.

### 2. Tujuan Security Checklist

Security checklist dibuat untuk mengidentifikasi risiko keamanan yang mungkin terjadi pada sistem serta menentukan konfigurasi keamanan yang perlu diterapkan. Setiap aturan keamanan dilengkapi dengan contoh perintah `curl` yang nantinya dapat digunakan untuk menguji apakah sistem sudah menolak request yang tidak sesuai.

**Catatan:** Checklist berikut masih berupa rancangan keamanan. Konfigurasi dan perintah pengujian belum dinyatakan berhasil karena belum diterapkan dan diuji pada aplikasi.

### 3. Security Checklist

| No. | Aspek Keamanan | Risiko yang Dicegah | Rancangan Konfigurasi |
|---|---|---|---|
| 1 | Validasi Input | Mencegah data kosong, tidak sesuai format, atau data tidak valid masuk ke sistem. | Memeriksa setiap input, seperti nama anggota, tanggal, status absensi, dan data kegiatan sebelum disimpan. |
| 2 | Authentication | Mencegah pengguna yang tidak memiliki akun atau belum login mengakses fitur yang dilindungi. | Menggunakan autentikasi token untuk memeriksa identitas pengguna pada setiap request yang membutuhkan login. |
| 3 | Authorization | Mencegah pengguna mengakses fitur yang bukan haknya. | Menggunakan Role-Based Access Control (RBAC) berdasarkan role Admin, Ketua, Pengurus, dan Anggota. |
| 4 | Password Security | Mencegah password pengguna tersimpan dalam bentuk teks biasa. | Menggunakan hashing password dengan scrypt sebelum password disimpan ke database. |
| 5 | Rate Limiting | Mencegah request berlebihan yang dapat mengganggu kinerja server. | Menggunakan middleware rate limiting untuk membatasi jumlah request dalam periode tertentu. |
| 6 | Request Body Limit | Mencegah pengiriman data berukuran terlalu besar ke server. | Membatasi ukuran JSON request body menggunakan konfigurasi Express. |
| 7 | CORS | Membatasi akses request dari origin yang tidak diizinkan. | Menggunakan konfigurasi CORS dengan daftar origin yang diperbolehkan. |
| 8 | Security Headers | Mengurangi risiko serangan melalui pengaturan HTTP header. | Menggunakan Helmet untuk mengatur HTTP security headers. |
| 9 | Error Handling | Mencegah informasi internal server atau database ditampilkan kepada pengguna. | Menggunakan error handler yang memberikan pesan umum kepada pengguna dan menyimpan detail error di sisi server. |

### 4. Rancangan Perintah Pengujian (cURL)

Perintah berikut merupakan contoh pengujian yang dapat dijalankan setelah konfigurasi keamanan diterapkan. Ganti `<PORT>` dengan port server dan `<TOKEN_VALID>` dengan token yang benar-benar diperoleh dari proses login.

#### A. Pengujian Validasi Input

**Risiko:** Data tidak valid dapat masuk ke database.

**Rancangan:** Server harus memeriksa kelengkapan dan format data sebelum menyimpan absensi.

```bash
curl -i -X POST http://localhost:<PORT>/protected/absensi ^
-H "Content-Type: application/json" ^
-H "Authorization: Bearer <TOKEN_VALID>" ^
-d "{\"status\":\"\",\"tanggal\":\"\"}"
```

**Hasil yang diharapkan:** Server menolak data yang tidak valid dengan status `400 Bad Request`.

#### B. Pengujian Authentication

**Risiko:** Pengguna yang belum login dapat mengakses fitur yang dilindungi.

**Rancangan:** Endpoint yang dilindungi harus memeriksa token autentikasi.

```bash
curl -i http://localhost:<PORT>/protected/me
```

**Hasil yang diharapkan:** Server menolak request tanpa token dengan status `401 Unauthorized`.

#### C. Pengujian Authorization

**Risiko:** Pengguna dapat menjalankan fitur yang tidak sesuai dengan hak aksesnya.

**Rancangan:** Sistem memeriksa role pengguna sebelum memberikan akses.

Contoh, pengguna dengan role Anggota mencoba menambahkan kegiatan yang hanya diperbolehkan untuk Admin atau Ketua.

```bash
curl -i -X POST http://localhost:<PORT>/protected/kegiatan ^
-H "Content-Type: application/json" ^
-H "Authorization: Bearer <TOKEN_ANGGOTA>" ^
-d "{\"nama\":\"Rapat Organisasi\"}"
```

**Hasil yang diharapkan:** Server menolak request dengan status `403 Forbidden`.

#### D. Pengujian Password Security

**Risiko:** Password pengguna dapat diketahui apabila disimpan dalam bentuk teks biasa.

**Rancangan:** Password harus di-hash menggunakan scrypt sebelum disimpan ke database.

```bash
curl -i -X POST http://localhost:<PORT>/auth/login ^
-H "Content-Type: application/json" ^
-d "{\"email\":\"anggota@example.com\",\"password\":\"password-salah\"}"
```

**Hasil yang diharapkan:** Server menolak proses login dengan status `401 Unauthorized`. Password tidak boleh ditampilkan dalam response maupun disimpan dalam bentuk teks biasa.

#### E. Pengujian Rate Limiting

**Risiko:** Request yang terlalu banyak dapat membebani server.

**Rancangan:** Membatasi jumlah request dari pengguna dalam periode tertentu.

```bash
curl -i http://localhost:<PORT>/protected/me
```

**Hasil yang diharapkan:** Jika batas request sudah terlampaui, server memberikan status `429 Too Many Requests`.

#### F. Pengujian Request Body Limit

**Risiko:** Request dengan ukuran data terlalu besar dapat membebani server.

**Rancangan:** Memberikan batas ukuran request body pada aplikasi.

```bash
curl -i -X POST http://localhost:<PORT>/protected/absensi ^
-H "Content-Type: application/json" ^
-H "Authorization: Bearer <TOKEN_VALID>" ^
-d "{\"data\":\"isi-data-dalam-ukuran-yang-melebihi-batas-server\"}"
```

**Hasil yang diharapkan:** Server menolak request yang melebihi batas ukuran dengan status `413 Payload Too Large`.

#### G. Pengujian CORS

**Risiko:** Request dari origin yang tidak diizinkan dapat mengakses sumber daya server melalui browser.

**Rancangan:** Menggunakan daftar origin yang diperbolehkan melalui konfigurasi CORS.

```bash
curl -i -X OPTIONS http://localhost:<PORT>/protected/me ^
-H "Origin: https://origin-tidak-diizinkan.example" ^
-H "Access-Control-Request-Method: GET"
```

**Hasil yang diharapkan:** Server tidak memberikan izin CORS kepada origin yang tidak terdaftar.

#### H. Pengujian Security Headers

**Risiko:** Kurangnya perlindungan melalui HTTP security headers.

**Rancangan:** Menggunakan Helmet untuk mengatur header keamanan pada response.

```bash
curl -i http://localhost:<PORT>/
```

**Hasil yang diharapkan:** Response server memiliki HTTP security headers yang sesuai dengan konfigurasi Helmet.

#### I. Pengujian Error Handling

**Risiko:** Informasi sensitif seperti detail database dan kesalahan internal dapat diketahui pengguna.

**Rancangan:** Menggunakan error handler untuk memberikan pesan kesalahan umum kepada pengguna.

```bash
curl -i http://localhost:<PORT>/endpoint-tidak-tersedia
```

**Hasil yang diharapkan:** Server memberikan status `404 Not Found` dengan pesan yang aman dan tidak menampilkan detail internal aplikasi.

### 5. Kesimpulan

Security checklist ini disusun sebagai rancangan penerapan keamanan pada Sistem Informasi Absensi Organisasi. Aspek keamanan yang direncanakan meliputi validasi input, authentication, authorization, perlindungan password, rate limiting, pembatasan ukuran request, CORS, security headers, dan error handling.

Dengan adanya checklist ini, kelompok dapat mengetahui risiko yang perlu dicegah serta menyiapkan pengujian menggunakan perintah cURL. Setiap konfigurasi perlu diterapkan dan diuji terlebih dahulu agar keamanan sistem dapat dibuktikan.

### 6. Status Pengujian

| No. | Aspek Keamanan | Status |
|---|---|---|
| 1 | Validasi Input | Belum diterapkan dan diuji |
| 2 | Authentication | Belum diterapkan dan diuji |
| 3 | Authorization | Belum diterapkan dan diuji |
| 4 | Password Security | Belum diterapkan dan diuji |
| 5 | Rate Limiting | Belum diterapkan dan diuji |
| 6 | Request Body Limit | Belum diterapkan dan diuji |
| 7 | CORS | Belum diterapkan dan diuji |
| 8 | Security Headers | Belum diterapkan dan diuji |
| 9 | Error Handling | Belum diterapkan dan diuji |
