# Pertemuan 14 — Tugas Dokumentasi API dan Demo Integrasi
**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Deskripsi

Project ini merupakan mini project REST API pengelolaan data buku menggunakan Node.js, TypeScript, dan OpenAPI 3.1.0.

Dokumentasi API digunakan sebagai kontrak komunikasi antara server dan client. Client membaca dokumen OpenAPI, mengirim request, serta memeriksa status dan skema response sebelum menggunakan data.

## Dokumentasi API

- Versi OpenAPI: 3.1.0
- Jumlah path: 5
- Dokumentasi interaktif: http://localhost:3014/docs
- Dokumen OpenAPI JSON: http://localhost:3014/openapi.json

## Cakupan Dokumentasi

Dokumentasi mencakup endpoint utama pengelolaan buku, parameter, request body, dan response yang relevan.

Skema error memuat kode error dan pengenal request (`requestId`).

## Cara Menjalankan Project

### 1. Install dependencies

```bash
npm install
```

### 2. Menjalankan test

```bash
npm test
```

Hasil: 24 test berhasil dan 0 test gagal.

### 3. Menjalankan typecheck

```bash
npm run typecheck
```

Hasil: berhasil tanpa error TypeScript.

### 4. Menjalankan server

```bash
npm start
```

Server dijalankan pada alamat lokal yang dikonfigurasi project.

### 5. Melihat dokumentasi API

Buka alamat berikut pada browser:

- http://localhost:3014/docs
- http://localhost:3014/openapi.json

### 6. Menjalankan client

Buka terminal baru pada folder project, kemudian jalankan:

```bash
npm run client
```

## Hasil Demo Integrasi Client

Client berhasil membaca dokumen OpenAPI dan menjalankan request berikut:

| Proses | Hasil |
|---|---|
| Membaca kontrak OpenAPI | 3.1.0, 5 path |
| Kesehatan server | Status 200 |
| Membuat buku | Status 201 |
| Melihat daftar buku | Status 200 |
| Melihat detail buku | Status 200 |
| Validasi request tidak valid | Status 400 |
| Contoh skema benar | true |
| Contoh skema salah | false |

Client memeriksa status dan kesesuaian skema response sebelum menggunakan data.

## Hasil Pengujian

- Total test: 24
- Test berhasil: 24
- Test gagal: 0
- Typecheck: berhasil tanpa error
- Demo client: berhasil

## Kesimpulan

Dokumentasi OpenAPI telah digunakan sebagai kontrak API antara server dan client. Client berhasil membaca dokumentasi, mengirim beberapa request, serta memeriksa status dan skema response. Dengan demikian, dokumentasi dan demo integrasi telah dijalankan sesuai cakupan tugas.
