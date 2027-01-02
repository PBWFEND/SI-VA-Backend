# TUGAS FINALISASI DAN DEPLOYMENT - PERTEMUAN 15

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Pemrograman Backend

## 1. Deskripsi Proyek

Tugas ini merupakan tahap finalisasi dan persiapan deployment aplikasi API Perpustakaan. Aplikasi dikembangkan menggunakan Node.js, Express 5, dan TypeScript.

Finalisasi dilakukan dengan memastikan aplikasi dapat melalui proses instalasi dependensi, build, pemeriksaan konfigurasi, pengujian, serta menyediakan konfigurasi untuk kebutuhan production dan deployment menggunakan Docker.

## 2. Konfigurasi Aplikasi

Aplikasi menggunakan konfigurasi melalui environment variable agar pengaturan dapat disesuaikan dengan lingkungan development maupun production.

| Variabel | Nilai Default | Keterangan |
|---|---|---|
| NODE_ENV | development | Lingkungan aplikasi |
| PORT | 3015 | Port server |
| LOG_LEVEL | info | Tingkat pencatatan log |
| APP_NAME | API Perpustakaan | Nama aplikasi |
| APP_VERSION | 1.0.0 | Versi aplikasi |
| DATABASE_URL | file:./data/dev.db | Lokasi database pada konfigurasi |
| BATAS_TUTUP_MS | 10000 | Batas waktu graceful shutdown |
| CORS_ORIGIN | http://localhost:5173 | Asal request yang diizinkan |

Konfigurasi contoh disediakan melalui file `.env.example`.

## 3. Cara Instalasi dan Menjalankan Aplikasi

Berikut langkah untuk menjalankan aplikasi:

1. Instal dependensi:

   ```bash
   npm ci
   ```

2. Jalankan pengujian:

   ```bash
   npm test
   ```

3. Periksa tipe TypeScript:

   ```bash
   npm run typecheck
   ```

4. Lakukan build aplikasi:

   ```bash
   npm run build
   ```

5. Jalankan aplikasi hasil build:

   ```bash
   npm start
   ```

Aplikasi berjalan menggunakan port 3015 secara default.

## 4. Hasil Finalisasi Aplikasi

### 4.1 Build TypeScript

Proses build dilakukan menggunakan perintah:

`npm run build`

Hasil build berhasil dibuat pada folder `dist`. File utama hasil build adalah `dist/server.js`.

Pengecekan keberadaan file dilakukan menggunakan:

`Test-Path .\dist\server.js`

Hasil pemeriksaan menunjukkan `True`, sehingga file hasil build tersedia.

### 4.2 Pemeriksaan TypeScript

Pemeriksaan tipe dilakukan menggunakan:

`npm run typecheck`

Hasil pemeriksaan berhasil dijalankan tanpa menampilkan error TypeScript.

### 4.3 Pengujian Aplikasi

Pengujian dilakukan menggunakan:

`npm test`

Hasil pengujian:

- Total pengujian: 16
- Berhasil: 16
- Gagal: 0

Pengujian mencakup endpoint health dan readiness, API buku, validasi input, penanganan ID tidak valid, data tidak ditemukan, data duplikat, JSON tidak valid, endpoint yang tidak tersedia, serta pemeriksaan uptime dan kesiapan aplikasi.

### 4.4 Pemeriksaan Konfigurasi

Pemeriksaan konfigurasi dilakukan menggunakan:

`npm run preflight`

Pada lingkungan development, hasil pemeriksaan menunjukkan:

- Status: lulus
- Masalah: tidak ada

Pemeriksaan production dilakukan dengan mengatur `NODE_ENV` menjadi `production` dan memberikan nilai `DATABASE_URL`:

`DATABASE_URL=file:./data/production.db`

Hasil pemeriksaan production menunjukkan:

- Status: lulus
- Masalah: tidak ada

Pengujian konfigurasi tidak valid juga dilakukan dengan memberikan nilai yang salah pada `PORT`, `LOG_LEVEL`, `BATAS_TUTUP_MS`, dan `CORS_ORIGIN`.

Hasilnya, preflight menunjukkan status gagal dan menampilkan masalah konfigurasi yang ditemukan. Kode keluar proses juga menunjukkan nilai `1`.

## 5. Pengujian Server dan Graceful Shutdown

Server dijalankan menggunakan perintah:

`npm start`

Server berhasil berjalan pada port 3015 dengan nama aplikasi API Perpustakaan.

Pemeriksaan endpoint dilakukan sebagai berikut:

| Endpoint | Hasil |
|---|---|
| GET /health | Berhasil, status OK |
| GET /ready | Berhasil, status ready |

Endpoint `/ready` juga menampilkan informasi uptime, versi aplikasi, lingkungan, dan pemeriksaan kesiapan konfigurasi serta storage.

Pengujian graceful shutdown menggunakan `Ctrl + C` pada terminal yang menjalankan server.

Hasilnya, server menampilkan pesan penerimaan sinyal `SIGINT`, kemudian berhasil ditutup setelah request selesai diproses.

Handler `SIGTERM` juga telah disiapkan dalam kode server. Namun, pengujian langsung pada Windows belum berhasil membuktikan proses graceful shutdown karena proses berhenti akibat sinyal sebelum pesan handler ditampilkan.

## 6. Konfigurasi Deployment Docker

Persiapan deployment disediakan melalui dua file berikut:

- `Dockerfile`: menggunakan multi-stage build. Tahap pertama digunakan untuk proses build aplikasi, sedangkan tahap kedua digunakan untuk menjalankan aplikasi pada lingkungan production.
- `compose.yaml`: berisi konfigurasi layanan API, environment variable, port, volume penyimpanan data, healthcheck, dan restart policy.

Dockerfile menggunakan `npm ci --omit=dev` pada tahap production agar hanya dependensi yang dibutuhkan aplikasi saat berjalan yang dipasang.

**Catatan pengujian:** Perintah Docker belum dapat dijalankan pada komputer lokal karena Docker Desktop belum terpasang. Oleh karena itu, proses `docker build` dan `docker compose up --build` belum berhasil diuji secara langsung.

## 7. Analisis Risiko BATAS_TUTUP_MS=1

Apabila `BATAS_TUTUP_MS` diatur menjadi 1 milidetik, server hanya memiliki waktu yang sangat singkat untuk menyelesaikan request yang masih berjalan ketika menerima sinyal penutupan.

Risiko yang dapat terjadi:

1. Koneksi client terputus sebelum request selesai.
2. Proses yang sedang berjalan dapat terganggu.
3. Tujuan graceful shutdown tidak tercapai karena server dapat dihentikan secara paksa setelah batas waktu habis.

Oleh karena itu, nilai `BATAS_TUTUP_MS` perlu diatur dengan waktu yang cukup agar server dapat menyelesaikan request sebelum dihentikan.

## 8. Keterbatasan Penyimpanan Data

Pada implementasi praktikum ini, penyimpanan data masih menggunakan mekanisme in-memory storage. Artinya, data disimpan sementara selama aplikasi berjalan dan akan hilang ketika proses aplikasi dihentikan atau dimulai ulang.

Meskipun konfigurasi `DATABASE_URL` sudah disediakan, penyimpanan data pada implementasi ini belum menggunakan database secara permanen.

## 9. Kesimpulan

Berdasarkan hasil finalisasi, aplikasi API Perpustakaan berhasil melalui proses instalasi dependensi, build, pemeriksaan tipe TypeScript, pengujian aplikasi, dan pemeriksaan konfigurasi development maupun production.

Server juga berhasil dijalankan serta diuji melalui endpoint health dan readiness. Pengujian graceful shutdown menggunakan SIGINT berhasil dilakukan, sedangkan handler SIGTERM telah tersedia tetapi belum berhasil dibuktikan melalui pengujian langsung pada Windows.

Konfigurasi Docker telah disiapkan untuk kebutuhan deployment, tetapi pengujian langsung menggunakan Docker belum dapat dilakukan karena Docker Desktop belum tersedia pada komputer lokal.

Dengan demikian, sebagian besar proses finalisasi aplikasi telah berhasil dilakukan sesuai hasil pengujian yang tersedia.