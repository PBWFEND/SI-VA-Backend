# Pertemuan 15 — Tugas Finalisasi dan Deployment

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Deskripsi

Tugas Individu ini membahas finalisasi dan persiapan deployment project backend API Perpustakaan agar dapat dijalankan pada lingkungan production. Kegiatan meliputi instalasi dependency, pengujian aplikasi, pemeriksaan TypeScript, build project, validasi konfigurasi environment, serta pengujian graceful shutdown menggunakan SIGTERM.

Selain itu, dilakukan pemeriksaan file pendukung deployment seperti `.env.example`, `.gitignore`, `.dockerignore`, Dockerfile, dan `compose.yaml`.

## Daftar Pengujian

### 1. Instalasi Dependencies
- Menjalankan perintah `npm install`.
- Instalasi berhasil dengan 78 packages ditambahkan.
- Hasil audit menunjukkan 0 vulnerabilities.

### 2. Pengujian Unit dan Integrasi
- Menjalankan perintah `npm test`.
- Total pengujian sebanyak 24 test.
- Seluruh 24 test berhasil.
- Tidak terdapat test yang gagal.

### 3. Pemeriksaan TypeScript
- Menjalankan perintah `npm run typecheck`.
- Pada pengujian pertama ditemukan error karena properti `corsOrigin` belum terdapat pada konfigurasi pengujian.
- Memperbaiki konfigurasi pada `tests/unit/kesiapan.test.ts`.
- Menjalankan ulang typecheck dan berhasil tanpa error.

### 4. Build Project
- Menjalankan perintah `npm run build`.
- Proses kompilasi TypeScript berhasil.
- File `dist/server.js` berhasil terbentuk.

### 5. Pengujian Preflight Development
- Menjalankan `npm run preflight`.
- Environment menggunakan `development`.
- Port menggunakan 3015.
- Nilai `buildSiap` adalah true.
- Tidak ditemukan masalah konfigurasi.
- Preflight berhasil dengan exit code 0.

### 6. Pengujian Preflight Production
- Menjalankan preflight menggunakan `NODE_ENV=production` tanpa DATABASE_URL.
- Pengujian gagal dengan exit code 1 karena DATABASE_URL wajib diisi.
- Menjalankan kembali dengan `DATABASE_URL=file:./data/prod.db`.
- Konfigurasi production berhasil divalidasi.
- Nilai `buildSiap` adalah true dan tidak ditemukan masalah.
- Preflight berhasil dengan exit code 0.

### 7. Pengujian Server dan SIGTERM
- Menjalankan server menggunakan `npm start`.
- Server berhasil berjalan dari file `dist/server.js` pada port 3015.
- Mengidentifikasi proses server menggunakan `ps aux | grep '[n]ode dist/server.js'`.
- Mengirim sinyal penghentian menggunakan `kill -TERM`.
- Server mencatat log `sinyal diterima` dengan sinyal `SIGTERM`.
- Server kemudian mencatat log `server berhenti`.
- Pengujian menunjukkan mekanisme graceful shutdown berjalan normal.

### 8. Pemeriksaan File Pendukung Deployment
- Memastikan file `.env.example` tersedia dan memuat variabel konfigurasi aplikasi.
- Membuat file `.gitignore` untuk mengecualikan dependency, hasil build, environment lokal, dan database.
- Membuat file `.dockerignore` untuk mengecualikan file yang tidak diperlukan dalam Docker build.
- Memeriksa Dockerfile yang menggunakan multi-stage build.
- Memeriksa `compose.yaml` yang memuat konfigurasi environment, port, volume, healthcheck, dan waktu penghentian container.
- Menambahkan `CORS_ORIGIN` pada konfigurasi environment Compose.

### 9. Pemeriksaan Docker
- Docker belum dapat diuji karena aplikasi Docker tidak tersedia pada perangkat.
- Oleh karena itu, `docker build`, `docker run`, dan `docker compose config` belum dijalankan.

## Teknologi

- Node.js
- TypeScript
- Express.js
- npm
- Docker dan Docker Compose (konfigurasi disiapkan, belum diuji)

## Daftar Variabel Environment

| Variabel | Fungsi | Nilai Contoh |
|---|---|---|
| NODE_ENV | Lingkungan aplikasi | development |
| PORT | Port server | 3015 |
| APP_VERSION | Versi aplikasi | 1.0.0 |
| APP_NAME | Nama aplikasi | API Perpustakaan |
| LOG_LEVEL | Tingkat logging | info |
| DATABASE_URL | Lokasi database | file:./data/dev.db |
| CORS_ORIGIN | Asal request yang diizinkan | http://localhost:5173 |

Pada environment production, `DATABASE_URL` wajib diisi.

## Cara Menjalankan Project

### 1. Instalasi Dependencies

```bash
npm install
```

### 2. Menjalankan Pengujian

```bash
npm test
```

### 3. Pemeriksaan TypeScript

```bash
npm run typecheck
```

### 4. Build Project

```bash
npm run build
```

### 5. Menjalankan Server

```bash
npm start
```

### 6. Menjalankan Server Development

```bash
npm run start:dev
```

### 7. Menjalankan Preflight

Development:

```bash
npm run preflight
```

Production dengan DATABASE_URL:

```bash
NODE_ENV=production DATABASE_URL=file:./data/prod.db npm run preflight
```

## Hasil Pengujian

| Pengujian | Hasil |
|---|---|
| npm install | Berhasil |
| npm test | 24 berhasil, 0 gagal |
| npm run typecheck | Berhasil |
| npm run build | Berhasil |
| Pemeriksaan dist/server.js | File tersedia |
| Preflight development | Lulus, exit code 0 |
| Preflight production tanpa DATABASE_URL | Gagal, exit code 1 |
| Preflight production dengan DATABASE_URL | Lulus, exit code 0 |
| npm start | Server berhasil berjalan |
| Pengujian SIGTERM | Berhasil, server berhenti normal |
| Pemeriksaan Docker | Belum diuji karena Docker tidak tersedia |

## Kesimpulan

Berdasarkan hasil pengujian, project API Perpustakaan berhasil melewati pengujian unit dan integrasi, pemeriksaan TypeScript, proses build, validasi preflight development dan production dengan konfigurasi lengkap, serta pengujian graceful shutdown menggunakan SIGTERM.

File pendukung deployment juga telah diperiksa dan dilengkapi. Pengujian Docker masih belum dilakukan karena Docker tidak tersedia pada perangkat yang digunakan.