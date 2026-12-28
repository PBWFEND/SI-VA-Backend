# LATIHAN INDIVIDU PERTEMUAN 15
## Deployment dan Finalisasi Project

**Nama:** Resa Khoerunnisa  
**NIM:** 240160221038  
**Program Studi:** Sistem Informasi  
**Fakultas:** Teknologi Informasi  
**Universitas:** Universitas Sebelas April  

### 1. Deskripsi

Latihan individu Pertemuan 15 membahas proses deployment dan finalisasi aplikasi Sistem Informasi Manajemen Baloh Kopi Adhikari. Pengujian dilakukan untuk memastikan konfigurasi aplikasi, proses build, pemeriksaan kesiapan aplikasi, dan mekanisme penghentian server berjalan dengan baik.

### 2. Hasil Pengerjaan Latihan

**Latihan 1 – Pengujian Preflight**

Melakukan pengujian preflight pada lingkungan development dan production. Kedua pengujian berhasil dan menunjukkan bahwa konfigurasi aplikasi telah memenuhi persyaratan.

**Latihan 2 – Pengujian Folder dist**

Folder `dist` dihapus untuk menguji kesiapan hasil build. Preflight mendeteksi bahwa file `dist/server.js` tidak tersedia dan menghasilkan status gagal. Setelah itu, build dijalankan kembali untuk menghasilkan folder `dist`.

**Latihan 3 – Validasi PORT**

Pengujian dilakukan dengan menggunakan nilai `PORT=70000`. Sistem berhasil mendeteksi bahwa nilai port tidak valid. Setelah nilai dikembalikan menjadi 3008, preflight kembali berhasil.

**Latihan 4 – Graceful Shutdown**

Pengujian dilakukan untuk memastikan server dapat menangani proses penghentian dengan baik. Log menunjukkan bahwa server menerima sinyal penghentian, menyelesaikan proses shutdown, dan memutus koneksi database.

**Latihan 5 – Konfigurasi CORS_ORIGIN**

Konfigurasi `CORS_ORIGIN` ditambahkan dan diperiksa pada parser environment, file `.env.example`, serta README. Konfigurasi ini digunakan untuk menentukan origin yang diizinkan mengakses API.

**Latihan 6 – Docker dan Shutdown Timeout**

File Dockerfile, compose.yaml, dan .dockerignore telah disiapkan. Namun, pengujian Docker build dan perbandingan ukuran image belum dapat dilakukan karena Docker belum tersedia pada komputer. Konfigurasi graceful shutdown menggunakan timeout 10 detik.

### 3. Kesimpulan

Berdasarkan latihan yang telah dilakukan, konfigurasi deployment dan mekanisme finalisasi aplikasi berhasil diuji. Pengujian preflight, validasi environment, build, serta graceful shutdown menunjukkan hasil yang sesuai. Pengujian Docker menjadi bagian yang belum dapat dilaksanakan karena keterbatasan instalasi Docker pada perangkat.

### 4. Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- SQLite
- PowerShell
- Docker (konfigurasi disiapkan, pengujian belum dilakukan)