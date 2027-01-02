# TUGAS KETAHANAN OPERASIONAL
## Pertemuan 12 — Backend Development

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Pemrograman Backend

---

## 1. Deskripsi Project

Project ini merupakan pengembangan REST API Perpustakaan dari pertemuan sebelumnya dengan menambahkan penerapan ketahanan operasional.

Ketahanan operasional diterapkan agar aplikasi dapat menangani kesalahan dengan baik, mencatat aktivitas sistem, membaca konfigurasi secara terpusat, dan melakukan penghentian server secara terkendali.

Fokus utama project ini meliputi error handling, logging, validasi konfigurasi environment, request ID, pengukuran durasi request, dan graceful shutdown.

## 2. Teknologi yang Digunakan

Teknologi yang digunakan dalam project ini:

- Node.js
- Express.js 5
- TypeScript
- Prisma ORM 7
- SQLite
- better-sqlite3
- PowerShell untuk pengujian API

## 3. Fitur yang Diimplementasikan

Beberapa fitur ketahanan operasional yang diterapkan:

1. **Centralized Error Handling**  
   Menangani kesalahan melalui satu error handler terpusat.

2. **AppError**  
   Menggunakan kelas error khusus untuk mengatur status HTTP, kode error, dan pesan kesalahan.

3. **Logging Terstruktur**  
   Mencatat aktivitas aplikasi dalam format JSON yang berisi waktu, tingkat log, pesan, dan informasi pendukung.

4. **Request ID**  
   Memberikan identitas unik pada setiap request agar lebih mudah ditelusuri.

5. **Request Duration**  
   Mencatat waktu yang dibutuhkan untuk memproses setiap request.

6. **Environment Configuration**  
   Mengelola konfigurasi aplikasi melalui file `.env` dan melakukan validasi sebelum server dijalankan.

7. **Graceful Shutdown**  
   Mengatur proses penghentian server ketika menerima sinyal SIGINT atau SIGTERM.

8. **Database Error Mapping**  
   Menangani kesalahan Prisma, termasuk data duplikat dan data yang tidak ditemukan.

9. **Request Size Limitation**  
   Membatasi ukuran body request agar aplikasi tidak menerima data yang terlalu besar.

## 4. Struktur Folder Project

Struktur utama project:

```text
tugas-ketahanan-operasional/
│
├── prisma/
│   ├── migrations/
│   ├── generated/
│   ├── schema.prisma
│   └── dev.db
│
├── src/
│   ├── config/
│   │   └── env.ts
│   │
│   ├── controller/
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-handler.ts
│   │
│   ├── logger/
│   │   └── logger.ts
│   │
│   ├── middleware/
│   ├── routes/
│   ├── service/
│   └── utils/
│
├── app.ts
├── server.ts
├── client.ts
├── prisma.config.ts
├── package.json
├── package-lock.json
├── .env
└── README.md
```

## 5. Konfigurasi Environment

Konfigurasi aplikasi disimpan dalam file `.env` agar pengaturan tidak ditulis langsung di dalam kode program.

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3012
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=debug
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"

JWT_SECRET="ganti_dengan_secret_rahasia_minimal_32_karakter"
JWT_EXPIRES_IN="15m"

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

Keterangan:

- `NODE_ENV`: Menentukan lingkungan aplikasi.
- `PORT`: Menentukan port server.
- `DATABASE_URL`: Menentukan lokasi database SQLite.
- `LOG_LEVEL`: Mengatur tingkat pencatatan log.
- `CORS_ORIGIN`: Mengatur alamat yang diizinkan mengakses API.
- `JWT_SECRET`: Kunci rahasia untuk autentikasi JWT.
- `JWT_EXPIRES_IN`: Masa berlaku token.
- `RATE_LIMIT_WINDOW_MS`: Jangka waktu pembatasan request.
- `RATE_LIMIT_MAX`: Jumlah maksimum request dalam satu jangka waktu.

File `.env` berisi konfigurasi pribadi dan tidak disertakan dalam repository GitHub.

## 6. Instalasi dan Menjalankan Project

### A. Persyaratan

Pastikan perangkat sudah memiliki:

- Node.js versi 22.12 atau lebih baru.
- npm.
- SQLite melalui Prisma.
- Visual Studio Code.

### B. Instalasi Dependency

Buka terminal pada folder project, kemudian jalankan:

```bash
npm install
```

### C. Menyiapkan Database

Jalankan perintah berikut:

```bash
npx prisma migrate dev
```

Kemudian generate Prisma Client:

```bash
npx prisma generate
```

### D. Menjalankan Server

Jalankan aplikasi menggunakan:

```bash
npm run dev
```

Jika berhasil, server menampilkan informasi seperti berikut:

```json
{
  "tingkat": "info",
  "pesan": "Server berjalan",
  "port": 3012,
  "lingkungan": "development",
  "tingkatLog": "debug"
}
```

Alamat server:

`http://localhost:3012`

## 7. Endpoint API

Endpoint utama yang digunakan dalam pengujian:

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/` | Halaman utama API |
| GET | `/health` | Memeriksa kondisi server |
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan buku berdasarkan ID |
| POST | `/api/buku` | Menambahkan data buku |

### Contoh Data Buku

```json
{
  "judul": "Pemrograman Dasar",
  "penulis": "Winda Nurhidayah",
  "tahun": 2024,
  "stok": 10
}
```

## 8. Pengujian API

Pengujian dilakukan menggunakan PowerShell dengan server berjalan pada port `3012`.

### 8.1 Pengujian Health Check

Perintah:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/health" -Method GET
```

Hasil:

```text
success status
------- ------
True    OK
```

Keterangan: Berhasil. Server memberikan respons OK.

### 8.2 Pengujian Menampilkan Daftar Buku

Perintah:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/api/buku" -Method GET
```

Hasil: Berhasil. API dapat menampilkan daftar buku.

### 8.3 Pengujian Menambahkan Buku

Perintah:

```powershell
$body = @{
    judul = "Pemrograman Dasar"
    penulis = "Winda Nurhidayah"
    tahun = 2024
    stok = 10
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3012/api/buku" -Method POST -ContentType "application/json" -Body $body
```

Hasil:

```text
success message                    data
------- -------                    ----
True    Buku berhasil ditambahkan.
```

Keterangan: Berhasil. Data buku berhasil disimpan ke database dengan ID 1.

### 8.4 Pengujian Data Buku Duplikat

Pengujian dilakukan dengan mengirimkan kembali data buku yang memiliki judul dan penulis yang sama.

Hasil:

```json
{
  "success": false,
  "code": "CONFLICT",
  "message": "Data dengan nilai unik tersebut sudah ada"
}
```

Status HTTP: `409 Conflict`

Keterangan: Sistem berhasil menolak data buku duplikat.

### 8.5 Pengujian Data Tidak Valid

Pengujian dilakukan dengan mengirimkan data buku yang judulnya kosong.

Hasil:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Data tidak valid",
  "details": {
    "judul": "Judul wajib diisi dan maksimal 100 karakter."
  }
}
```

Status HTTP: `400 Bad Request`

Keterangan: Sistem berhasil menolak data yang tidak sesuai validasi.

### 8.6 Pengujian Query Tidak Valid

Perintah:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/api/buku?minStok=abc" -Method GET
```

Hasil:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Data tidak valid",
  "details": {
    "minStok": "minStok harus berupa angka bulat non-negatif."
  }
}
```

Status HTTP: `400 Bad Request`

Keterangan: Sistem berhasil menolak parameter query yang bukan angka.

### 8.7 Pengujian Buku Tidak Ditemukan

Perintah:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/api/buku/999" -Method GET
```

Hasil:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Buku tidak ditemukan"
}
```

Status HTTP: `404 Not Found`

Keterangan: Sistem berhasil memberikan pesan ketika data buku tidak ditemukan.

### 8.8 Pengujian Endpoint Tidak Ditemukan

Perintah:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/tidak-ada" -Method GET
```

Hasil:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Endpoint GET /tidak-ada tidak ditemukan"
}
```

Status HTTP: `404 Not Found`

Keterangan: Sistem berhasil menangani permintaan ke endpoint yang tidak tersedia.

### 8.9 Pengujian Format JSON Tidak Valid

Perintah:

```powershell
$body = '{"judul":"Buku Rusak","penulis":'

try {
    Invoke-RestMethod -Uri "http://localhost:3012/api/buku" -Method POST -ContentType "application/json" -Body $body
} catch {
    $_.ErrorDetails.Message
}
```

Hasil:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Body JSON tidak valid"
}
```

Status HTTP: `400 Bad Request`

Keterangan: Sistem berhasil menolak body JSON dengan format yang tidak benar.

### 8.10 Pengujian Batas Ukuran Request

Perintah:

```powershell
$judulPanjang = "A" * 110000

$body = @{
    judul = $judulPanjang
    penulis = "Winda"
    tahun = 2024
    stok = 10
} | ConvertTo-Json -Compress

$body.Length

try {
    Invoke-RestMethod -Uri "http://localhost:3012/api/buku" -Method POST -ContentType "application/json" -Body $body
} catch {
    $_.ErrorDetails.Message
}
```

Hasil ukuran body:

```text
110053
```

Hasil respons:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Ukuran body melebihi batas"
}
```

Status HTTP: `413 Payload Too Large`

Keterangan: Sistem berhasil menolak request dengan ukuran yang melebihi batas 100 KB.

Contoh log:

```json
{
  "tingkat": "info",
  "pesan": "request selesai",
  "requestId": "af522167-924f-499d-a1b5-1cbe815d2213",
  "method": "POST",
  "path": "/api/buku",
  "status": 413,
  "durasiMs": 1.78
}
```

Log tersebut menunjukkan bahwa sistem mencatat request ID, metode, endpoint, status respons, dan durasi pemrosesan.

### 8.11 Pengujian Graceful Shutdown

Pengujian dilakukan dengan menjalankan server menggunakan:

```powershell
npm run dev
```

Kemudian menekan `Ctrl + C` pada terminal.

Hasil log:

```json
{
  "waktu": "2026-12-16T09:48:31.370Z",
  "tingkat": "info",
  "pesan": "Sinyal penghentian diterima",
  "sinyal": "SIGINT"
}
```

Keterangan: Server berhasil menerima sinyal penghentian SIGINT dan proses server berhenti setelahnya.

### 8.12 Pengujian Konfigurasi PORT Tidak Valid

Pengujian dilakukan dengan mengubah nilai PORT pada file `.env` menjadi:

```env
PORT=abc
```

Kemudian menjalankan kembali server:

```powershell
npm run dev
```

Hasil:

```text
Error: Environment PORT harus berupa bilangan bulat positif
```

Keterangan: Aplikasi berhasil mendeteksi konfigurasi PORT yang tidak valid dan menghentikan proses startup.

Setelah pengujian, konfigurasi dikembalikan menjadi:

```env
PORT=3012
```

## 9. Kesimpulan

Berdasarkan implementasi dan pengujian yang telah dilakukan, REST API Perpustakaan telah menerapkan beberapa mekanisme ketahanan operasional.

Sistem dapat menangani kesalahan melalui error handler terpusat, memberikan kode dan status HTTP yang sesuai, mencatat aktivitas dalam bentuk log terstruktur, serta mengidentifikasi setiap request menggunakan request ID.

Selain itu, konfigurasi environment telah divalidasi sebelum aplikasi dijalankan. Pengujian juga menunjukkan bahwa sistem dapat menolak request yang melebihi batas ukuran dan menerima sinyal penghentian server melalui mekanisme graceful shutdown.

Dengan penerapan tersebut, aplikasi menjadi lebih mudah dipantau dan kesalahan yang terjadi dapat ditelusuri dengan lebih baik.

## 10. Catatan Penggunaan AI

ChatGPT digunakan sebagai alat bantu dalam memahami materi, memperbaiki kode, menyusun konfigurasi, dan membantu proses pengujian. Setiap perubahan dan hasil pengujian diperiksa kembali melalui Visual Studio Code dan PowerShell.