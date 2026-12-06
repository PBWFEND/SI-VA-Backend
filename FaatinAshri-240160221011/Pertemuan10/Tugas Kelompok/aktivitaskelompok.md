# AKTIVITAS KELOMPOK — PERTEMUAN 10
## Rancangan Endpoint Terlindungi Sistem Informasi Perpustakaan

## Anggota Kelompok 6

1. Dadika Yudiana — 240160221006
2. Faatin Ashri Widiatin — 240160221011
3. Marsya Nurdrianti — 240160221022

## 1. Deskripsi Aktivitas

Aktivitas kelompok Pertemuan 10 berfokus pada perancangan endpoint terlindungi (*protected endpoint*) menggunakan mekanisme autentikasi dan otorisasi berbasis role.

Perancangan ini merupakan kelanjutan dari aktivitas kelompok Pertemuan 9 yang membahas proses register, login, dan password hashing.

Studi kasus yang digunakan tetap **Sistem Informasi Perpustakaan**.

Dalam sistem informasi perpustakaan, endpoint terlindungi diperlukan untuk:

1. Memastikan hanya pengguna yang telah login yang dapat mengakses fitur tertentu.
2. Membatasi akses berdasarkan role pengguna.
3. Melindungi data buku, data peminjaman, dan informasi pengguna.
4. Mencegah pengguna melakukan tindakan di luar kewenangannya.
5. Membedakan pengguna yang belum terautentikasi dengan pengguna yang tidak memiliki hak akses.

---

## 2. Role Pengguna Sistem

Sistem menggunakan tiga role utama untuk mengatur hak akses pengguna.

| Role | Deskripsi | Hak Akses |
|---|---|---|
| `mahasiswa` | Pengguna yang memanfaatkan layanan perpustakaan | Melihat katalog buku dan mengajukan peminjaman |
| `staf` | Petugas yang mengelola operasional perpustakaan | Melihat dan mengelola data buku serta memproses peminjaman |
| `admin` | Pengelola utama sistem | Mengakses seluruh fitur dan mengelola data pengguna |

Role digunakan oleh middleware authorization untuk menentukan apakah suatu permintaan dapat dilanjutkan atau harus ditolak.

Role tidak boleh ditentukan secara bebas oleh pengguna melalui payload register. Penetapan role harus dikendalikan oleh sistem atau pihak yang memiliki kewenangan.

---

## 3. Klaim JWT yang Dibutuhkan

Sistem menggunakan JSON Web Token (JWT) sebagai access token setelah pengguna berhasil melakukan login.

Token membawa beberapa klaim yang digunakan untuk mengenali pengguna dan memeriksa hak akses.

| Klaim | Keterangan | Kegunaan |
|---|---|---|
| `sub` | ID unik pengguna | Mengidentifikasi pemilik token |
| `role` | Role pengguna | Menentukan hak akses endpoint |
| `iat` | Waktu token diterbitkan | Mengetahui waktu pembuatan token |
| `exp` | Waktu token kedaluwarsa | Membatasi masa berlaku token |

### Ketentuan Keamanan Token

1. Token harus ditandatangani menggunakan secret yang disimpan dalam environment variable.
2. Secret JWT tidak boleh ditulis langsung di source code.
3. Masa berlaku access token dibuat singkat, misalnya 15 menit.
4. Token harus diverifikasi sebelum klaimnya digunakan.
5. Token yang tidak valid atau sudah kedaluwarsa harus ditolak.
6. Klaim role harus divalidasi agar hanya menerima role yang dikenal sistem, yaitu `mahasiswa`, `staf`, dan `admin`.

---

## 4. Rancangan Endpoint Terlindungi

Endpoint dirancang berdasarkan kebutuhan operasional Sistem Informasi Perpustakaan.

Setiap endpoint memiliki persyaratan autentikasi dan role yang berbeda.

| Method | Endpoint | Klaim yang Dibutuhkan | Role yang Diizinkan | Keterangan |
|---|---|---|---|---|
| GET | `/api/buku` | `sub`, `role` | mahasiswa, staf, admin | Melihat daftar buku |
| GET | `/api/buku/:id` | `sub`, `role` | mahasiswa, staf, admin | Melihat detail buku |
| POST | `/api/buku` | `sub`, `role` | staf, admin | Menambahkan buku |
| PATCH | `/api/buku/:id` | `sub`, `role` | staf, admin | Mengubah data buku |
| DELETE | `/api/buku/:id` | `sub`, `role` | admin | Menghapus data buku |
| GET | `/api/peminjaman` | `sub`, `role` | mahasiswa, staf, admin | Melihat data peminjaman sesuai kewenangan |
| GET | `/api/peminjaman/:id` | `sub`, `role` | mahasiswa, staf, admin | Melihat detail peminjaman sesuai kewenangan |
| POST | `/api/peminjaman` | `sub`, `role` | mahasiswa | Mengajukan peminjaman buku |
| PATCH | `/api/peminjaman/:id` | `sub`, `role` | staf, admin | Memproses atau memperbarui status peminjaman |
| DELETE | `/api/peminjaman/:id` | `sub`, `role` | admin | Menghapus data peminjaman |
| GET | `/api/users` | `sub`, `role` | admin | Melihat daftar pengguna |
| PATCH | `/api/users/:id/role` | `sub`, `role` | admin | Mengubah role pengguna |

**Catatan:** Endpoint peminjaman dan pengguna merupakan rancangan pengembangan sistem. Daftar endpoint ini tidak berarti seluruh fitur tersebut sudah diimplementasikan pada mini project.

Untuk data peminjaman, mahasiswa hanya boleh melihat data miliknya sendiri. Staf dan admin dapat mengakses data sesuai kewenangan yang diberikan.

---

## 5. Skenario Autentikasi dan Otorisasi

Sistem harus membedakan kondisi ketika pengguna belum berhasil login dengan kondisi ketika pengguna sudah login tetapi tidak memiliki izin.

| No. | Kondisi | Contoh Kasus | HTTP Status | Keterangan |
|---|---|---|---|---|
| 1 | Token tidak tersedia | Pengguna mengakses `/api/buku` tanpa token | `401 Unauthorized` | Pengguna belum terautentikasi |
| 2 | Token tidak valid | Pengguna menggunakan token palsu atau rusak | `401 Unauthorized` | Token gagal diverifikasi |
| 3 | Token kedaluwarsa | Pengguna menggunakan token yang sudah melewati masa berlaku | `401 Unauthorized` | Pengguna harus melakukan autentikasi kembali |
| 4 | Role tidak diizinkan | Mahasiswa mencoba menghapus buku | `403 Forbidden` | Pengguna sudah login tetapi tidak memiliki izin |
| 5 | Akses sesuai role | Staf menambahkan buku dengan token valid | `201 Created` | Permintaan berhasil diproses |
| 6 | Akses sesuai role | Mahasiswa melihat daftar buku dengan token valid | `200 OK` | Permintaan berhasil diproses |

### 5.1 Perbedaan HTTP 401 dan 403

**401 Unauthorized**

Digunakan ketika proses autentikasi belum berhasil. Contohnya:
- Pengguna belum mengirimkan access token.
- Token tidak valid.
- Token telah kedaluwarsa.

**403 Forbidden**

Digunakan ketika pengguna sudah berhasil terautentikasi tetapi tidak memiliki hak untuk mengakses endpoint.

Contohnya:
- Mahasiswa mencoba menghapus data buku.
- Mahasiswa mencoba mengelola data pengguna.
- Staf mencoba mengakses fitur khusus admin.

Dengan demikian, `401` berkaitan dengan kegagalan autentikasi, sedangkan `403` berkaitan dengan penolakan hak akses.

---

## 6. Rancangan Middleware Authentication dan Authorization

Untuk melindungi endpoint, sistem menggunakan dua middleware utama.

### 6.1 Authentication Middleware

Authentication middleware bertugas memastikan bahwa pengguna memiliki access token yang valid.

Tahapan proses:

1. Menerima request dari client.
2. Membaca token dari header `Authorization`.
3. Memeriksa keberadaan token dengan format `Bearer`.
4. Memverifikasi tanda tangan token menggunakan secret dari environment variable.
5. Memeriksa masa berlaku token.
6. Memvalidasi klaim identitas dan role.
7. Menyimpan informasi pengguna pada request agar dapat digunakan middleware berikutnya.
8. Melanjutkan request jika autentikasi berhasil.

Jika token tidak tersedia, tidak valid, atau kedaluwarsa, middleware memberikan response `401 Unauthorized`.

### 6.2 Role Authorization Middleware

Role authorization middleware bertugas memeriksa apakah pengguna memiliki izin untuk mengakses endpoint.

Tahapan proses:

1. Menerima informasi pengguna dari authentication middleware.
2. Membaca klaim role dari token yang telah diverifikasi.
3. Membandingkan role pengguna dengan role yang diizinkan pada endpoint.
4. Melanjutkan request jika role sesuai.
5. Menolak request dengan `403 Forbidden` jika role tidak memiliki izin.

### 6.3 Urutan Pemasangan Middleware

Authentication harus dijalankan sebelum authorization.

Urutan proses:

```text
Client
  |
  v
Request ke Endpoint
  |
  v
Authentication Middleware
  |
  +---- Token tidak valid / tidak ada
  |          |
  |          v
  |      401 Unauthorized
  |
  v
Token Valid
  |
  v
Role Authorization Middleware
  |
  +---- Role tidak diizinkan
  |          |
  |          v
  |      403 Forbidden
  |
  v
Role Diizinkan
  |
  v
Controller
  |
  v
Response API
```

Endpoint yang membutuhkan autentikasi tidak boleh melewatkan authentication middleware.

---

## 7. Perlindungan Payload dan Data Sensitif

Selain pembatasan akses endpoint, sistem juga harus memastikan bahwa data sensitif tidak bocor melalui request maupun response API.

Aturan keamanan yang diterapkan:

1. Password tidak boleh dikirim kembali dalam response API.
2. Hash password tidak boleh ditampilkan kepada client.
3. Secret JWT tidak boleh disertakan dalam payload maupun response.
4. Access token hanya diberikan melalui proses login.
5. Pengguna tidak boleh mengubah role sendiri melalui payload register.
6. Data pribadi pengguna hanya boleh ditampilkan sesuai kebutuhan dan kewenangan endpoint.
7. Mahasiswa tidak boleh melihat atau mengubah data peminjaman milik pengguna lain.
8. Input dari client harus divalidasi sebelum diproses.
9. Pesan kesalahan tidak boleh menampilkan detail internal database atau konfigurasi server.
10. Informasi token dan data autentikasi tidak boleh dicatat secara sembarangan dalam log aplikasi.

### Contoh Payload yang Aman

Contoh response login:

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "accessToken": "<access-token>",
    "user": {
      "id": 1,
      "nama": "Pengguna",
      "email": "pengguna@example.com",
      "role": "mahasiswa"
    }
  }
}
```

Contoh tersebut hanya menampilkan informasi pengguna yang diperlukan dan tidak menyertakan password maupun hash password.

### Contoh Response Kesalahan

Ketika token tidak tersedia:

```json
{
  "success": false,
  "message": "Token autentikasi diperlukan"
}
```

HTTP Status: `401 Unauthorized`

Ketika role tidak memiliki izin:

```json
{
  "success": false,
  "message": "Anda tidak memiliki akses ke endpoint ini"
}
```

HTTP Status: `403 Forbidden`

---

## 8. Tinjauan Keamanan: Pertukaran Rancangan Antarkelompok

Dalam aktivitas ini, rancangan endpoint ditukarkan dengan kelompok lain untuk diperiksa dari sisi keamanan.

Pemeriksaan difokuskan pada tiga aspek utama sesuai instruksi aktivitas.

### 8.1 Pemeriksaan Endpoint yang Tidak Memasang Middleware

| Aspek Pemeriksaan | Potensi Masalah | Solusi |
|---|---|---|
| Endpoint tanpa authentication middleware | Endpoint terlindungi dapat diakses tanpa login | Memasang authentication middleware |
| Endpoint tanpa authorization middleware | Semua role dapat melakukan tindakan yang seharusnya dibatasi | Memasang role authorization middleware |
| Urutan middleware tidak tepat | Pemeriksaan role dilakukan sebelum identitas pengguna diverifikasi | Authentication harus dijalankan lebih dahulu |

### 8.2 Pemeriksaan Kebocoran Data Sensitif

| Aspek Pemeriksaan | Potensi Masalah | Solusi |
|---|---|---|
| Password | Password asli dikirim dalam response | Jangan mengembalikan password |
| Hash password | Hash password dapat dilihat client | Batasi field data yang dikembalikan |
| Secret JWT | Secret tersimpan dalam source code atau response | Gunakan environment variable |
| Data pengguna | Informasi pribadi dapat diakses role yang tidak berwenang | Terapkan pembatasan akses data |
| Payload register | Pengguna dapat mengirim role admin sendiri | Role ditentukan oleh sistem |

### 8.3 Pemeriksaan Perbedaan 401 dan 403

| Aspek Pemeriksaan | Potensi Kesalahan | Perbaikan |
|---|---|---|
| Token tidak tersedia | Menghasilkan `403` | Seharusnya `401` |
| Token tidak valid | Dianggap sebagai masalah role | Seharusnya `401` |
| Token kedaluwarsa | Permintaan tetap diteruskan | Seharusnya `401` |
| Role tidak sesuai | Menghasilkan `401` meskipun pengguna sudah login | Seharusnya `403` |
| Role sesuai | Permintaan ditolak tanpa alasan | Permintaan dilanjutkan |

### 8.4 Hasil Peninjauan

Hasil peninjauan rancangan antarkelompok dicatat berdasarkan checklist berikut:

- [ ] Semua endpoint yang membutuhkan autentikasi memasang authentication middleware.
- [ ] Endpoint dengan pembatasan role memasang authorization middleware.
- [ ] Authentication middleware dijalankan sebelum authorization middleware.
- [ ] Token tidak tersedia menghasilkan `401 Unauthorized`.
- [ ] Token tidak valid menghasilkan `401 Unauthorized`.
- [ ] Token kedaluwarsa menghasilkan `401 Unauthorized`.
- [ ] Role yang tidak sesuai menghasilkan `403 Forbidden`.
- [ ] Password dan hash password tidak dikirim dalam response.
- [ ] Secret JWT tidak dibocorkan.
- [ ] Payload tidak memungkinkan pengguna menaikkan role sendiri.
- [ ] Pengguna tidak dapat mengakses data milik pengguna lain tanpa izin.

---

## 9. Kesimpulan

Berdasarkan aktivitas kelompok Pertemuan 10, dapat disimpulkan bahwa perlindungan endpoint merupakan bagian penting dalam menjaga keamanan Sistem Informasi Perpustakaan.

Penggunaan JWT memungkinkan sistem mengenali identitas pengguna melalui access token, sedangkan middleware authorization membatasi akses berdasarkan role.

Beberapa hal penting yang diperoleh dari aktivitas ini adalah:

1. Authentication digunakan untuk memastikan identitas pengguna melalui token yang valid.
2. Authorization digunakan untuk membatasi tindakan berdasarkan role pengguna.
3. Authentication middleware harus dipasang pada seluruh endpoint yang membutuhkan login.
4. Authorization middleware harus digunakan pada endpoint yang memiliki pembatasan hak akses.
5. HTTP `401 Unauthorized` digunakan untuk kondisi autentikasi yang gagal.
6. HTTP `403 Forbidden` digunakan ketika pengguna telah login tetapi tidak memiliki hak akses.
7. Payload API harus dirancang agar tidak membocorkan informasi sensitif.

Melalui pertukaran dan peninjauan rancangan antarkelompok, setiap kelompok dapat mengidentifikasi potensi celah keamanan, memperbaiki pemasangan middleware, dan memastikan pembatasan akses diterapkan secara tepat.

Dengan demikian, rancangan endpoint terlindungi diharapkan dapat meningkatkan keamanan dan keandalan Sistem Informasi Perpustakaan.