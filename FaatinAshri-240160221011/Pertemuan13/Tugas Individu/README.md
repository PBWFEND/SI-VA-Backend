# Pertemuan 13 — Testing REST API Sistem Informasi Perpustakaan

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

### Deskripsi
Tugas ini mengimplementasikan pengujian otomatis REST API pada aplikasi Sistem Informasi Perpustakaan. Pengujian menggunakan Node.js Test Runner (`node:test`) dan `node:assert/strict` untuk memeriksa keberhasilan endpoint, validasi input, kontrak response error, dan konsistensi hasil pengujian.

### Teknologi
- Node.js
- TypeScript
- Express 5
- Prisma ORM
- SQLite
- Node.js Test Runner

### Endpoint yang Diuji

| Endpoint | Pengujian |
|---|---|
| GET `/api/buku` | Daftar buku berhasil, minStok tidak valid, query judul ganda |
| GET `/api/buku/:id` | Detail berhasil, ID bukan angka, buku tidak ditemukan |
| POST `/api/buku` | Tambah buku berhasil, judul kosong, stok negatif |

### Pengujian Tambahan
1. **Response contract:** Memastikan response error memiliki `success`, `code`, `message`, dan `requestId`.
2. **Repeatability:** Memastikan dua request daftar buku menghasilkan response yang konsisten.

### Cara Menjalankan

Install dependency:

```bash
npm install
```

Buat file `.env` dengan konfigurasi database SQLite, lalu jalankan migrasi:

```bash
npm run prisma:migrate
```

Jalankan pengujian:

```bash
npm test
```

Jalankan pemeriksaan TypeScript:

```bash
npm run typecheck
```

### Hasil Pengujian

Pengujian dijalankan dua kali dengan hasil yang sama.

| Keterangan | Hasil |
|---|---:|
| Total pengujian | 11 |
| Berhasil | 11 |
| Gagal | 0 |
| Dibatalkan | 0 |

Pemeriksaan TypeScript (`npm run typecheck`) juga berhasil tanpa error.

### Struktur Folder

```text
Tugas Individu/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── generated/
├── src/
│   ├── controller/
│   ├── errors/
│   ├── logger/
│   ├── middleware/
│   ├── routes/
│   └── service/
├── tests/
│   └── api.test.ts
├── .env
├── .gitignore
├── app.ts
├── client.ts
├── package.json
├── prisma.config.ts
├── server.ts
└── README.md
```
