# AKTIVITAS KELOMPOK – PERTEMUAN 15

**Anggota Kelompok 3:**
1. Nur Octaviani T.W
2. Muhammad Khotim
3. Winda Nurhidayah

## 1. Deskripsi

Aktivitas kelompok Pertemuan 15 membahas proses persiapan aplikasi backend agar dapat dijalankan pada lingkungan deployment. Pengerjaan meliputi proses build TypeScript, validasi konfigurasi aplikasi, pemeriksaan kesehatan dan kesiapan server, graceful shutdown, serta penyusunan konfigurasi Docker.

Aplikasi yang digunakan adalah API Perpustakaan berbasis Node.js, TypeScript, dan Express.

## 2. Konfigurasi Aplikasi

Konfigurasi aplikasi menggunakan environment variable yang disimpan melalui file `.env` atau environment sistem.

| Variabel | Nilai Contoh | Keterangan |
|---|---|---|
| NODE_ENV | development | Lingkungan aplikasi |
| PORT | 3015 | Port server |
| LOG_LEVEL | info | Tingkat pencatatan log |
| APP_VERSION | 1.0.0 | Versi aplikasi |
| APP_NAME | API Perpustakaan | Nama aplikasi |
| DATABASE_URL | file:./data/dev.db | Lokasi database |
| BATAS_TUTUP_MS | 10000 | Batas waktu penutupan server |
| CORS_ORIGIN | http://localhost:5173 | Asal aplikasi untuk konfigurasi CORS |

Contoh konfigurasi tersedia pada file `.env.example`.

## 3. Hasil Pengerjaan

### 3.1 Build Aplikasi

File `tsconfig.build.json` digunakan untuk mengatur proses kompilasi TypeScript. Proses build dijalankan menggunakan perintah:

```powershell
npm run build
```

Hasil pemeriksaan menunjukkan proses build berhasil dan file `dist/server.js` tersedia.

### 3.2 Validasi Konfigurasi dan Preflight

Validasi konfigurasi dilakukan untuk memeriksa nilai environment variable. Kesalahan konfigurasi dikumpulkan agar dapat ditampilkan secara bersamaan.

Pengujian dilakukan menggunakan perintah:

```powershell
npm run preflight
```

Pengujian nilai konfigurasi yang tidak valid menunjukkan bahwa aplikasi dapat mendeteksi beberapa kesalahan, antara lain PORT di luar rentang yang diperbolehkan, LOG_LEVEL tidak valid, DATABASE_URL kosong pada production, BATAS_TUTUP_MS tidak valid, dan CORS_ORIGIN kosong.

Hasil pengujian menunjukkan preflight mengembalikan exit code 1 ketika konfigurasi production tidak lengkap atau tidak valid. Pada pengujian konfigurasi development yang valid, preflight memberikan status `lulus` dengan daftar masalah kosong.

### 3.3 Health Check dan Readiness Check

Dua endpoint ditambahkan untuk memeriksa kondisi aplikasi.

**Endpoint Health:**

```http
GET /health
```

Endpoint memberikan informasi bahwa server masih berjalan.

**Endpoint Readiness:**

```http
GET /ready
```

Endpoint memberikan informasi kesiapan aplikasi, meliputi status konfigurasi dan pemeriksaan storage.

Hasil pengujian menunjukkan endpoint `/health` memberikan status `ok`, sedangkan `/ready` memberikan status `ready` ketika pemeriksaan konfigurasi dan storage simulasi terpenuhi.

### 3.4 Graceful Shutdown

Mekanisme graceful shutdown ditambahkan pada `server.ts` dengan menangani sinyal SIGTERM dan SIGINT.

Server menggunakan `server.close()` agar request yang sedang diproses dapat diselesaikan sebelum server benar-benar berhenti. Batas waktu penutupan diatur melalui variabel `BATAS_TUTUP_MS`.

Pengujian SIGINT menggunakan Ctrl + C berhasil menampilkan pesan bahwa server menerima sinyal penghentian dan berhasil ditutup setelah request selesai diproses.

Pengujian SIGTERM melalui PowerShell Windows belum berhasil diverifikasi karena pesan penutupan tidak muncul. Oleh karena itu, pengujian SIGTERM masih perlu dilakukan kembali pada lingkungan yang mendukung pengiriman sinyal tersebut.

### 3.5 Persiapan Deployment

Beberapa file konfigurasi deployment disiapkan:

- `.env.example`: contoh variabel lingkungan aplikasi.
- `.gitignore`: mengecualikan file dan folder yang tidak perlu dimasukkan ke Git.
- `.dockerignore`: mengecualikan file yang tidak diperlukan dalam proses build Docker.
- `Dockerfile`: menggunakan multi-stage build untuk memisahkan tahap build dan production.
- `compose.yaml`: mendefinisikan satu layanan API, port, environment variable, volume, healthcheck, dan batas waktu penghentian container.

Docker belum dapat dijalankan pada perangkat karena perintah Docker belum tersedia atau belum dikenali oleh Windows. Oleh karena itu, pengujian build image dan Docker Compose belum dilakukan.

### 3.6 Hasil Pengujian Aplikasi

Pengujian aplikasi dilakukan menggunakan perintah:

```powershell
npm test
```

Hasil pengujian menunjukkan sebanyak 16 pengujian berhasil dijalankan tanpa kegagalan.

| Keterangan | Hasil |
|---|---:|
| Total pengujian | 16 |
| Pengujian berhasil | 16 |
| Pengujian gagal | 0 |
| Pengujian dibatalkan | 0 |

Pengujian mencakup endpoint health dan readiness, pengelolaan data buku, validasi input, penanganan kesalahan, serta pemeriksaan uptime dan kesiapan aplikasi.

## 4. Cara Menjalankan Aplikasi

### 4.1 Instalasi Dependensi

Pastikan Node.js sudah terpasang, kemudian jalankan:

```powershell
npm ci
```

### 4.2 Konfigurasi Environment

Salin file contoh konfigurasi:

```powershell
Copy-Item .env.example .env
```

Sesuaikan nilai pada file `.env` jika diperlukan.

### 4.3 Menjalankan Preflight

```powershell
npm run preflight
```

### 4.4 Build Aplikasi

```powershell
npm run build
```

### 4.5 Menjalankan Server

```powershell
npm start
```

Server berjalan menggunakan port yang ditentukan pada konfigurasi aplikasi.

### 4.6 Pengujian Endpoint

Endpoint yang dapat diperiksa:

```text
http://localhost:3015/health
http://localhost:3015/ready
```

### 4.7 Menjalankan Pengujian

```powershell
npm test
npm run typecheck
```

### 4.8 Menjalankan Docker Compose

Jika Docker sudah terpasang dan berjalan, jalankan:

```powershell
docker compose up --build
```

Untuk menghentikan layanan:

```powershell
docker compose down
```

## 5. Pengujian oleh Kelompok Lain

Pengujian silang dilakukan dengan meminta kelompok lain menjalankan aplikasi berdasarkan petunjuk pada README dan file `.env.example`.

**Status pengujian:** Belum dilaksanakan.

**Pertanyaan atau kendala dari kelompok lain:** Diisi setelah proses pengujian silang dilakukan.

**Perbaikan dokumentasi:** Diisi berdasarkan pertanyaan atau kendala yang ditemukan selama pengujian.

## 6. Kesimpulan

Berdasarkan aktivitas kelompok Pertemuan 15, aplikasi API Perpustakaan telah dilengkapi dengan konfigurasi environment variable, proses build, pemeriksaan preflight, endpoint health dan readiness, serta mekanisme graceful shutdown. Hasil pengujian menunjukkan 16 pengujian berhasil tanpa kegagalan. File pendukung deployment berupa Dockerfile, `.dockerignore`, `.env.example`, `.gitignore`, dan Compose juga telah disiapkan. Pengujian SIGTERM, Docker, dan pengujian silang oleh kelompok lain masih belum selesai dilaksanakan sehingga perlu dilakukan pada tahap berikutnya.