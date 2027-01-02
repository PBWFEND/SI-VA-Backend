# AKTIVITAS KELOMPOK — PERTEMUAN 14
## Dokumentasi API dan Demo Integrasi

**Anggota Kelompok 3:**
1. Nur Octaviani T.W
2. Muhammad Khotim
3. Winda Nurhidayah  

### 1. Deskripsi Aktivitas

Aktivitas kelompok ini bertujuan menyusun kontrak API untuk mini project menggunakan OpenAPI 3.1. Dokumentasi dibuat berdasarkan daftar endpoint yang telah digunakan pada test suite Pertemuan 13.

Setiap endpoint dilengkapi dengan ringkasan, parameter, request body, response, dan contoh penggunaan. Field yang digunakan secara berulang dikelompokkan ke dalam `components.schemas` agar dokumentasi lebih terstruktur dan mudah digunakan kembali.

### 2. Endpoint API

Endpoint yang didokumentasikan dalam project ini meliputi:

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa kondisi server |
| GET | `/api/buku` | Menampilkan seluruh data buku |
| GET | `/api/buku/{id}` | Menampilkan detail buku berdasarkan ID |
| POST | `/api/buku` | Menambahkan data buku |

### 3. Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- OpenAPI 3.1
- JSON
- npm

### 4. Dokumentasi OpenAPI

Dokumentasi API tersedia dalam dua bentuk:

- Halaman dokumentasi: `http://localhost:3014/docs`
- Dokumen OpenAPI JSON: `http://localhost:3014/openapi.json`

Dokumentasi mencakup informasi endpoint, parameter, request body, response, contoh data, serta skema error yang digunakan dalam API.

### 5. Skema Response Error

Project menggunakan format response error yang memiliki informasi berikut:

| Field | Keterangan |
|---|---|
| success | Status keberhasilan request |
| code | Kode error |
| message | Pesan kesalahan |
| details | Informasi tambahan mengenai kesalahan |
| requestId | Identitas unik request |

Kode error yang didokumentasikan meliputi `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, dan `INTERNAL`.

### 6. Menjalankan Project

Instalasi dependency dilakukan dengan perintah `npm install`.

Untuk menjalankan server, gunakan perintah `npm start`.

Server berjalan pada alamat `http://localhost:3014`.

### 7. Demo Integrasi Client

Demo integrasi dilakukan dengan menjalankan client sederhana yang membaca dokumen OpenAPI dan menggunakan informasi di dalamnya untuk mengakses API.

Untuk menjalankan client, gunakan perintah `npm run client` pada terminal kedua setelah server aktif.

Client melakukan pengujian terhadap endpoint `/health` dan `/api/buku`, kemudian memeriksa status response serta kesesuaian struktur data dengan dokumentasi OpenAPI.

### 8. Hasil Pengujian

Berdasarkan pengujian yang telah dilakukan, diperoleh hasil sebagai berikut:

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Membaca dokumen OpenAPI | Berhasil |
| 2 | Mengakses endpoint `/health` | Berhasil |
| 3 | Mengakses endpoint `/api/buku` | Berhasil |
| 4 | Memeriksa status response | Berhasil |
| 5 | Memeriksa struktur response | Berhasil |
| 6 | Menjalankan demo integrasi client | Berhasil |
| 7 | Unit test | 14 test berhasil |
| 8 | TypeScript typecheck | Berhasil tanpa error |

### 9. Evaluasi Dokumentasi API

Dokumentasi OpenAPI digunakan sebagai acuan dalam pembuatan client sederhana tanpa harus membaca implementasi kode server secara langsung.

Dari proses integrasi, dokumentasi membantu menjelaskan alamat endpoint, metode HTTP, bentuk data yang dikirim, dan struktur response yang diterima. Penggunaan skema bersama melalui `components.schemas` juga membuat dokumentasi lebih konsisten.

### 10. Kesimpulan

Melalui aktivitas kelompok ini, kontrak API berhasil disusun menggunakan OpenAPI 3.1 berdasarkan endpoint pada mini project. Dokumentasi telah dilengkapi dengan parameter, request body, response, contoh data, dan skema error.

Demo integrasi client juga berhasil dijalankan untuk membaca dokumentasi dan mengakses endpoint yang tersedia. Dengan adanya dokumentasi OpenAPI, proses pengembangan dan integrasi API menjadi lebih terarah karena client memiliki acuan yang jelas dalam berkomunikasi dengan server.