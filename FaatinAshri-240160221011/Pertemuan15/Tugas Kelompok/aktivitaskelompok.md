# AKTIVITAS KELOMPOK — PERTEMUAN 15
## Finalisasi dan Deployment Mini Project

### Identitas Kelompok

**Kelompok 6**

1. Dadika Yudiana — 240160221006
2. Faatin Ashri Widiatin — 240160221011
3. Marsya Nurdrianti — 240160221022

### Deskripsi Proyek

Mini project ini merupakan aplikasi API berbasis TypeScript yang dipersiapkan agar dapat dijalankan pada lingkungan production. Proyek mencakup konfigurasi berbasis environment, pemeriksaan kesehatan layanan, graceful shutdown, Docker multi-stage, serta preflight untuk memvalidasi kesiapan aplikasi sebelum dijalankan.

### Daftar Aktivitas Kelompok

1. Menambahkan konfigurasi `tsconfig.build.json` dan memastikan proses build menghasilkan `dist/server.js`.
2. Mengubah konfigurasi tetap menjadi konfigurasi berbasis environment serta mengumpulkan seluruh kesalahan konfigurasi dalam satu laporan error.
3. Menambahkan endpoint `/health` dan `/ready` dengan status sesuai hasil pemeriksaan aplikasi.
4. Menambahkan penanganan sinyal SIGTERM dengan batas waktu agar request yang sedang berjalan dapat diselesaikan sebelum server berhenti.
5. Membuat `.env.example`, `.gitignore`, `.dockerignore`, Dockerfile multi-stage, dan berkas Compose untuk satu layanan.
6. Membuat skrip preflight yang memeriksa kesiapan aplikasi dan menghasilkan exit code 1 apabila konfigurasi production belum lengkap.

### Endpoint Aplikasi

| Endpoint | Fungsi |
|---|---|
| `/health` | Memeriksa kondisi server. |
| `/ready` | Memeriksa kesiapan aplikasi untuk menerima request. |

### Konfigurasi Environment

| Variabel | Fungsi |
|---|---|
| `NODE_ENV` | Menentukan lingkungan aplikasi. |
| `PORT` | Menentukan port server. |
| `APP_VERSION` | Menentukan versi aplikasi. |
| `APP_NAME` | Menentukan nama aplikasi. |
| `LOG_LEVEL` | Menentukan tingkat logging. |
| `DATABASE_URL` | Menentukan alamat database. |
| `CORS_ORIGIN` | Menentukan origin yang diizinkan. |

### Hasil Pengujian

Seluruh aktivitas kelompok telah diselesaikan dan pengujian dilakukan untuk memastikan aplikasi dapat dibangun serta dipersiapkan untuk lingkungan production.

- Proses build berhasil menghasilkan `dist/server.js`.
- Validasi konfigurasi environment berjalan.
- Endpoint `/health` dan `/ready` tersedia.
- Graceful shutdown dengan SIGTERM telah diterapkan.
- Berkas konfigurasi Docker dan Compose telah disiapkan.
- Skrip preflight telah diterapkan untuk memeriksa kelengkapan konfigurasi production.

### Teknologi yang Digunakan

- Node.js
- TypeScript
- Express
- npm
- Docker
- Docker Compose

### Kesimpulan

Berdasarkan aktivitas yang telah dilakukan, mini project berhasil disiapkan dengan konfigurasi yang mendukung lingkungan production. Aplikasi telah dilengkapi proses build, validasi environment, endpoint pemeriksaan kesehatan dan kesiapan layanan, graceful shutdown, serta konfigurasi Docker dan preflight. Dengan demikian, proyek memenuhi tujuan aktivitas kelompok pada Pertemuan 15.