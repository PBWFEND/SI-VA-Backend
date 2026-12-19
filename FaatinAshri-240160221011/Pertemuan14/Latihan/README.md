# Pertemuan 14 — Dokumentasi API dan Integrasi Client

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Deskripsi

Latihan ini membahas pengembangan dan dokumentasi REST API menggunakan OpenAPI 3.1.0. Fokus latihan adalah perubahan skema, dokumentasi response, validasi, serta pengujian client.

## Daftar Latihan

### 1. Menambahkan Field Penerbit
- Menambahkan field `penerbit` sebagai properti opsional pada skema `Buku` dan `BukuBaru`.
- Memperbarui validasi data buku.
- Memperbarui contoh data pada dokumentasi OpenAPI.

### 2. Menambahkan Response 429
- Menambahkan dokumentasi status HTTP `429` pada endpoint `POST /api/buku`.
- Status ini digunakan sebagai contoh pembatasan jumlah request (rate limiting).
- Endpoint belum mengimplementasikan rate limiting.

### 3. Mengubah Contoh ResponsError
- Mengubah nilai `code` pada contoh `ResponsError` menjadi `INTERNAL`.
- Menjalankan pengujian untuk memastikan nilai tersebut tetap diterima oleh skema.

### 4. Mengubah Batas Panjang Judul
- Mengubah nilai `maxLength` judul pada dokumentasi menjadi 50.
- Menjalankan pengujian dan mengamati bahwa seluruh pengujian tetap berhasil.

### 5. Menjalankan Client Dua Kali
- Menjalankan `npm run client` sebanyak dua kali.
- Percobaan pertama berhasil menjalankan seluruh proses.
- Percobaan kedua mengalami kegagalan karena response tidak sesuai dengan skema `ResponsBuku`.
- Hal ini kemungkinan berkaitan dengan perubahan kondisi data setelah percobaan pertama.

### 6. Menambahkan Dokumentasi DELETE
- Menambahkan dokumentasi endpoint `DELETE /api/buku/{id}`.
- Menambahkan response `204` untuk penghapusan berhasil.
- Menambahkan response `404` untuk data buku yang tidak ditemukan.
- Endpoint hanya didokumentasikan dan belum diimplementasikan.

## Teknologi
- Node.js
- TypeScript
- OpenAPI 3.1.0

## Cara Menjalankan Project

Install dependencies:

```bash
npm install
```

Menjalankan server:

```bash
npm start
```

Menjalankan client pada terminal lain:

```bash
npm run client
```

Menjalankan typecheck:

```bash
npm run typecheck
```

Menjalankan pengujian:

```bash
npm test
```

## Hasil Pengujian

- TypeScript typecheck berhasil tanpa error.
- Total pengujian: 24.
- Pengujian berhasil: 24.
- Pengujian gagal: 0.
