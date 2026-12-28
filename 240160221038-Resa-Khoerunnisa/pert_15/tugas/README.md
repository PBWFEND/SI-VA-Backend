# Pertemuan 15 — Deployment dan Finalisasi Project
### Identitas Mahasiswa

- **Nama:** Resa Khoerunnisa
- **NIM:** 240160221038
- **Program Studi:** Sistem Informasi
- **Fakultas:** Teknologi Informasi
- **Universitas:** Universitas Sebelas April
---

## 1. Deskripsi Project

Project ini merupakan pengembangan backend Sistem Informasi Manajemen Baloh Kopi Adhikari. Aplikasi dibangun menggunakan Node.js, Express.js, dan TypeScript dengan database SQLite melalui Prisma ORM.

Pada Pertemuan 15, project difokuskan pada deployment dan finalisasi aplikasi, meliputi proses build TypeScript, pengaturan environment, pemeriksaan kesehatan aplikasi, graceful shutdown, logging, dan preflight check.

## 2. Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- SQLite
- Helmet
- CORS
- Express Rate Limit
- dotenv

## 3. Struktur Project

```text
pert_15/
└── tugas/
    ├── dist/
    ├── prisma/
    ├── scripts/
    │   └── preflight.ts
    ├── src/
    │   ├── config/
    │   ├── logger/
    │   ├── middleware/
    │   └── routes/
    ├── tests/
    ├── .env
    ├── .env.example
    ├── .env.test
    ├── .gitignore
    ├── app.ts
    ├── server.ts
    ├── package.json
    └── README.md
```

## 4. Konfigurasi Environment

Sebelum menjalankan aplikasi, siapkan file environment berdasarkan `.env.example`.

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3008
DATABASE_URL=file:./prisma/dev.db
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
```

Keterangan:

| Variabel | Fungsi |
|---|---|
| NODE_ENV | Menentukan lingkungan aplikasi |
| PORT | Menentukan port server |
| DATABASE_URL | Mengatur koneksi database |
| LOG_LEVEL | Mengatur tingkat logging |
| CORS_ORIGIN | Menentukan origin yang diizinkan |

File `.env` tidak disertakan dalam repository karena berisi konfigurasi lokal. File `.env.example` disediakan sebagai panduan konfigurasi.

## 5. Instalasi dan Menjalankan Project

Install seluruh dependency:

```bash
npm install
```

Menjalankan aplikasi dalam mode development:

```bash
npm run dev
```

Melakukan pemeriksaan tipe TypeScript:

```bash
npm run typecheck
```

Menjalankan pengujian:

```bash
npm test
```

## 6. Build dan Deployment

Melakukan build TypeScript:

```bash
npm run build
```

Hasil build disimpan pada folder `dist`.

Menjalankan aplikasi dari hasil build:

```bash
npm start
```

Server berjalan menggunakan port 3008 sesuai konfigurasi environment.

## 7. Health Check dan Readiness Check

Aplikasi menyediakan dua endpoint untuk memeriksa kondisi server.

**Health Check**

```http
GET /health
```

Digunakan untuk memastikan aplikasi berjalan.

**Readiness Check**

```http
GET /ready
```

Digunakan untuk memastikan aplikasi siap menerima permintaan dengan memeriksa koneksi database.

## 8. Graceful Shutdown

Aplikasi menerapkan graceful shutdown untuk memastikan server berhenti dengan aman ketika menerima sinyal penghentian.

Sinyal yang ditangani:

- SIGINT
- SIGTERM

Proses graceful shutdown meliputi:
1. Menerima sinyal penghentian.
2. Menghentikan penerimaan request baru.
3. Menunggu proses request yang sedang berjalan selesai.
4. Memutuskan koneksi database.
5. Mengakhiri proses aplikasi.

Batas waktu shutdown ditetapkan selama 10 detik.

## 9. Preflight Check

Preflight check digunakan untuk memeriksa kesiapan aplikasi sebelum dijalankan.

Menjalankan pemeriksaan:

```bash
npm run preflight
```

Pemeriksaan meliputi:
- NODE_ENV.
- PORT.
- DATABASE_URL.
- CORS_ORIGIN.
- Ketersediaan file `dist/server.js`.

Pengujian mode production melalui PowerShell:

```powershell
$env:NODE_ENV = "production"
npm run preflight
```

Mengembalikan mode development:

```powershell
$env:NODE_ENV = "development"
```

Jika konfigurasi tidak valid atau file hasil build tidak tersedia, preflight akan memberikan pesan kegagalan dan exit code 1.

## 10. Logging

Aplikasi menggunakan structured logging dalam format JSON.

Informasi log mencakup:
- Waktu kejadian.
- Tingkat log.
- Pesan aktivitas.
- Informasi lingkungan aplikasi.
- Informasi proses penghentian server.

Logging membantu proses pemantauan dan penelusuran kesalahan aplikasi.

## 11. Hasil Pengujian Pertemuan 15

Pengujian yang telah dilakukan:

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | TypeScript build | Berhasil |
| 2 | Preflight development | Berhasil |
| 3 | Preflight production | Berhasil |
| 4 | Preflight tanpa folder dist | Gagal sesuai harapan |
| 5 | Validasi PORT 70000 | Gagal sesuai harapan |
| 6 | Mengembalikan PORT 3008 | Berhasil |
| 7 | Endpoint /health | Berhasil |
| 8 | Endpoint /ready | Berhasil |
| 9 | Graceful shutdown SIGINT | Berhasil |

## 12. Kesimpulan

Pada Pertemuan 15, project Sistem Informasi Manajemen Baloh Kopi Adhikari telah dilengkapi dengan proses build, konfigurasi environment, health check, readiness check, logging, graceful shutdown, dan preflight check. Pengujian dilakukan untuk memastikan aplikasi dapat berjalan serta mendeteksi konfigurasi yang tidak valid sebelum proses deployment.