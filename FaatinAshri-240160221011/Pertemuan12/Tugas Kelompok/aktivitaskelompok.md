# AKTIVITAS KELOMPOK — PERTEMUAN 12
## Peta Kegagalan API Sistem Informasi Perpustakaan

## Anggota Kelompok 6

1. Dadika Yudiana — 240160221006
2. Faatin Ashri Widiatin — 240160221011
3. Marsya Nurdrianti — 240160221022

## 1. Tujuan

Aktivitas ini bertujuan menyusun peta kegagalan (*failure map*) untuk API Sistem Informasi Perpustakaan. Peta kegagalan digunakan untuk mengidentifikasi kemungkinan kesalahan pada setiap endpoint, menentukan status HTTP dan kode error yang sesuai, serta mencatat informasi yang diperlukan dalam log server.

Kegagalan dibedakan menjadi dua kategori:

- **Client Error:** Kesalahan yang berasal dari request atau tindakan pengguna, seperti input tidak valid, belum login, dan tidak memiliki hak akses.
- **Server Error:** Kesalahan yang berasal dari sisi server, seperti kegagalan database atau kesalahan internal aplikasi.

## 2. Standar Kode Error

Kelompok 6 menggunakan standar kode error berikut agar setiap endpoint memberikan respons yang konsisten.

| Kode Error | HTTP Status | Keterangan |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Input atau format request tidak valid. |
| `UNAUTHORIZED` | 401 | Pengguna belum login atau token tidak valid. |
| `FORBIDDEN` | 403 | Pengguna tidak memiliki hak akses. |
| `NOT_FOUND` | 404 | Data atau endpoint tidak ditemukan. |
| `CONFLICT` | 409 | Terjadi konflik data, misalnya data duplikat. |
| `PAYLOAD_TOO_LARGE` | 413 | Ukuran request body melebihi batas. |
| `RATE_LIMITED` | 429 | Jumlah request melebihi batas yang ditentukan. |
| `INTERNAL_ERROR` | 500 | Terjadi kesalahan internal server. |
| `SERVICE_UNAVAILABLE` | 503 | Layanan atau database sementara tidak tersedia. |

## 3. Peta Kegagalan Setiap Endpoint

### A. Endpoint Health Check

**Endpoint:** `GET /health`

| Kemungkinan Kegagalan | Asal | HTTP Status | Kode Error | Informasi Log |
|---|---|---:|---|---|
| Endpoint tidak ditemukan | Client | 404 | `NOT_FOUND` | Request ID, method, path, status. |
| Server mengalami kesalahan internal saat memeriksa status layanan | Server | 500 | `INTERNAL_ERROR` | Request ID, pesan error internal, status, durasi. |
| Layanan sementara tidak tersedia | Server | 503 | `SERVICE_UNAVAILABLE` | Request ID, komponen layanan yang bermasalah, status. |
| Request terlalu sering | Client | 429 | `RATE_LIMITED` | Request ID, IP atau identitas yang diperlukan sesuai kebijakan, path, status. |

**Keterangan:** Endpoint health check digunakan untuk mengetahui apakah layanan API berjalan dengan baik.

### B. Endpoint Daftar dan Pencarian Buku

**Endpoint:** `GET /api/buku`

| Kemungkinan Kegagalan | Asal | HTTP Status | Kode Error | Informasi Log |
|---|---|---:|---|---|
| Parameter pencarian tidak sesuai format | Client | 400 | `VALIDATION_ERROR` | Request ID, parameter yang tidak valid, path. |
| Request melebihi batas rate limit | Client | 429 | `RATE_LIMITED` | Request ID, path, status, durasi. |
| Database gagal diakses | Server | 500 | `INTERNAL_ERROR` | Request ID, jenis operasi database, pesan error internal. |
| Database sementara tidak tersedia | Server | 503 | `SERVICE_UNAVAILABLE` | Request ID, komponen database, status. |

**Keterangan:** Input pencarian yang mengandung karakter khusus atau pola SQL tidak boleh diperlakukan sebagai perintah SQL. Prisma ORM digunakan untuk memproses query secara terstruktur.

### C. Endpoint Menambahkan Buku

**Endpoint:** `POST /api/buku`

| Kemungkinan Kegagalan | Asal | HTTP Status | Kode Error | Informasi Log |
|---|---|---:|---|---|
| Judul atau penulis kosong | Client | 400 | `VALIDATION_ERROR` | Request ID, nama field yang tidak valid, status. |
| Stok bernilai negatif atau bukan bilangan bulat | Client | 400 | `VALIDATION_ERROR` | Request ID, field yang gagal divalidasi, status. |
| Pengguna belum login atau token tidak valid | Client | 401 | `UNAUTHORIZED` | Request ID, path, status, alasan autentikasi secara umum. |
| Mahasiswa mencoba menambahkan buku | Client | 403 | `FORBIDDEN` | Request ID, identitas pengguna jika tersedia, role, path. |
| Data buku melanggar aturan unik | Client | 409 | `CONFLICT` | Request ID, jenis konflik data, path. |
| Ukuran request body melebihi 100 KB | Client | 413 | `PAYLOAD_TOO_LARGE` | Request ID, ukuran payload, batas ukuran, status. |
| Database gagal menyimpan data | Server | 500 | `INTERNAL_ERROR` | Request ID, operasi database, pesan error internal. |

**Keterangan:** Penambahan buku hanya diperbolehkan bagi staf dan admin. Validasi input dilakukan sebelum data disimpan ke database.

### D. Endpoint Pengajuan Peminjaman

**Endpoint:** `POST /api/peminjaman`

| Kemungkinan Kegagalan | Asal | HTTP Status | Kode Error | Informasi Log |
|---|---|---:|---|---|
| Data buku atau peminjaman tidak valid | Client | 400 | `VALIDATION_ERROR` | Request ID, field yang gagal divalidasi, path. |
| Pengguna belum login atau token tidak valid | Client | 401 | `UNAUTHORIZED` | Request ID, path, status, alasan autentikasi secara umum. |
| Pengguna mencoba menggunakan identitas orang lain | Client | 403 | `FORBIDDEN` | Request ID, identitas pengguna terverifikasi, path. |
| Buku yang diminta tidak ditemukan | Client | 404 | `NOT_FOUND` | Request ID, ID buku yang dicari, path. |
| Transaksi bertentangan dengan aturan peminjaman | Client | 409 | `CONFLICT` | Request ID, jenis konflik transaksi, path. |
| Request terlalu sering | Client | 429 | `RATE_LIMITED` | Request ID, path, status, durasi. |
| Database gagal menyimpan transaksi | Server | 500 | `INTERNAL_ERROR` | Request ID, operasi transaksi, pesan error internal. |
| Database sementara tidak tersedia | Server | 503 | `SERVICE_UNAVAILABLE` | Request ID, komponen database, status. |

**Keterangan:** Identitas peminjam harus diambil dari JWT yang telah diverifikasi (`req.user.id`), bukan dari `userId` yang dikirim melalui request body.

---

## 4. Kegagalan Umum pada Seluruh Endpoint

Selain kegagalan yang khusus terjadi pada endpoint tertentu, terdapat beberapa kondisi yang dapat memengaruhi seluruh API.

| Kemungkinan Kegagalan | Asal | HTTP Status | Kode Error | Informasi Log |
|---|---|---:|---|---|
| Request body berupa JSON tidak valid | Client | 400 | `VALIDATION_ERROR` | Request ID, path, jenis kesalahan parsing. |
| Request body melebihi batas ukuran | Client | 413 | `PAYLOAD_TOO_LARGE` | Request ID, ukuran payload, path. |
| Request melewati batas rate limit | Client | 429 | `RATE_LIMITED` | Request ID, path, status, durasi. |
| Endpoint tidak tersedia | Client | 404 | `NOT_FOUND` | Request ID, method, path, status. |
| Kesalahan tidak terduga pada aplikasi | Server | 500 | `INTERNAL_ERROR` | Request ID, nama error, stack trace pada log internal. |
| Database tidak dapat digunakan sementara | Server | 503 | `SERVICE_UNAVAILABLE` | Request ID, komponen yang gagal, pesan internal. |

**Catatan CORS:** Origin yang tidak diizinkan tidak memperoleh header `Access-Control-Allow-Origin`. CORS merupakan mekanisme pembatasan akses lintas origin pada browser, bukan pengganti autentikasi atau otorisasi API.

## 5. Standar Isi Log

Setiap request harus dapat dilacak menggunakan `X-Request-Id`. Informasi log disesuaikan dengan jenis kegagalan.

Informasi log yang perlu dicatat:

| Field Log | Keterangan |
|---|---|
| `timestamp` | Waktu kejadian. |
| `level` | Tingkat log, seperti `info`, `warn`, atau `error`. |
| `requestId` | Identitas unik request. |
| `method` | HTTP method yang digunakan. |
| `path` | Endpoint yang diakses. |
| `statusCode` | Status HTTP response. |
| `errorCode` | Kode error apabila terjadi kegagalan. |
| `durationMs` | Durasi pemrosesan request. |
| `userId` | Identitas pengguna terverifikasi jika tersedia dan diperlukan. |
| `message` | Keterangan singkat kejadian. |

### Aturan Pencatatan Log

1. Request normal dicatat menggunakan level `info`.
2. Kesalahan dari client (4xx) dicatat menggunakan level `warn`.
3. Kesalahan dari server (5xx) dicatat menggunakan level `error`.
4. Setiap error harus memiliki `requestId` agar mudah ditelusuri.
5. Stack trace hanya disimpan pada log internal server dan tidak dikirim kepada client.
6. Password, token JWT, dan informasi rahasia lainnya tidak boleh ditulis ke log.
7. Isi log harus cukup untuk membantu proses pemeriksaan tanpa membocorkan data sensitif.

## 6. Konsistensi Response API

Seluruh endpoint menggunakan pola response yang konsisten.

**Contoh response ketika terjadi kesalahan validasi:**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Data yang dikirim tidak valid",
  "requestId": "uuid-request"
}
```

**Contoh response ketika terjadi kesalahan internal server:**

```json
{
  "success": false,
  "code": "INTERNAL_ERROR",
  "message": "Terjadi kesalahan pada server",
  "requestId": "uuid-request"
}
```

Pesan yang diterima client harus bersifat umum dan tidak menampilkan informasi sensitif, stack trace, konfigurasi, maupun detail database.

## 7. Kesimpulan

Berdasarkan aktivitas kelompok Pertemuan 12, Kelompok 6 menyusun peta kegagalan API Sistem Informasi Perpustakaan yang mencakup endpoint health check, daftar dan pencarian buku, penambahan buku, serta pengajuan peminjaman. Setiap kemungkinan kegagalan dikelompokkan berdasarkan sumbernya, yaitu client dan server. Penentuan status HTTP, kode error, serta informasi log dibuat secara konsisten agar proses penanganan kesalahan lebih mudah dilakukan.

Dengan adanya peta kegagalan ini, pengembang dapat mengetahui penyebab kesalahan, melacak request melalui `X-Request-Id`, dan memastikan API memberikan respons yang tepat tanpa membocorkan informasi internal sistem.
