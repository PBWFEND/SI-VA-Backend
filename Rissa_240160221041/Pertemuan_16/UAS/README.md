# API Perpustakaan — Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Rissa Srihandita |
| NIM | 240160221041 |
| Kelas | SI-VA |
| Lokasi folder | `Pertemuan_16/UAS/` pada branch `240160221041` |

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan katalog buku perpustakaan yang sebelumnya rawan data tidak valid, duplikasi judul dan penulis, format error tidak konsisten, serta penyimpanan sementara (in-memory) yang hilang saat server dimulai ulang.
- **Pengguna atau pihak yang dilayani:** Pustakawan atau admin perpustakaan serta aplikasi client (web/mobile) yang mengakses layanan katalog buku.
- **Tujuan aplikasi:** Menyediakan REST API backend yang andal untuk menampilkan, mencari, memfilter, melihat detail, dan menambahkan data buku dengan penyimpanan permanen SQLite, validasi masukan, penanganan error terpusat, logging terstruktur, dan pemeriksaan kesehatan layanan.
- **Batasan project:** Saat ini berfokus pada operasi baca (`GET /api/buku`, `GET /api/buku/:id`) dan tambah (`POST /api/buku`). Fitur `PATCH`/`DELETE`, peminjaman buku, serta autentikasi/otorisasi berbasis peran (JWT/RBAC) belum diimplementasikan pada versi ini.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Membangun server HTTP dengan Node.js dan Express.js menggunakan TypeScript, struktur aplikasi berlapis (`routes`, `controller`, `service`, `validation`, `middleware`, `errors`), validasi konfigurasi environment, dan penyimpanan data.
- **Pertemuan 8 — Mini project:** Mengembangkan **API Perpustakaan** sebagai latihan penerapan fondasi backend. Final project UAS ini melanjutkan dan mengembangkan mini project tersebut.
- **Pertemuan 9–15 — Pengembangan:** Menerapkan validasi masukan terstruktur, error handler terpusat (`AppError`), logging JSON terstruktur dengan `requestId` (`X-Request-Id`), pemeriksaan kesehatan (`/health` dan `/ready`), graceful shutdown, pengujian otomatis unit dan integrasi, serta migrasi penyimpanan dari `Map` (in-memory) ke database permanen **SQLite (`node:sqlite`)** dan dokumentasi kontrak API (`openapi.yaml`).

## Fitur dan Teknologi

- **Fitur utama:**
  - Pemeriksaan kesehatan proses (`GET /health`) dan kesiapan instance (`GET /ready`).
  - Daftar buku dengan filter `judul` (tidak peka huruf besar/kecil) dan `minStok` (`GET /api/buku`).
  - Detail buku berdasarkan ID (`GET /api/buku/:id`).
  - Penambahan buku baru dengan pencegahan duplikasi judul dan penulis (`POST /api/buku`).
  - Penyimpanan permanen menggunakan SQLite sehingga data tetap tersedia setelah server dimulai ulang.
  - Validasi masukan, error handler terpusat, dan pelacakan `requestId` pada header `X-Request-Id`.
- **Teknologi:** Node.js (TypeScript), Express.js, SQLite (`node:sqlite` / `DatabaseSync`), `node:test` (test runner bawaan Node.js), OpenAPI 3.0.3.
- **Prasyarat:** Node.js >= 22.12.0 (disarankan Node.js 24 LTS untuk dukungan `node:sqlite` dan `--experimental-strip-types`).

## Menyiapkan dan Menjalankan Project

1. Pastikan prasyarat di atas sudah tersedia.
2. Masuk ke folder project dan pasang dependency:

   ```bash
   cd Pertemuan_16/UAS
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi nilai lokal yang diperlukan. Jangan commit `.env`.

   - **PowerShell:**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **Bash:**
     ```bash
     cp .env.example .env
     ```

4. Database SQLite (`data/perpustakaan.db`) dan tabel `buku` dibuat secara otomatis saat server pertama kali dijalankan (tidak perlu langkah migration manual).
5. Jalankan pemeriksaan dan build:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

6. Jalankan aplikasi dari hasil build:

   ```bash
   npm start
   ```

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `NODE_ENV` | Lingkungan aplikasi (`development`, `test`, atau `production`) | Tidak (default: `development`) |
| `PORT` | Port HTTP tempat server berjalan | Tidak (default: `3015`) |
| `LOG_LEVEL` | Tingkat log terstruktur (`debug`, `info`, `warn`, `error`) | Tidak (default: `info`) |
| `DATABASE_URL` | Lokasi file database SQLite (contoh: `file:./data/perpustakaan.db`) | Ya pada mode `production` |

Jangan cantumkan nilai secret pada tabel ini. Nilai lokal diatur pada `.env`, sedangkan `.env.example` berisi nama variabel dan contoh nonrahasia.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| `GET` | `/health` | Publik | Memeriksa apakah proses aplikasi berjalan | `200` |
| `GET` | `/ready` | Publik | Memeriksa kesiapan konfigurasi dan penyimpanan | `200`, `503` |
| `GET` | `/api/buku` | Publik | Mengambil daftar buku (mendukung query `judul` dan `minStok`) | `200`, `400` |
| `GET` | `/api/buku/:id` | Publik | Mengambil detail satu buku berdasarkan ID | `200`, `400`, `404` |
| `POST` | `/api/buku` | Publik | Menambahkan buku baru | `201`, `400`, `409` |

Dokumentasi API: [`./openapi.yaml`](./openapi.yaml) (OpenAPI 3.0.3).

## Struktur dan Arsitektur

Alur request dipisahkan berdasarkan tanggung jawab agar perubahan pada satu lapisan tidak merusak lapisan lainnya:

- **Logging Middleware (`request-context.middleware.ts`)** membuat `requestId`, memasangnya pada header `X-Request-Id`, dan mencatat log JSON terstruktur.
- **Router (`health.routes.ts`, `buku.routes.ts`)** menentukan path dan method HTTP.
- **Controller (`buku.controller.ts`)** menerjemahkan request menjadi panggilan validation/service dan mengembalikan response JSON.
- **Validation (`buku.validation.ts`)** memastikan parameter, query, dan body sesuai aturan sebelum masuk ke service.
- **Service (`buku.service.ts`)** memuat aturan bisnis (termasuk pencegahan duplikasi) dan akses data ke SQLite (`node:sqlite`).
- **Error Handler (`error-handler.ts`, `app-error.ts`)** menangani seluruh error secara terpusat agar format response selalu konsisten.

```mermaid
flowchart LR
    Client["Client"] --> RequestLog["Logging middleware<br/>requestId"]
    RequestLog --> Router["Express Router"]
    Router --> Controller["Controller"]
    Controller --> Validation["Validation"]
    Controller --> Service["Service"]
    Service --> SQLite[("SQLite<br/>node:sqlite")]
    Controller --> Success["Success response"]
    Controller -. error .-> ErrorHandler["Central error handler"]
    Service -. error .-> ErrorHandler
    Validation -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error response"]
```

## Pengujian

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm run typecheck` | Lulus tanpa error (`tsc --noEmit`) |
| `npm test` | Lulus: **24 pass, 0 fail** (`1041.5649 ms`) |
| `npm run build` | Lulus (`dist/` berhasil dibangun ulang) |
| `GET /health` | `200 OK` — mengembalikan `status: "up"`, `versi`, `lingkungan`, `uptimeDetik`, dan `requestId` |
| `GET /ready` | `200 OK` — mengembalikan `status: "siap"` dengan `konfigurasi: true` dan `penyimpanan: true` |
| `POST /api/buku` (data valid) | `201 Created` — buku berhasil disimpan ke SQLite |
| `GET /api/buku` & `GET /api/buku/1` (setelah restart server) | `200 OK` — data buku tetap tersimpan secara permanen |
| `GET /api/buku/abc` (ID bukan bilangan) | `400 Bad Request` — `code: "VALIDATION_ERROR"` beserta `details` dan `requestId` |
| `GET /api/buku/999999` (ID tidak ditemukan) | `404 Not Found` — `code: "NOT_FOUND"` |
| `POST /api/buku` (duplikat judul & penulis) | `409 Conflict` — `code: "CONFLICT"` |

## Keamanan dan Keandalan

- **Validasi:** Memeriksa tipe dan nilai masukan (`judul`, `penulis`, `stok`, parameter `id`, dan query filter) sebelum masuk ke service. Masukan yang salah ditolak dengan status `400 VALIDATION_ERROR` beserta `details`.
- **Authentication/authorization:** Belum diterapkan pada versi ini; seluruh endpoint katalog buku dan health check bersifat publik. Direncanakan sebagai pengembangan lanjutan dengan JWT dan role `admin` untuk operasi tulis.
- **Error handling dan logging:** Seluruh error diproses terpusat melalui `error-handler.ts` dengan format konsisten (`success`, `code`, `message`, `details`, `requestId`). Setiap request memiliki `requestId` yang juga dikirim pada header `X-Request-Id`.
- **Health check:** `GET /health` memeriksa apakah proses server hidup, sedangkan `GET /ready` memeriksa kesiapan konfigurasi dan penyimpanan.
- **Rahasia:** Konfigurasi dibaca dari environment (`.env`) dan tidak ditulis di dalam kode maupun repository. Berkas `.env` dan database lokal (`data/`, `*.db`) tidak di-commit ke repository.

## Deployment (Opsional)

Deployment online dan penggunaan Docker tidak dilakukan karena bersifat opsional. Aplikasi telah diverifikasi dapat dipasang, dibangun (`npm run build`), dan dijalankan secara lokal dari hasil build (`npm start`).

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Mengganti penyimpanan in-memory (`Map`) menjadi **SQLite** menggunakan modul bawaan **`node:sqlite` (`DatabaseSync`)** tanpa menambah ORM eksternal.
- **Alasan:** Data buku harus bertahan setelah server dimulai ulang (memenuhi kriteria database permanen UAS) sekaligus menjaga ukuran dependency tetap ringan dan sederhana tanpa perlu konfigurasi layanan database eksternal.
- **Konsekuensi atau batasan:** Database SQLite disimpan sebagai berkas lokal (`data/perpustakaan.db`) sehingga cocok untuk skala kecil/pembelajaran, bukan untuk deployment multi-instance berskala besar. Selain itu, operasi `PATCH`/`DELETE` dan autentikasi belum tersedia.
- **Perbaikan berikutnya:** Menambahkan endpoint `PATCH /api/buku/:id` dan `DELETE /api/buku/:id`, autentikasi JWT dengan otorisasi berbasis role, serta migrasi ke database server seperti PostgreSQL jika aplikasi dijalankan pada lingkungan multi-instance.

## Penggunaan AI

1. AI digunakan sebagai asisten untuk membantu merencanakan migrasi penyimpanan dari `Map` ke `node:sqlite`, menyusun kontrak `openapi.yaml`, membantu debugging perintah `curl.exe` di PowerShell, serta merapikan struktur dokumentasi `README.md` sesuai template. Seluruh kode, perintah `npm run typecheck`, `npm test`, `npm run build`, dan pengujian endpoint (`curl.exe`) dijalankan dan diverifikasi langsung secara lokal.