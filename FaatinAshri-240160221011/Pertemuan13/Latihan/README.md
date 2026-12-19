# Pertemuan 13 — Testing REST API

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Deskripsi
Proyek ini merupakan latihan pengujian REST API menggunakan Node.js, Express 5, TypeScript, dan modul bawaan Node.js yaitu `node:test` serta `node:assert/strict`.

Pengujian dilakukan untuk memastikan endpoint API berjalan sesuai harapan, validasi data berfungsi, dan respons error memiliki format yang konsisten.

## Teknologi
- Node.js 22.12+
- Express 5
- TypeScript
- node:test
- node:assert/strict

## Instalasi
Jalankan perintah berikut dari folder proyek:

```bash
npm install
```

## Menjalankan Pengujian

Menjalankan seluruh unit test dan integration test:

```bash
npm test
```

Memeriksa tipe data TypeScript:

```bash
npm run typecheck
```

## Hasil Pengujian

Pengujian telah dijalankan dengan hasil:

### 1. Unit Test
Pengujian validasi data buku dan filter, meliputi:
- Menerima data buku yang lengkap.
- Menghapus spasi di sekitar teks.
- Menggunakan stok nol sebagai nilai default.
- Mengumpulkan beberapa kesalahan validasi.
- Menolak stok negatif.
- Menolak body yang bukan objek.
- Memvalidasi filter `minStok`.
- Menolak judul berupa array.

### 2. Integration Test
Pengujian endpoint API, meliputi:
- `GET /health`
- `POST /api/buku`
- `GET /api/buku`
- `GET /api/buku/:id`
- `GET /tidak-ada`

Pengujian mencakup respons sukses, validasi input, data duplikat, JSON rusak, ID tidak valid, dan endpoint yang tidak ditemukan.

### 3. Ringkasan Hasil

| Pemeriksaan | Hasil |
|---|---|
| Total test | 20 |
| Test berhasil | 20 |
| Test gagal | 0 |
| Test suite | 7 |
| TypeScript typecheck | Berhasil |

**Kesimpulan:** Seluruh 20 pengujian berhasil dijalankan tanpa kegagalan. Pemeriksaan TypeScript juga selesai tanpa error.

## Struktur Proyek

```text
Latihan/
├── node_modules/
├── postman/
├── src/
├── tests/
│   ├── unit/
│   │   └── validasi.test.ts
│   └── integration/
│       └── buku.test.ts
├── app.ts
├── package-lock.json
├── package.json
├── README.md
├── server.ts
└── tsconfig.json
```

## Kesimpulan
Latihan Pertemuan 13 berhasil menerapkan unit testing dan integration testing pada REST API. Pengujian membantu memastikan endpoint, validasi data, serta penanganan error berjalan sesuai kontrak API.