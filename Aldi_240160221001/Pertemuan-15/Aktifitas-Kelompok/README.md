# MINI PROJECT KELOMPOK PERTEMUAN 15
## Deployment dan Finalisasi Project – Baloh Kopi Adhikari

### 1. Deskripsi Project

Baloh Kopi Adhikari merupakan aplikasi backend berbasis REST API untuk mendukung pengelolaan operasional kedai kopi. Project ini dikembangkan menggunakan Node.js, TypeScript, Express, dan Prisma dengan database SQLite.

Mini project ini berfokus pada persiapan aplikasi agar dapat dijalankan pada lingkungan production.

### 2. Teknologi yang Digunakan

- Node.js 22+
- TypeScript
- Express.js
- Prisma ORM
- SQLite
- JSON Web Token (JWT)
- Docker dan Docker Compose

### 3. Persiapan Project

Pastikan Node.js dan npm sudah terpasang.

Buka terminal pada folder `latihan_kelompok`, kemudian jalankan:

```powershell
npm install --include=dev
```

Salin file konfigurasi:

```powershell
Copy-Item .env.example .env
```

Sesuaikan nilai konfigurasi pada file `.env`.

### 4. Konfigurasi Environment

Project menggunakan beberapa variabel environment berikut:

| Variabel | Keterangan |
|---|---|
| NODE_ENV | Lingkungan aplikasi |
| PORT | Port server |
| DATABASE_URL | Alamat database |
| LOG_LEVEL | Tingkat pencatatan log |
| CORS_ORIGIN | Origin yang diizinkan |

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3008
DATABASE_URL=file:./prisma/dev.db
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:3008
```

Konfigurasi dibaca melalui environment. Jika terdapat konfigurasi tidak valid, aplikasi menampilkan seluruh kesalahan konfigurasi sekaligus.

### 5. Menyiapkan Database

Jalankan perintah berikut:

```powershell
npx prisma generate
npm run prisma:migrate
```

### 6. Pemeriksaan dan Build

Jalankan pemeriksaan tipe:

```powershell
npm run typecheck
```

Jalankan pengujian:

```powershell
npm test
```

Build aplikasi:

```powershell
npm run build
```

Hasil build akan tersedia pada:

```text
dist/server.js
```

Periksa kesiapan konfigurasi:

```powershell
npm run preflight
```

Preflight akan memeriksa konfigurasi dan keberadaan hasil build. Jika konfigurasi production tidak lengkap, proses akan menghasilkan exit code 1.

### 7. Menjalankan Aplikasi

Untuk menjalankan mode development:

```powershell
npm run dev
```

Untuk menjalankan hasil build:

```powershell
npm start
```

Server berjalan menggunakan port yang ditentukan pada file `.env`.

### 8. Endpoint Pemeriksaan

| Endpoint | Fungsi |
|---|---|
| GET /health | Memeriksa kondisi dasar server |
| GET /ready | Memeriksa kesiapan aplikasi untuk menerima permintaan |

Kedua endpoint digunakan untuk membantu pemantauan kondisi aplikasi.

### 9. Graceful Shutdown

Aplikasi dilengkapi mekanisme graceful shutdown untuk menangani sinyal penghentian server, termasuk SIGTERM.

Mekanisme ini memberikan kesempatan kepada request yang sedang berjalan untuk diselesaikan sebelum server ditutup. Terdapat batas waktu agar proses shutdown tidak berlangsung tanpa batas.

### 10. Docker

Project menyediakan beberapa file pendukung Docker:

- `Dockerfile`
- `compose.yaml`
- `.dockerignore`
- `.env.example`
- `.gitignore`

Jika Docker Desktop tersedia, aplikasi dapat dibangun dan dijalankan menggunakan:

```powershell
docker compose up --build
```

**Catatan:** Pengujian Docker belum dilakukan karena Docker Desktop belum tersedia pada perangkat pengembang.

### 11. Struktur File Pendukung

```text
latihan_kelompok/
├── prisma/
├── scripts/
│   └── preflight.ts
├── src/
│   ├── config/
│   ├── middleware/
│   └── ...
├── Dockerfile
├── compose.yaml
├── .dockerignore
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── tsconfig.build.json
└── README.md
```

### 12. Hasil Pengujian

Pemeriksaan yang dilakukan pada project meliputi:

1. Pemeriksaan TypeScript menggunakan `npm run typecheck`.
2. Build aplikasi menggunakan `npm run build`.
3. Pengujian aplikasi menggunakan `npm test`.
4. Pemeriksaan kesiapan konfigurasi menggunakan `npm run preflight`.
5. Pemeriksaan endpoint `/health` dan `/ready`.
6. Pengujian mekanisme graceful shutdown.
7. Pengujian preflight dengan konfigurasi production tidak lengkap yang menghasilkan exit code 1.

### 13. Pengujian Silang Kelompok

Pengujian silang dilakukan dengan meminta kelompok lain menjalankan project berdasarkan petunjuk pada README dan konfigurasi `.env.example`.

Catatan hasil pengujian:

- Kelompok penguji: [Nama kelompok]
- Langkah yang membingungkan: [Isi hasil pengujian]
- Pertanyaan dari kelompok penguji: [Isi pertanyaan]
- Perbaikan yang dilakukan: [Isi perbaikan]

*Bagian ini diisi setelah pengujian silang benar-benar dilakukan.*

### 14. Kesimpulan

Mini project Baloh Kopi Adhikari telah dilengkapi dengan konfigurasi environment, proses build, pemeriksaan preflight, endpoint health dan readiness, serta mekanisme graceful shutdown. File Docker juga telah disiapkan sebagai pendukung deployment. Project ini menjadi tahap finalisasi agar aplikasi lebih siap dijalankan pada lingkungan production.