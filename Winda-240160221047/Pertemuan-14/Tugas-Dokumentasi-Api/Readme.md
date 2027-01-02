# Tugas Dokumentasi API dan Demo Integrasi

**Mata Kuliah:** Pemrograman Backend  
**Nama:** Winda Nurhidayah  
**Kelas:** SI-VA  
**Pertemuan:** 14

## Deskripsi

Project ini merupakan REST API sederhana untuk mengelola data buku perpustakaan menggunakan Express dan TypeScript.

Project dilengkapi dokumentasi API menggunakan OpenAPI serta client sederhana untuk membaca dokumentasi, mengirim request, dan memeriksa status HTTP serta skema response.

## Teknologi

- Node.js
- TypeScript
- Express 5
- OpenAPI 3.1

## Cara Instalasi

Pastikan Node.js sudah terpasang.

Jalankan perintah berikut pada terminal di folder project:

```bash
npm install
```

## Cara Menjalankan Server

Jalankan perintah:

```bash
npm start
```

Server berjalan pada:

`http://localhost:3014`

## Dokumentasi API

Dokumentasi API dapat dibuka melalui browser:

`http://localhost:3014/docs`

Dokumen OpenAPI dalam format JSON dapat diakses melalui:

`http://localhost:3014/openapi.json`

## Daftar Endpoint

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa kondisi server |
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku berdasarkan ID |
| POST | `/api/buku` | Menambahkan buku baru |

## Format Response Error

Response error memiliki struktur yang mencakup:

- `success`: status keberhasilan request.
- `code`: kode error.
- `message`: pesan error.
- `details`: informasi tambahan jika tersedia.
- `requestId`: identitas unik request.

Kode error yang digunakan:

- `VALIDATION_ERROR`
- `NOT_FOUND`
- `CONFLICT`
- `INTERNAL`

## Cara Menjalankan Client

Pastikan server masih berjalan. Buka terminal baru pada folder project, kemudian jalankan:

```bash
npm run client
```

Client akan membaca dokumen OpenAPI, mengirim request ke endpoint `/health` dan `/api/buku`, memeriksa status HTTP, serta memvalidasi response berdasarkan skema sebelum menggunakan data.

## Pengujian

Jalankan pengujian dengan perintah:

```bash
npm test
```

Untuk memeriksa tipe data TypeScript:

```bash
npm run typecheck
```

Hasil pengujian project:

- 14 pengujian berhasil.
- 0 pengujian gagal.
- TypeScript berhasil diperiksa tanpa error.
- Client berhasil membaca dokumen OpenAPI dan memvalidasi dua response.

## Penutup

Project ini dibuat untuk memenuhi tugas dokumentasi API dan demo integrasi pada Pertemuan 14 mata kuliah Pemrograman Backend.