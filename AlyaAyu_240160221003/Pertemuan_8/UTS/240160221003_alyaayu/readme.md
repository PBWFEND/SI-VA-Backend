# Sistem Informasi Perpustakaan

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003

## 1. Deskripsi Proyek

Sistem Informasi Perpustakaan merupakan aplikasi REST API yang digunakan untuk mengelola data perpustakaan. Aplikasi ini dikembangkan menggunakan Node.js, Express.js, Prisma ORM, dan database SQLite.

Proyek ini dibuat untuk menerapkan konsep pengembangan REST API dengan pengelolaan data buku dan anggota perpustakaan.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- Prisma ORM
- SQLite
- TypeScript

## 3. Fitur

- Pengelolaan data buku (`/buku`).
- Pengelolaan data anggota (`/anggota`).
- Pemeriksaan status API dan koneksi database (`GET /api/health`).
- Menampilkan data melalui REST API.
- Menambahkan data.
- Memperbarui data secara parsial (`PATCH`).
- Menghapus data.
- Menggunakan Prisma ORM untuk mengakses database.

## 4. Daftar Endpoint

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/` | Informasi status server API |
| GET | `/api/health` | Pemeriksaan kesehatan API dan koneksi database |
| GET | `/buku` | Menampilkan seluruh data buku |
| GET | `/buku/:id` | Menampilkan detail buku berdasarkan ID |
| POST | `/buku` | Menambahkan data buku |
| PATCH | `/buku/:id` | Memperbarui sebagian data buku |
| DELETE | `/buku/:id` | Menghapus data buku |
| GET | `/anggota` | Menampilkan seluruh data anggota |
| GET | `/anggota/:id` | Menampilkan detail anggota berdasarkan ID |
| POST | `/anggota` | Menambahkan data anggota |
| PATCH | `/anggota/:id` | Memperbarui sebagian data anggota |
| DELETE | `/anggota/:id` | Menghapus data anggota |

## 5. Struktur Proyek

```text
240160221003_alyaayu/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── screenshot/
├── src/
│   ├── controller/
│   │   ├── anggota.controller.ts
│   │   └── buku.controller.ts
│   ├── routes/
│   │   ├── anggota.routes.ts
│   │   └── buku.routes.ts
│   └── service/
│       ├── anggota.service.ts
│       └── buku.service.ts
├── app.ts
├── client.ts
├── server.ts
├── package.json
├── prisma.config.ts
├── tsconfig.json
├── .env.example
└── readme.md
```

## 6. Instalasi dan Menjalankan Proyek

1. Clone atau buka folder proyek.
2. Instal dependencies:

```bash
npm install
```

3. Buat file `.env` berdasarkan `.env.example`.
4. Jalankan migrasi database sesuai konfigurasi Prisma:

```bash
npx prisma migrate dev
npx prisma generate
```

5. Jalankan aplikasi:

```bash
npm run start
```

## 7. Database

Database menggunakan SQLite dengan Prisma ORM sebagai penghubung antara aplikasi dan database.

Data utama yang dikelola dalam endpoint aplikasi ini meliputi data buku (`Buku`) dan anggota (`Anggota`).

## 8. Tujuan

Proyek ini bertujuan untuk memahami penerapan REST API, penggunaan Prisma ORM, pengelolaan database, serta pemisahan kode menggunakan struktur routes, controller, dan service.