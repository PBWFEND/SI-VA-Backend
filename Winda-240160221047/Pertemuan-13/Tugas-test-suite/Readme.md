# Tugas Test Suite – Pertemuan 13

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Pemrograman Backend

## Deskripsi

Project ini merupakan pengujian integrasi REST API Perpustakaan sederhana. Pengujian dilakukan untuk memastikan setiap endpoint dapat berjalan sesuai dengan fungsinya dan memberikan respons yang sesuai.

## Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Node.js Test Runner (`node:test`)
- Postman

## Endpoint yang Diuji

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |

## Struktur Project

```text
tugas-test-suite/
├── postman/
│   ├── perpustakaan.postman_collection.json
│   └── perpustakaan.postman_environment.json
├── src/
│   ├── controllers/
│   │   └── buku.controller.ts
│   ├── routes/
│   │   └── buku.routes.ts
│   ├── services/
│   │   └── buku.service.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   └── integration/
│       └── buku.test.ts
├── .gitignore
├── package.json
├── package-lock.json
├── Readme.md
└── tsconfig.json
```

## Pengujian

Pengujian dilakukan menggunakan fitur test bawaan Node.js (`node:test`).

Jumlah pengujian sebanyak 10 kasus, terdiri dari:

- 3 kasus positif.
- 6 kasus negatif.
- 1 pengujian response contract untuk memastikan format respons error sesuai ketentuan.

Pengujian dijalankan sebanyak dua kali secara terpisah dengan hasil yang sama.

Selain menggunakan test runner Node.js, pengujian endpoint juga dilakukan secara manual menggunakan Postman.

## Cara Menjalankan Project

1. Buka terminal pada folder project.
2. Jalankan perintah `npm install`.
3. Jalankan server dengan perintah `npm start`.
4. Untuk menjalankan pengujian, gunakan perintah `npm test`.
5. Untuk memeriksa kesalahan tipe data TypeScript, jalankan `npm run typecheck`.

## Hasil Pengujian Terakhir

- Total test: 10
- Berhasil: 10
- Gagal: 0
- TypeScript typecheck: berhasil tanpa error.

**Status: Semua pengujian berhasil dijalankan.**