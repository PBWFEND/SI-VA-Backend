# Tugas Individu — Dokumentasi API dan Demo Integrasi

## Identitas

- Nama: Winda Nurhidayah
- NIM: 240160221047
- Kelas: SI-VA
- Mata Kuliah: Backend Development
- Pertemuan: 14

## Deskripsi

Tugas individu ini merupakan pengembangan dari project dokumentasi API pada Pertemuan 14. Pengembangan dilakukan dengan menambahkan atribut data, menyesuaikan dokumentasi OpenAPI, serta menambahkan pengujian untuk memastikan dokumentasi API sesuai dengan spesifikasi yang ditentukan.

## Pengembangan yang Dilakukan

1. Menambahkan atribut `penerbit` pada data buku sebagai atribut opsional.
2. Menambahkan atribut `penerbit` pada skema OpenAPI dan contoh request.
3. Menambahkan dokumentasi response status `429` dengan kode error `RATE_LIMIT_EXCEEDED`.
4. Menambahkan kode error `INTERNAL` pada skema response error.
5. Menambahkan batas maksimal 50 karakter pada judul buku di dokumentasi OpenAPI.
6. Menambahkan dokumentasi endpoint DELETE `/api/buku/{id}` dengan response `204` dan `404`.
7. Menambahkan pengujian unit untuk memastikan dokumentasi OpenAPI memuat spesifikasi tersebut.

## Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- OpenAPI 3.1
- npm

## Instalasi

Jalankan perintah berikut:

```bash
npm install
Menjalankan Aplikasi
Jalankan server:
npm start

Server berjalan pada:

http://localhost:3014
Dokumentasi API
Dokumentasi dapat diakses melalui:
- Halaman dokumentasi: http://localhost:3014/docs
- Dokumen OpenAPI JSON: http://localhost:3014/openapi.json
Pengujian
Menjalankan unit test:
npm test


Memeriksa TypeScript:
npm run typecheck


Menjalankan demo integrasi client:
npm run client


Pastikan server sudah aktif sebelum menjalankan demo integrasi client.
Hasil Pengujian
Pengujian	Hasil
Unit test	19 berhasil
Typecheck	Berhasil tanpa error
Membaca dokumen OpenAPI	Berhasil
GET /health	Berhasil
GET /api/buku	Berhasil
Validasi response	Berhasil
Demo integrasi client	Berhasil
Catatan
Dokumentasi endpoint DELETE dan response 429 merupakan penambahan pada spesifikasi OpenAPI dan belum diklaim sebagai fitur yang diimplementasikan pada server.
Kesimpulan
Tugas individu ini menghasilkan pengembangan dokumentasi API melalui penambahan atribut data, penyesuaian skema OpenAPI, dokumentasi response error, serta dokumentasi endpoint tambahan. Pengujian unit, pemeriksaan TypeScript, dan demo integrasi client berhasil dijalankan.