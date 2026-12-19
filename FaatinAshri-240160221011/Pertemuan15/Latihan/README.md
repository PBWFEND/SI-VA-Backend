# Pertemuan 15 — Deployment dan Finalisasi Project

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Deskripsi

Latihan ini membahas proses deployment dan finalisasi project backend API Perpustakaan. Fokus latihan adalah validasi konfigurasi environment, pemeriksaan kesiapan aplikasi, graceful shutdown, pengelolaan dependency produksi, serta konfigurasi Docker.

## Daftar Latihan

### 1. Menjalankan Preflight pada Environment Berbeda
- Menjalankan `npm run preflight` tanpa mengatur `NODE_ENV`.
- Hasil pengujian pada environment development berhasil dengan exit code 0.
- Menjalankan kembali preflight menggunakan `NODE_ENV=production`.
- Pengujian gagal dengan exit code 1 karena `DATABASE_URL` wajib diisi pada environment production.

### 2. Menghapus Folder dist
- Menghapus folder `dist/` menggunakan perintah `rm -rf dist`.
- Menjalankan `NODE_ENV=production npm run preflight`.
- Hasil pengujian menunjukkan `buildSiap: false`.
- Preflight juga menampilkan masalah `DATABASE_URL` yang belum diisi, sehingga pemeriksaan build belum dapat diuji secara terpisah.

### 3. Menguji Validasi PORT
- Menjalankan server menggunakan nilai `PORT=70000`.
- Aplikasi menolak nilai tersebut karena port harus berupa bilangan bulat dalam rentang 1 sampai 65535.
- Konfigurasi menampilkan pesan kesalahan bahwa nilai PORT tidak valid.

### 4. Menguji Graceful Shutdown dengan SIGTERM
- Menjalankan server menggunakan `npm start`.
- Mengidentifikasi proses server melalui perintah `ps aux`.
- Mengirim sinyal `SIGTERM` menggunakan perintah `kill -TERM`.
- Server menampilkan log `sinyal diterima` dan `server berhenti`.
- Pengujian menunjukkan bahwa mekanisme graceful shutdown berjalan dengan normal.

### 5. Menambahkan Variabel CORS_ORIGIN
- Menambahkan variabel `CORS_ORIGIN` pada fungsi `bacaKonfigurasi` di `src/config/env.ts`.
- Menambahkan nilai default `http://localhost:5173`.
- Menambahkan variabel `CORS_ORIGIN` pada file `.env.example`.
- Dokumentasi variabel konfigurasi direncanakan untuk dicantumkan pada README.

### 6. Menguji Docker dan Dependency Produksi
- Memeriksa ketersediaan Docker menggunakan perintah `docker --version` dan `docker info`.
- Pengujian Docker belum dapat dilakukan karena Docker tidak tersedia pada Terminal Mac.
- Menjalankan `npm prune --omit=dev` untuk menghapus dependency development.
- Hasil pengujian menunjukkan dependency seperti TypeScript dan `@types/node` terhapus, sedangkan Express tetap tersedia.
- Menjalankan kembali `npm install` untuk memulihkan dependency development.
- Mengubah `BATAS_TUTUP_MS` menjadi 1 ms untuk menguji batas waktu shutdown.
- Server berhasil berhenti normal ketika tidak terdapat request aktif.
- Batas shutdown yang terlalu singkat berisiko memutus request yang membutuhkan waktu lebih lama untuk selesai.

## Teknologi
- Node.js
- TypeScript
- Express.js
- npm
- Docker (belum diuji karena belum tersedia)

## Cara Menjalankan Project

Install dependencies:

```bash
npm install
```

Menjalankan server:

```bash
npm start
```

Menjalankan server development:

```bash
npm run start:dev
```

Menjalankan build:

```bash
npm run build
```

Menjalankan preflight:

```bash
npm run preflight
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

- Preflight development berhasil dengan exit code 0.
- Preflight production tanpa `DATABASE_URL` gagal dengan exit code 1.
- Validasi PORT berhasil menolak nilai 70000.
- Pengujian SIGTERM menunjukkan server dapat berhenti secara normal.
- Pengujian `npm prune --omit=dev` berhasil menghapus dependency development.
- Dependency berhasil dipulihkan menggunakan `npm install`.
- Build berhasil dijalankan tanpa error.
- Pengujian Docker belum dapat dilakukan karena Docker belum tersedia pada perangkat.
- Pengujian batas shutdown 1 ms berhasil saat tidak ada request aktif.