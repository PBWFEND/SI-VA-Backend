# AKTIVITAS KELOMPOK — PERTEMUAN 12

## PETA KEGAGALAN (FAILURE MAP) DOMAIN SISTEM INFORMASI AKADEMIK

---

### Identitas Kelompok

- **Kelompok:** 3
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Studi Kasus:** Sistem Informasi Akademik / Manajemen Data Mahasiswa
- **Anggota Kelompok:**
  - Devaldy Zikri S
  - Eka Bareeq Ibrahim
  - Faishal Rizky Fadhilah
  - Fauzan Zainul Arifin

---

## 1. Tujuan Aktivitas

Menyusun **peta kegagalan** untuk seluruh endpoint aktual pada domain **Sistem Informasi Akademik / Manajemen Data Mahasiswa** (berdasarkan source code P11). Setiap skenario kegagalan mencantumkan asal kegagalan (`Client` atau `Server`), status HTTP yang tepat, kode error yang konsisten, serta informasi log yang diperlukan untuk penelusuran.

---

## 2. Daftar Kode Error Standar P12

| Error Code          |   HTTP Status | Asal   | Arti                                                                                                   |
| ------------------- | ------------: | ------ | ------------------------------------------------------------------------------------------------------ |
| `VALIDATION_ERROR`  | `400` / `413` | Client | Input tidak valid, parameter ID salah, JSON rusak, atau ukuran payload melebihi batas                  |
| `UNAUTHORIZED`      |         `401` | Client | Belum login, header `Authorization` tidak ada/salah, token kosong/rusak/expired, atau kredensial salah |
| `FORBIDDEN`         |         `403` | Client | Sudah terautentikasi, tetapi role pengguna tidak memiliki izin                                         |
| `NOT_FOUND`         |         `404` | Client | Resource atau endpoint tidak ditemukan (termasuk Prisma `P2025`)                                       |
| `CONFLICT`          |         `409` | Client | Data unik sudah ada seperti NIM atau email (termasuk Prisma `P2002`)                                   |
| `TOO_MANY_REQUESTS` |         `429` | Client | Melebihi batas rate limiter                                                                            |
| `INTERNAL`          |         `500` | Server | Kegagalan internal tidak terduga (mis. koneksi database gagal atau bug pemrograman)                    |

---

## 3. Peta Kegagalan Endpoint Aktual

|  No | Endpoint                                    | Metode   | Skenario Kegagalan                                                                             | Asal Kegagalan |   HTTP Status | Error Code          | Log yang Diperlukan                                                                                                                |
| --: | ------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------- | -------------- | ------------: | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
|   1 | `/health`                                   | `GET`    | Server gagal merespons karena exception tak terduga                                            | Server         |         `500` | `INTERNAL`          | `level: error`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`, `stack`                                          |
|   2 | `/auth/register`                            | `POST`   | Request body bukan JSON object / JSON sintaks rusak                                            | Client         |         `400` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`                                                    |
|   3 | `/auth/register`                            | `POST`   | Payload melebihi batas ukuran (`> 10kb`)                                                       | Client         |         `413` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`                                                    |
|   4 | `/auth/register`                            | `POST`   | Field wajib (`nim`, `nama`, `email`, `password`, `role`) tidak valid / password `< 8` karakter | Client         |         `400` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code` _(tanpa nilai `password` atau `[REDACTED]`)_                    |
|   5 | `/auth/register`                            | `POST`   | `email` atau `nim` sudah terdaftar (service check / Prisma `P2002`)                            | Client         |         `409` | `CONFLICT`          | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`                                                    |
|   6 | `/auth/register`                            | `POST`   | Terlalu banyak percobaan registrasi (`authLimiter`)                                            | Client         |         `429` | `TOO_MANY_REQUESTS` | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|   7 | `/auth/register`                            | `POST`   | Koneksi database SQLite gagal saat insert                                                      | Server         |         `500` | `INTERNAL`          | `level: error`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`, `stack` _(tanpa password)_                       |
|   8 | `/auth/login`                               | `POST`   | JSON rusak atau `email` / `password` kosong                                                    | Client         |         `400` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|   9 | `/auth/login`                               | `POST`   | Email tidak terdaftar atau password salah                                                      | Client         |         `401` | `UNAUTHORIZED`      | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code` _(tanpa membocorkan apakah email ada dan tanpa nilai password)_ |
|  10 | `/auth/login`                               | `POST`   | Terlalu banyak percobaan login (brute force)                                                   | Client         |         `429` | `TOO_MANY_REQUESTS` | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  11 | `/auth/login`                               | `POST`   | Gagal menandatangani token atau database error                                                 | Server         |         `500` | `INTERNAL`          | `level: error`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`, `stack` _(tanpa secret/token)_                   |
|  12 | `/auth/me`                                  | `GET`    | Header `Authorization` tidak ada / format salah / token kosong                                 | Client         |         `401` | `UNAUTHORIZED`      | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code` _(header `authorization` direduksi `[REDACTED]`)_               |
|  13 | `/auth/me`                                  | `GET`    | Token tidak valid atau kedaluwarsa (`expired`)                                                 | Client         |         `401` | `UNAUTHORIZED`      | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`                                                    |
|  14 | `/mahasiswa` (dan `/api/mahasiswa`)         | `GET`    | Tidak terautentikasi / token tidak valid                                                       | Client         |         `401` | `UNAUTHORIZED`      | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  15 | `/mahasiswa` (dan `/api/mahasiswa`)         | `GET`    | Query `search` bukan string atau `> 100` karakter                                              | Client         |         `400` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  16 | `/mahasiswa` (dan `/api/mahasiswa`)         | `GET`    | Query database gagal                                                                           | Server         |         `500` | `INTERNAL`          | `level: error`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`, `stack`                                          |
|  17 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `GET`    | Tidak terautentikasi                                                                           | Client         |         `401` | `UNAUTHORIZED`      | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  18 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `GET`    | Parameter `id` bukan integer positif valid                                                     | Client         |         `400` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  19 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `GET`    | Mahasiswa dengan `id` tersebut tidak ada (Prisma `P2025` / `notFoundError`)                    | Client         |         `404` | `NOT_FOUND`         | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  20 | `/mahasiswa` (dan `/api/mahasiswa`)         | `POST`   | Role `MAHASISWA` mencoba menambah data                                                         | Client         |         `403` | `FORBIDDEN`         | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  21 | `/mahasiswa` (dan `/api/mahasiswa`)         | `POST`   | Body tidak valid (`nim`, `nama`, `prodi`, `angkatan`), JSON rusak, atau payload `> 10kb`       | Client         | `400` / `413` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  22 | `/mahasiswa` (dan `/api/mahasiswa`)         | `POST`   | `nim` sudah terdaftar (Prisma `P2002`)                                                         | Client         |         `409` | `CONFLICT`          | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`                                                    |
|  23 | `/mahasiswa` (dan `/api/mahasiswa`)         | `POST`   | Kesalahan database / internal server                                                           | Server         |         `500` | `INTERNAL`          | `level: error`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`, `stack`                                          |
|  24 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `PUT`    | Role `MAHASISWA` mencoba mengubah data                                                         | Client         |         `403` | `FORBIDDEN`         | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  25 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `PUT`    | Parameter `id` tidak valid / body tidak valid / JSON rusak                                     | Client         |         `400` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  26 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `PUT`    | Data mahasiswa tidak ditemukan (`P2025`)                                                       | Client         |         `404` | `NOT_FOUND`         | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  27 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `PUT`    | Perubahan `nim` bentrok dengan data lain (`P2002`)                                             | Client         |         `409` | `CONFLICT`          | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`, `errorName`                                                    |
|  28 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `DELETE` | Role selain `ADMIN` (`DOSEN`, `STAF`, `MAHASISWA`) mencoba menghapus                           | Client         |         `403` | `FORBIDDEN`         | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  29 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `DELETE` | Parameter `id` tidak valid                                                                     | Client         |         `400` | `VALIDATION_ERROR`  | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  30 | `/mahasiswa/:id` (dan `/api/mahasiswa/:id`) | `DELETE` | Data mahasiswa tidak ditemukan (`P2025`)                                                       | Client         |         `404` | `NOT_FOUND`         | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |
|  31 | `*` (semua path tak terdaftar)              | `ALL`    | Endpoint tidak ditemukan                                                                       | Client         |         `404` | `NOT_FOUND`         | `level: warn`, `requestId`, `method`, `path`, `statusCode`, `code`                                                                 |

---

## 4. Pembahasan Ketahanan Operasional

### 4.1 Mengapa Error Internal Tidak Boleh Dibocorkan kepada Client?

Error internal (seperti stack trace, struktur tabel/query Prisma, path direktori server, atau pesan driver SQLite) membantu penyerang memetakan teknologi, mencari celah SQL/path traversal, dan mengetahui logika internal sistem. Client hanya membutuhkan status HTTP yang akurat, kode error stabil, pesan umum yang aman, serta `requestId` untuk pelaporan.

### 4.2 Mengapa Error Perlu Kode yang Konsisten?

Pesan error (`message`) bisa berubah kapan saja (misalnya perbaikan redaksi bahasa atau lokalisasi). Kode error (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `FORBIDDEN`, `UNAUTHORIZED`, `INTERNAL`) bersifat stabil sehingga aplikasi frontend, mobile, maupun automated test dapat mengambil keputusan secara andal tanpa bergantung pada pencocokan teks pesan.

### 4.3 Informasi yang Harus Dicatat dalam Log

Setiap baris log JSON terstruktur minimal memuat:

- `waktu` (timestamp ISO-8601),
- `tingkat` (`debug`, `info`, `warn`, `error`),
- `pesan` ringkas kejadian,
- `requestId` (bila dalam konteks request),
- `method`, `path`, `status`, `durasiMs` (untuk log akses),
- `errorName` dan `stack` (khusus server error `5xx`).

Sebaliknya, nilai sensitif seperti `password`, `token`, `authorization`, `secret`, `cookie`, dan `katasandi` **wajib direduksi** menjadi `[REDACTED]`.

### 4.4 Bagaimana Request ID Membantu Penelusuran?

Setiap request diberi pengenal unik (UUID) melalui header `X-Request-Id` dan disimpan pada konteks request. Ketika pengguna melaporkan kegagalan dan menyertakan `requestId` dari response error, tim backend dapat mencari satu baris log akses (`info`) dan log error (`warn`/`error`) yang tepat menggunakan `requestId` tersebut untuk mengetahui endpoint, durasi, status HTTP, kode error, hingga stack trace penyebab masalah di sisi server.
