# REST API Perpustakaan — Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Winda Nurhidayah |
| NIM | 240160221047 |
| Kelas | SI-VA |
| Lokasi folder | `UAS/` pada branch `240160221047` |

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan data buku membutuhkan penyimpanan yang terstruktur agar data dapat ditambahkan, dicari, diubah, dan dihapus melalui layanan API. Data juga perlu tersimpan secara permanen agar tidak hilang ketika server dihentikan.
- **Pengguna atau pihak yang dilayani:** Pengelola perpustakaan atau pihak yang membutuhkan layanan pengelolaan data buku melalui REST API.
- **Tujuan aplikasi:** Membuat REST API Perpustakaan untuk mengelola data buku menggunakan operasi CRUD dengan penyimpanan database SQLite.
- **Batasan project:** Aplikasi saat ini berfokus pada pengelolaan data buku. Fitur anggota perpustakaan, peminjaman, pengembalian, transaksi, autentikasi, dan otorisasi pengguna belum diterapkan.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Mempelajari dasar pengembangan backend menggunakan Node.js, TypeScript, Express, HTTP, REST API, pengaturan route, serta pemisahan komponen aplikasi. Fondasi tersebut digunakan dalam pengembangan REST API Perpustakaan.

- **Pertemuan 8 — Mini project:** Mengembangkan mini project REST API Perpustakaan dengan fitur pengelolaan data buku menggunakan Prisma ORM dan SQLite. Mini project ini menjadi dasar pengalaman untuk memahami operasi CRUD dan pengelolaan database.

- **Pertemuan 9–15 — Pengembangan:** Melanjutkan use case Perpustakaan dengan menggunakan struktur aplikasi dari tugas pengembangan sebelumnya sebagai dasar. Pada final project, penyimpanan data yang sebelumnya menggunakan in-memory storage dikembangkan menjadi penyimpanan permanen menggunakan Prisma ORM dan SQLite. Pengembangan juga mencakup validasi input, centralized error handling, logging dengan requestId, health check, pengujian otomatis, konfigurasi environment, serta dokumentasi API menggunakan OpenAPI. Autentikasi dan otorisasi belum diterapkan. Konfigurasi Docker tersedia sebagai persiapan eksperimen deployment, tetapi belum diuji secara langsung.

## Fitur dan Teknologi

- **Fitur utama:**
  1. Menampilkan seluruh data buku.
  2. Menampilkan detail buku berdasarkan ID.
  3. Menambahkan data buku.
  4. Mengubah data buku.
  5. Menghapus data buku.
  6. Melakukan pencarian atau filter berdasarkan judul dan penulis.
  7. Memvalidasi data sebelum diproses.
  8. Menangani error dengan format respons yang konsisten.
  9. Memeriksa kesehatan dan kesiapan server.
  10. Menyimpan data secara permanen menggunakan SQLite.

- **Teknologi:**
  - Node.js dengan dukungan TypeScript.
  - Express.js versi 5.1.0.
  - TypeScript versi 7.0.2.
  - Prisma ORM versi 7.10.1.
  - SQLite sebagai database.
  - Better SQLite3 versi 13.2.0 dan Prisma Better SQLite3 Adapter.
  - Node.js Test Runner untuk pengujian otomatis.

- **Prasyarat:**
  - Node.js minimal versi 22.12.0.
  - npm.
  - Git untuk mengambil repository project.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js dan npm sudah tersedia.

2. Pasang dependency:

   ```bash
   npm ci
   ```

   Prisma Client akan dibuat secara otomatis melalui script `postinstall`.

3. Salin `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi lokal yang diperlukan. Jangan commit file `.env`.

4. Buat folder penyimpanan database jika belum tersedia, kemudian jalankan migrasi:

   ```bash
   node -e "require('node:fs').mkdirSync('data',{recursive:true})"
   npm run prisma:deploy
   ```

   Database SQLite menggunakan lokasi yang ditentukan melalui `DATABASE_URL`. Data buku dapat ditambahkan melalui endpoint POST `/api/buku`.

5. Jalankan pemeriksaan dan build:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

6. Jalankan aplikasi hasil build:

   ```bash
   npm start
   ```

   Secara default, server berjalan pada `http://localhost:3015`.

Untuk menjalankan aplikasi langsung dalam mode development:

```bash
npm run start:dev
```

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `NODE_ENV` | Menentukan lingkungan aplikasi | Ya |
| `PORT` | Menentukan port server | Ya |
| `LOG_LEVEL` | Menentukan tingkat pencatatan log | Ya |
| `APP_VERSION` | Menentukan versi aplikasi | Ya |
| `APP_NAME` | Menentukan nama aplikasi | Ya |
| `DATABASE_URL` | Menentukan lokasi database SQLite | Ya |
| `BATAS_TUTUP_MS` | Menentukan batas waktu graceful shutdown | Ya |
| `CORS_ORIGIN` | Konfigurasi asal request aplikasi | Ya |

Nilai konfigurasi lokal disimpan dalam file `.env`. File `.env.example` digunakan sebagai contoh konfigurasi tanpa menyimpan informasi rahasia.

## Endpoint Utama

Base URL: `http://localhost:3015`

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| GET | `/health` | Publik | Memeriksa kesehatan server | 200 |
| GET | `/ready` | Publik | Memeriksa kesiapan konfigurasi dan database | 200, 503 |
| GET | `/api/buku` | Belum diterapkan | Menampilkan daftar buku dan filter | 200, 400 |
| GET | `/api/buku/:id` | Belum diterapkan | Menampilkan detail buku | 200, 400, 404 |
| POST | `/api/buku` | Belum diterapkan | Menambahkan buku | 201, 400, 409 |
| PATCH | `/api/buku/:id` | Belum diterapkan | Mengubah data buku | 200, 400, 404, 409 |
| DELETE | `/api/buku/:id` | Belum diterapkan | Menghapus buku | 200, 400, 404 |
| GET | `/openapi.json` | Publik | Menampilkan dokumen OpenAPI | 200 |
| GET | `/docs` | Publik | Menampilkan halaman dokumentasi API | 200 |

Dokumentasi API dapat diakses melalui:

- Halaman dokumentasi: `http://localhost:3015/docs`
- Dokumen OpenAPI: `http://localhost:3015/openapi.json`

## Struktur dan Arsitektur

Aplikasi menggunakan pola pemisahan komponen agar setiap bagian memiliki tanggung jawab yang jelas.

Alur request dimulai dari client, kemudian melewati request context middleware dan Express Router. Request diteruskan ke controller, validation, dan service. Service berkomunikasi dengan database melalui Prisma ORM. Jika terjadi kesalahan, error diteruskan ke centralized error handler.

```mermaid
flowchart TD
    Client["Client"] --> RequestContext["Request Context Middleware<br/>requestId"]
    RequestContext --> Router["Express Router"]
    Router --> Validation["Validation"]
    Validation --> Controller["Controller"]
    Controller --> Service["Service"]
    Service --> Prisma["Prisma ORM"]
    Prisma --> Database[("SQLite Database")]

    Controller --> Success["Success Response"]
    Validation -. error .-> ErrorHandler["Centralized Error Handler"]
    Controller -. error .-> ErrorHandler
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error Response"]
```

Pembagian komponen:

- **Routes:** Mengatur endpoint yang tersedia.
- **Controller:** Mengelola request dan response.
- **Validation:** Memeriksa data masukan.
- **Service:** Menjalankan logika pengelolaan data buku.
- **Prisma ORM:** Menghubungkan aplikasi dengan database.
- **Database:** Menyimpan data buku secara permanen.
- **Middleware:** Menangani request context dan kebutuhan middleware lainnya.
- **Error Handler:** Menangani kesalahan secara terpusat.
- **Docs:** Menyediakan dokumentasi API.

## Pengujian

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm ci` | Berhasil memasang 252 packages dan menjalankan Prisma Client generation melalui postinstall. |
| `npm run typecheck` | Lulus tanpa error TypeScript. |
| `npm test` | 29 pengujian lulus, 0 gagal. |
| `npm run build` | Lulus tanpa error. |
| `Test-Path .\dist\server.js` | Menghasilkan `True`. |
| `npm start` | Server berhasil berjalan pada port 3015. |
| GET `/health` | Berhasil mengembalikan status `ok`. |
| GET `/ready` | Berhasil mengembalikan status `ready`, dengan pemeriksaan config dan storage bernilai `true`. |
| GET `/api/buku` | Berhasil menampilkan data buku. |
| POST `/api/buku` | Berhasil menambahkan data buku dengan status 201. |
| PATCH `/api/buku/:id` | Berhasil mengubah data buku dengan status 200. |
| DELETE `/api/buku/:id` | Berhasil menghapus data buku dengan status 200. |
| Pengujian data tidak valid | Menghasilkan status 400. |
| Pengujian data duplikat | Menghasilkan status 409. |
| Pengujian data tidak ditemukan | Menghasilkan status 404. |
| Pengujian persistensi | Data tetap tersedia setelah server dihentikan dan dijalankan kembali. |
| Pengujian graceful shutdown | SIGINT berhasil menutup server dan koneksi database. |

Pengujian otomatis mencakup unit test dan integration test untuk konfigurasi, kesiapan aplikasi, endpoint API, validasi, penanganan error, operasi CRUD, serta persistensi database.

## Keamanan dan Keandalan

- **Validasi:** Data buku divalidasi sebelum diproses. Judul dan penulis wajib diisi, tahun harus berupa bilangan bulat positif, dan stok harus berupa bilangan bulat yang tidak negatif. Data yang tidak sesuai menghasilkan respons 400.
- **Authentication/authorization:** Autentikasi dan otorisasi belum diterapkan karena aplikasi saat ini berfokus pada pengelolaan data buku dan belum memiliki sistem akun pengguna.
- **Error handling dan logging:** Aplikasi menggunakan centralized error handler dengan struktur respons kesalahan yang konsisten. Request ID digunakan untuk membantu pelacakan request dan pencatatan log.
- **Health check:** Endpoint `/health` digunakan untuk memeriksa kesehatan server, sedangkan `/ready` memeriksa konfigurasi aplikasi dan koneksi database.
- **Rahasia:** Konfigurasi lokal disimpan melalui environment variable pada file `.env`. File tersebut tidak disertakan dalam repository dan `.env.example` digunakan sebagai contoh konfigurasi.
- **Persistensi:** Data disimpan menggunakan SQLite melalui Prisma ORM sehingga tidak hilang ketika server dihentikan dan dijalankan kembali.
- **Dependency:** Instalasi dependency melaporkan empat kerentanan kategori high melalui npm audit. Pembaruan paksa ke versi mayor Prisma belum dilakukan karena dapat memerlukan penyesuaian kompatibilitas aplikasi. Kondisi dependency ini perlu dievaluasi lebih lanjut.

## Deployment (Opsional)

Deployment online belum dilakukan karena deployment merupakan bagian opsional dalam project UAS.

File `Dockerfile` dan `compose.yaml` telah disiapkan sebagai konfigurasi eksperimen deployment menggunakan Docker. Namun, pengujian `docker build` dan `docker compose up --build` belum dilakukan karena Docker Desktop belum tersedia pada komputer lokal.

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Menggunakan Express dan TypeScript untuk membangun REST API, Prisma ORM sebagai pengelola akses database, serta SQLite sebagai media penyimpanan data. Struktur aplikasi dipisahkan menjadi routes, controller, validation, service, dan error handler.
- **Alasan:** Express memudahkan pembuatan endpoint API, TypeScript membantu pemeriksaan tipe data, Prisma ORM mempermudah pengelolaan database, sedangkan SQLite dipilih karena ringan dan sesuai dengan kebutuhan aplikasi perpustakaan.
- **Konsekuensi atau batasan:** SQLite sesuai untuk kebutuhan project ini, tetapi aplikasi belum dirancang untuk kebutuhan transaksi perpustakaan yang kompleks atau penggunaan banyak pengguna secara bersamaan dalam skala besar. Selain itu, autentikasi, otorisasi, dan fitur transaksi peminjaman belum tersedia.
- **Perbaikan berikutnya:** Menambahkan autentikasi dan otorisasi, mengembangkan fitur anggota serta transaksi peminjaman dan pengembalian, meningkatkan pengujian keamanan, mengevaluasi kerentanan dependency, dan melakukan pengujian deployment.

## Penggunaan AI

AI digunakan sebagai alat bantu selama proses pengembangan project, terutama untuk membantu memahami error, mengevaluasi struktur kode, menyusun dan memperbaiki validasi, membantu penulisan pengujian, serta menyusun dokumentasi.

Hasil bantuan AI tidak langsung dianggap benar. Kode dan saran yang diberikan diperiksa kembali, kemudian diuji menggunakan perintah seperti `npm run typecheck`, `npm test`, `npm run build`, serta pengujian endpoint secara langsung melalui PowerShell.

Keputusan akhir terhadap implementasi dan hasil pengujian disesuaikan dengan kondisi project yang dijalankan.

