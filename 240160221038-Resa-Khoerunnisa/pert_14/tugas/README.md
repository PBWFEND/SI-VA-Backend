# Pertemuan 14 – Dokumentasi API dan Integrasi Client

## Identitas

- **Nama:** Resa Khoerunnisa
- **NIM:** 240160221038
- **Program Studi:** Sistem Informasi
- **Fakultas:** Teknologi Informasi
- **Universitas:** Universitas Sebelas April
- **Mata Kuliah:** Pemrograman Backend

## Deskripsi Proyek

Proyek ini merupakan pengembangan Sistem Informasi Manajemen Baloh Kopi Adhikari menggunakan Node.js, Express, TypeScript, dan Prisma. Pada pertemuan 14, proyek dikembangkan dengan menambahkan dokumentasi API menggunakan standar OpenAPI 3.1.0 serta API Client untuk membaca kontrak API dan melakukan pengujian request.

## Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- OpenAPI 3.1.0
- Fetch API

## Fitur yang Dikembangkan

1. Dokumentasi API menggunakan OpenAPI 3.1.0.
2. Endpoint `/openapi.json` untuk menampilkan kontrak API dalam format JSON.
3. Endpoint `/docs` untuk melihat dokumentasi API melalui browser.
4. Dokumentasi endpoint Menu, meliputi GET, POST, PATCH, dan DELETE.
5. Penggunaan reusable schemas dan `$ref` pada dokumentasi.
6. API Client untuk membaca kontrak OpenAPI dan mengirim request ke API.
7. Pemeriksaan status HTTP dan struktur response sebelum data digunakan.

## Daftar Endpoint

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/menu` | Menampilkan seluruh menu |
| GET | `/menu/:id` | Menampilkan menu berdasarkan ID |
| POST | `/menu` | Menambahkan menu |
| PATCH | `/menu/:id` | Mengubah data menu |
| DELETE | `/menu/:id` | Menghapus menu |
| GET | `/openapi.json` | Menampilkan kontrak OpenAPI |
| GET | `/docs` | Menampilkan dokumentasi API |

## Struktur Dokumentasi

```text
pert_14/
└── tugas/
    ├── docs/
    │   └── openapi.ts
    ├── src/
    │   ├── config/
    │   ├── controller/
    │   ├── errors/
    │   ├── logger/
    │   ├── middleware/
    │   ├── routes/
    │   ├── service/
    │   └── validation/
    ├── api-client.ts
    ├── app.ts
    ├── server.ts
    ├── client.ts
    ├── package.json
    └── README.md
```

## Cara Menjalankan Proyek

### 1. Install Dependencies

```bash
npm install
```

### 2. Menjalankan Server

```bash
npm run dev
```

Server berjalan pada alamat:

```text
http://localhost:3008
```

### 3. Membuka Dokumentasi API

Dokumentasi OpenAPI dapat diakses melalui browser:

```text
http://localhost:3008/docs
```

Kontrak OpenAPI dalam format JSON dapat diakses melalui:

```text
http://localhost:3008/openapi.json
```

### 4. Menjalankan API Client

Pastikan server sudah berjalan, kemudian buka terminal baru dan jalankan:

```bash
npm run client
```

API Client akan melakukan beberapa proses:
- Membaca kontrak OpenAPI.
- Memeriksa keberadaan endpoint dan dokumentasi status response.
- Mengirim request GET `/menu`.
- Mengirim request GET `/menu?nama=kopi`.
- Memeriksa status HTTP dan struktur response.

### 5. Menjalankan Pengujian

Menjalankan seluruh pengujian:

```bash
npm test
```

Memeriksa kesalahan TypeScript:

```bash
npm run typecheck
```

## Hasil Pengujian

Berdasarkan pengujian yang telah dilakukan:

- Pengujian otomatis berhasil dengan **24 test passed dan 0 failed**.
- Pemeriksaan TypeScript berhasil tanpa kesalahan.
- Dokumentasi `/docs` dan `/openapi.json` berhasil diakses.
- API Client berhasil membaca kontrak OpenAPI.
- Dua request API berhasil dengan status HTTP 200.
- Pemeriksaan struktur response berhasil dilakukan.

## Kesimpulan

Pada Pertemuan 14, proyek Sistem Informasi Manajemen Baloh Kopi Adhikari telah dilengkapi dengan dokumentasi API menggunakan OpenAPI 3.1.0 dan API Client. Dokumentasi membantu menjelaskan penggunaan endpoint, sedangkan API Client digunakan untuk memastikan request dan response API berjalan sesuai struktur yang diharapkan.