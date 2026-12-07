# Pertemuan 11 - Keamanan Backend dan API
**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Deskripsi Project

Project ini merupakan implementasi keamanan API pada Sistem Informasi Perpustakaan menggunakan Express.js 5, Prisma ORM 7, dan SQLite.

API menyediakan fitur pengelolaan data buku dengan lapisan keamanan berupa validasi input, query terparameterisasi melalui Prisma ORM, security header menggunakan Helmet, CORS selektif, rate limiting, batas ukuran body, dan error handler terpusat.

## Instalasi dan Menjalankan Project

Jalankan perintah berikut dari folder project:

```bash
npm install
```

Salin file konfigurasi:

```bash
cp .env.example .env
```

Jalankan migrasi database dan generate Prisma Client:

```bash
npx prisma migrate dev
npx prisma generate
```

Jalankan server:

```bash
npm run dev
```

Server berjalan pada:

`http://localhost:3011`

## Konfigurasi Environment

Konfigurasi disimpan dalam file `.env`.

```env
PORT=3011
DATABASE_URL="file:./prisma/dev.db"
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
RATE_LIMIT_WINDOW_MS=15000
RATE_LIMIT_MAX=20
POST_RATE_LIMIT_WINDOW_MS=10000
POST_RATE_LIMIT_MAX=3
```

File `.env` tidak disertakan ke repository. Gunakan `.env.example` sebagai contoh konfigurasi.

## Endpoint API

| Method | Endpoint | Fungsi | Respons |
|---|---|---|---|
| GET | `/health` | Memeriksa status server | 200 |
| GET | `/api/buku` | Menampilkan daftar buku | 200 |
| POST | `/api/buku` | Menambahkan buku | 201 |

Parameter pencarian GET:
- `judul`: mencari buku berdasarkan judul.
- `minStok`: memfilter buku berdasarkan stok minimum.

## Lapisan Keamanan

| Lapisan | Implementasi | Tujuan |
|---|---|---|
| Input validation | Middleware validasi query dan body | Memastikan input sesuai ketentuan |
| SQL Injection | Prisma ORM | Menggunakan query terparameterisasi |
| Security header | Helmet | Menambahkan HTTP security headers |
| CORS | Daftar `CORS_ORIGIN` | Membatasi origin yang diizinkan |
| Rate limiting umum | express-rate-limit | Maksimal 20 request per 15 detik |
| Rate limiting POST | express-rate-limit | Maksimal 3 request POST per 10 detik |
| Batas ukuran body | `express.json({ limit: "100kb" })` | Membatasi ukuran request body |
| Error handling | Error handler terpusat | Tidak membocorkan detail internal server |
| Request ID | UUID dan `X-Request-Id` | Membantu identifikasi request pada log |

## Pengujian Keamanan API

Pengujian dilakukan secara langsung terhadap server menggunakan file `test.ts`.

Pastikan server berjalan di terminal pertama:

```bash
npm run dev
```

Kemudian buka terminal kedua dan jalankan:

```bash
npm test
```

### Hasil Pengujian

**Hasil pengujian: 7/7 PASS**

| No. | Skenario Pengujian | Hasil |
|---|---|---|
| 1 | Security header aktif | PASS |
| 2 | Validasi query menolak input tidak valid | PASS |
| 3 | CORS menerima origin terdaftar | PASS |
| 4 | CORS tidak memberi izin origin asing | PASS |
| 5 | Validasi body menolak judul terlalu pendek | PASS |
| 6 | Batas ukuran body menolak payload terlalu besar | PASS |
| 7 | Rate limiting membatasi request POST berulang | PASS |

Seluruh skenario pengujian berhasil dijalankan dan menghasilkan respons sesuai ketentuan.

## Security Checklist

- [x] Validasi input pada query dan body.
- [x] Query database menggunakan Prisma ORM.
- [x] Menggunakan Helmet untuk security header.
- [x] CORS menggunakan daftar origin yang diizinkan.
- [x] Rate limiting pada seluruh API.
- [x] Rate limiting khusus endpoint POST buku.
- [x] Batas ukuran request body sebesar 100 KB.
- [x] Error handler tidak membocorkan detail internal.
- [x] File `.env` dikecualikan dari repository.

## Batasan Implementasi

Rate limiter menggunakan penyimpanan memori sehingga cocok untuk pengujian dan aplikasi satu proses. Untuk deployment dengan banyak instance, diperlukan penyimpanan bersama seperti Redis atau pembatasan tambahan pada API gateway.

Contoh ini berfokus pada keamanan API dan belum mencakup autentikasi serta otorisasi pengguna.

## Struktur Project

```text
Tugas Individu/
├── prisma/
│   ├── migrations/
│   ├── generated/
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   └── buku.controller.ts
│   ├── middleware/
│   │   ├── security.middleware.ts
│   │   └── validation.middleware.ts
│   ├── routes/
│   │   └── buku.routes.ts
│   └── service/
│       └── buku.service.ts
├── .env
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── package.json
├── package-lock.json
├── prisma.config.ts
├── server.ts
├── test.ts
├── tsconfig.json
└── README.md
```

## Kesimpulan

Implementasi keamanan API pada project Sistem Informasi Perpustakaan telah dilakukan dengan menerapkan validasi input, query terparameterisasi, Helmet, CORS selektif, rate limiting, batas ukuran body, dan error handler terpusat.

Berdasarkan pengujian yang telah dilakukan, seluruh 7 skenario pengujian berhasil dengan hasil 7/7 PASS.

