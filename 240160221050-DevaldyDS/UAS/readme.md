# REST API Manajemen Buku — Final Project Backend

## Identitas

| Informasi              | Isi                                                                    |
| :--------------------- | :--------------------------------------------------------------------- |
| Nama                   | Devaldy Dzikri Syach Mas'ud                                            |
| NIM                    | 240160221050                                                           |
| Kelas                  | SI-VA                                                                  |
| Program Studi / Kampus | Sistem Informasi — Universitas Sebelas April (Semester V)              |
| Mata Kuliah            | Pemrograman Berbasis Web Back End                                      |
| Lokasi folder          | `UAS/` pada branch `240160221050` (repository `PBWFEND/SI-VA-Backend`) |

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan data buku, pemantauan stok, dan pembatasan hak akses perubahan data rentan terhadap duplikasi, data tidak valid, serta akses tanpa izin apabila layanan backend tidak memiliki validasi ketat, autentikasi, otorisasi berbasis role, dan dokumentasi kontrak API yang terverifikasi.
- **Pengguna atau pihak yang dilayani:**
  - **Admin (`admin`):** membaca daftar/detail buku serta menambah, memperbarui sebagian data, dan menghapus buku.
  - **Mahasiswa (`mahasiswa`):** mendaftarkan akun, login, melihat daftar buku, memfilter buku berdasarkan stok minimum (`minStok`), dan melihat detail buku.
- **Tujuan aplikasi:** Menyediakan REST API backend untuk manajemen koleksi buku yang tervalidasi, aman (JWT HS256 & RBAC), memiliki format error serta logging JSON terstruktur dengan korelasi `X-Request-Id`, menyediakan pemeriksaan liveness/readiness (`/health` dan `/ready`), dilengkapi dokumentasi OpenAPI 3.1.0, serta teruji otomatis.
- **Batasan project:** Belum mencakup fitur peminjaman/pengembalian buku, upload gambar sampul, pagination dan pencarian kata kunci judul/penulis, refresh token, antarmuka frontend, container Docker, maupun deployment online.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Membangun aplikasi backend menggunakan Node.js, TypeScript (strict ESM), dan Express.js dengan arsitektur routing HTTP, validasi masukan, serta penyimpanan data relasional lokal menggunakan SQLite dan Prisma ORM.
- **Pertemuan 8 — Mini project:** Membangun mini project UTS **REST API Manajemen Buku** (`DevaldyDS-240160221050-UTS`) pada port `3008` dengan SQLite (`file:./dev.db`) dan Prisma ORM menggunakan field `judul`, `penulis`, `tahun`, dan `stok`. Final project UAS ini **melanjutkan dan menyempurnakan** use case tersebut.
- **Pertemuan 9–15 — Pengembangan:** Melengkapi mini project dengan autentikasi JWT HS256, otorisasi berbasis role (RBAC `admin`/`mahasiswa`), hash password `bcryptjs`, header keamanan `helmet`, allowlist CORS, rate limiting, batas payload JSON `10kb`, validasi environment fail-fast, error handler terpusat (termasuk pemetaan Prisma `P2002` dan `P2025`), logging JSON terstruktur dengan redaksi data sensitif, korelasi `X-Request-Id`, endpoint `/ready`, graceful shutdown (`SIGINT`/`SIGTERM`), seed idempoten, skrip `preflight`, dokumentasi OpenAPI 3.1.0 (`/openapi.json` & `/docs`), berkas `requests.http`, serta 21 pengujian otomatis (unit dan integrasi).

## Fitur dan Teknologi

### Fitur Utama

- **Autentikasi & RBAC:** registrasi akun (role default `mahasiswa`), login menghasilkan Bearer JWT HS256, pembacaan data buku untuk `admin`/`mahasiswa`, serta operasi tulis (`POST`, `PATCH`, `DELETE`) khusus `admin`.
- **Manajemen Koleksi Buku (CRUD + Filter):** tambah, daftar seluruh buku terurut berdasarkan `id` menaik, filter query `?minStok=`, detail berdasarkan `id`, pembaruan parsial (`PATCH`), dan hapus (`DELETE` mengembalikan `204`).
- **Validasi Input & Environment:** modul validasi TypeScript ketat (menolak field asing, membatasi tipe/rentang, menolak `PATCH` kosong) serta validasi environment fail-fast yang mengumpulkan seluruh kesalahan sekaligus dan menolak placeholder `JWT_SECRET` pada mode `production`.
- **Keamanan Berlapis:** `bcryptjs` (cost factor `10`), `helmet`, allowlist CORS (`CORS_ORIGINS`), rate limiting pada `/auth/*` dan `POST /buku`, serta batas ukuran JSON `10kb`.
- **Observabilitas & Error Handling:** `X-Request-Id` (UUID v4) di header dan body, logging JSON terstruktur (`stdout`/`stderr`) dengan redaksi otomatis field sensitif dan penyamaran kredensial `DATABASE_URL`, serta error handler terpusat dengan kode error konsisten.
- **Kesiapan Operasional & Dokumentasi:** endpoint liveness `GET /health`, readiness `GET /ready` (`SELECT 1`), graceful shutdown dengan batas waktu 10 detik (`SIGINT`/`SIGTERM`), `scripts/preflight.ts`, seed idempoten (`upsert`), spesifikasi OpenAPI 3.1.0 (`/openapi.json`), halaman HTML `/docs`, dan `requests.http`.

### Teknologi & Versi

| Komponen                  | Paket / Perangkat                                                     | Versi                                       |
| :------------------------ | :-------------------------------------------------------------------- | :------------------------------------------ |
| Runtime                   | Node.js                                                               | `v24.15.0` (minimal `v20`)                  |
| Bahasa                    | TypeScript (`strict`, `NodeNext`)                                     | `^5.8.3`                                    |
| Framework HTTP            | `express`                                                             | `^5.1.0`                                    |
| Database                  | SQLite (berkas lokal)                                                 | `prisma/dev.db`                             |
| ORM                       | `@prisma/client`, `prisma`                                            | `^6.19.0` (terpasang `v6.19.3`)             |
| Autentikasi & Hash        | `jsonwebtoken`, `bcryptjs`                                            | `^9.0.3`, `^3.0.3`                          |
| Keamanan & Env            | `helmet`, `cors`, `express-rate-limit`, `dotenv`                      | `^8.3.0`, `^2.8.6`, `^8.7.5`, `^16.4.7`     |
| Validasi (tidak terpakai) | `express-validator` _(lihat catatan retrospektif)_                    | `^7.3.2`                                    |
| Eksekusi TS & Test        | `tsx`, `node --test`                                                  | `^4.19.4`, bawaan Node.js                   |
| Type Definitions          | `@types/node`, `@types/express`, `@types/cors`, `@types/jsonwebtoken` | `^22.15.30`, `^5.0.3`, `^2.8.19`, `^9.0.10` |

### Prasyarat

- **Node.js `>= 20`** (diverifikasi pada **`v24.15.0`**) dan **npm**.
- Project menggunakan **SQLite**, sehingga tidak memerlukan instalasi atau layanan server database terpisah.

### Daftar Skrip `package.json`

| Perintah                  | Deskripsi                                                                             |
| :------------------------ | :------------------------------------------------------------------------------------ |
| `npm run dev`             | Menjalankan `server.ts` dalam mode _watch_ menggunakan `tsx watch`                    |
| `npm run start:dev`       | Menjalankan `server.ts` langsung menggunakan `tsx` tanpa _watch_                      |
| `npm run typecheck`       | Memeriksa tipe TypeScript (`tsc --noEmit`) tanpa menghasilkan output                  |
| `npm run build`           | Menghapus folder `dist/` lalu mengompilasi TypeScript via `tsconfig.build.json`       |
| `npm start`               | Menjalankan hasil build produksi (`node dist/server.js`)                              |
| `npm run preflight`       | Memeriksa kesiapan Node.js, `.env`, Prisma Client, build `dist/`, dan validasi config |
| `npm run seed`            | Mengisi akun dan data buku awal secara idempoten (`prisma/seed.ts`)                   |
| `npm run prisma:generate` | Menghasilkan Prisma Client dari `prisma/schema.prisma`                                |
| `npm run prisma:migrate`  | Membuat/menerapkan migration pada pengembangan (`prisma migrate dev`)                 |
| `npm run prisma:deploy`   | Menerapkan migration yang sudah ada (`prisma migrate deploy`)                         |
| `npm test`                | Menjalankan seluruh 6 berkas pengujian (unit dan integrasi) via `node --test`         |

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js `>= 20` dan npm sudah tersedia.
2. Dari root repository kelas, masuk ke folder `UAS/` lalu pasang dependency:

   ```bash
   cd UAS
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu sesuaikan nilai lokal yang diperlukan. **Jangan commit `.env` atau secret.**
   - PowerShell:

     ```powershell
     Copy-Item .env.example .env -Force
     ```

   - Bash:

     ```bash
     cp .env.example .env
     ```

4. Generate Prisma Client, terapkan migration database SQLite, dan jalankan seed data awal (aman dijalankan berulang):

   ```bash
   npm run prisma:generate
   npm run prisma:deploy
   npm run seed
   ```

   _(Saat pertama kali membuat migration dari nol pada lingkungan pengembangan digunakan `npx prisma migrate dev --name init`.)_

5. Jalankan pemeriksaan tipe, pengujian, build, dan preflight:

   ```bash
   npm run typecheck
   npm test
   npm run build
   npm run preflight
   ```

6. Jalankan server hasil build:

   ```bash
   npm start
   ```

   _(Untuk pengembangan lokal dengan auto-reload, gunakan `npm run dev`.)_

7. Biarkan server berjalan saat menguji endpoint dari terminal atau client lain (misalnya `curl.exe` atau `requests.http`). Hentikan server dengan **`Ctrl+C`** untuk memicu _graceful shutdown_ yang menutup server HTTP dan memutus koneksi Prisma.

### Skema Database (`prisma/schema.prisma`)

Database SQLite terdiri dari dua model (`provider = "sqlite"`):

- **`User`:** `id` (`Int`, PK, autoincrement), `email` (`String`, `@unique`), `passwordHash` (`String`), `role` (`String`, default `"mahasiswa"`), `createdAt` (`DateTime`, default `now()`).
- **`Buku`:** `id` (`Int`, PK, autoincrement), `judul` (`String`), `penulis` (`String`), `tahun` (`Int`), `stok` (`Int`, default `0`), dengan constraint unik gabungan `@@unique([judul, penulis])`.

Migration awal tersimpan pada `prisma/migrations/20270102114812_init/migration.sql`.

### Akun dan Data Awal (`npm run seed`)

Skrip `prisma/seed.ts` menggunakan `upsert` sehingga bersifat **idempoten** (tidak menimbulkan duplikasi jika dijalankan berulang).

- **Akun seed lokal** _(nilai password diambil dari `.env`; fallback pengembangan lokal didefinisikan di `prisma/seed.ts`, bukan kredensial produksi — wajib diganti saat `NODE_ENV=production`)_:

| Role        | Email default       | Sumber password                                                           |
| :---------- | :------------------ | :------------------------------------------------------------------------ |
| `admin`     | `admin@example.com` | `SEED_ADMIN_PASSWORD` di `.env` (fallback dev lokal: `PasswordAdmin123!`) |
| `mahasiswa` | `mhs@example.com`   | `SEED_MHS_PASSWORD` di `.env` (fallback dev lokal: `PasswordMhs123!`)     |

- **Data buku awal (4 judul):**

| Judul                                 | Penulis                    | Tahun | Stok |
| :------------------------------------ | :------------------------- | :---: | :--: |
| Clean Code                            | Robert C. Martin           | 2008  |  5   |
| The Pragmatic Programmer              | Andrew Hunt & David Thomas | 1999  |  3   |
| Designing Data-Intensive Applications | Martin Kleppmann           | 2017  |  2   |
| Refactoring                           | Martin Fowler              | 2018  |  0   |

## Konfigurasi Environment

| Nama variabel          | Tujuan                                                                                                    | Default (`.env.example`)                      |       Wajib        |
| :--------------------- | :-------------------------------------------------------------------------------------------------------- | :-------------------------------------------- | :----------------: |
| `NODE_ENV`             | Mode runtime: `development`, `test`, atau `production`                                                    | `development`                                 |       Tidak        |
| `PORT`                 | Port HTTP server (`1`–`65535`)                                                                            | `3008`                                        |       Tidak        |
| `APP_NAME`             | Nama layanan pada log dan output `preflight`                                                              | `rest-api-manajemen-buku`                     |       Tidak        |
| `APP_VERSION`          | Versi layanan pada `/ready`, log, dan `preflight`                                                         | `1.0.0`                                       |       Tidak        |
| `DATABASE_URL`         | Lokasi database SQLite (contoh nonrahasia)                                                                | `file:./dev.db`                               |         Ya         |
| `JWT_SECRET`           | Kunci penandatanganan token JWT HS256 (min. 32 karakter; nilai contoh ditolak saat `NODE_ENV=production`) | _(nilai contoh placeholder)_                  |         Ya         |
| `JWT_EXPIRES_IN`       | Masa berlaku access token (`ms`, `s`, `m`, `h`, atau `d`)                                                 | `15m`                                         |       Tidak        |
| `LOG_LEVEL`            | Batas level log (`debug`, `info`, `warn`, `error`)                                                        | `info`                                        |       Tidak        |
| `CORS_ORIGINS`         | Daftar origin CORS yang diizinkan (dipisahkan koma, wajib `http://`/`https://`)                           | `http://localhost:5173,http://127.0.0.1:5173` |       Tidak        |
| `POST_BUKU_RATE_LIMIT` | Batas request `POST /buku` per jendela 10 detik                                                           | `3`                                           |       Tidak        |
| `AUTH_RATE_LIMIT`      | Batas request `/auth/*` per jendela 60 detik                                                              | `10`                                          |       Tidak        |
| `SEED_ADMIN_EMAIL`     | Email akun admin saat menjalankan `npm run seed`                                                          | `admin@example.com`                           |       Tidak        |
| `SEED_ADMIN_PASSWORD`  | Password akun admin saat seed (min. 8 karakter)                                                           | _(diatur di `.env` lokal)_                    | Ya di `production` |
| `SEED_MHS_EMAIL`       | Email akun mahasiswa saat menjalankan `npm run seed`                                                      | `mhs@example.com`                             |       Tidak        |
| `SEED_MHS_PASSWORD`    | Password akun mahasiswa saat seed (min. 8 karakter)                                                       | _(diatur di `.env` lokal)_                    | Ya di `production` |

Jangan mencantumkan nilai secret asli pada tabel ini maupun di repository. Nilai lokal disimpan pada `.env` yang dikecualikan melalui `.gitignore`.

## Endpoint Utama

| Method   | Path             | Authentication/Role                     | Fungsi                                                              | Status penting                                         |
| :------- | :--------------- | :-------------------------------------- | :------------------------------------------------------------------ | :----------------------------------------------------- |
| `GET`    | `/health`        | Publik                                  | Memeriksa liveness proses aplikasi (tanpa query database)           | `200`, `403`                                           |
| `GET`    | `/ready`         | Publik                                  | Memeriksa readiness instance dan koneksi database (`SELECT 1`)      | `200`, `403`, `503`                                    |
| `POST`   | `/auth/register` | Publik (`authLimiter`)                  | Mendaftarkan akun baru dengan role default `mahasiswa`              | `201`, `400`, `403`, `409`, `413`, `429`, `500`        |
| `POST`   | `/auth/login`    | Publik (`authLimiter`)                  | Memverifikasi kredensial dan mengembalikan JWT access token         | `200`, `400`, `401`, `403`, `413`, `429`, `500`        |
| `GET`    | `/buku`          | Bearer JWT (`admin`, `mahasiswa`)       | Menampilkan daftar buku terurut (`id asc`), mendukung `?minStok=`   | `200`, `400`, `401`, `403`, `500`                      |
| `GET`    | `/buku/:id`      | Bearer JWT (`admin`, `mahasiswa`)       | Menampilkan detail satu buku berdasarkan `id`                       | `200`, `400`, `401`, `403`, `404`, `500`               |
| `POST`   | `/buku`          | Bearer JWT (`admin`, `postBukuLimiter`) | Menambahkan buku baru                                               | `201`, `400`, `401`, `403`, `409`, `413`, `429`, `500` |
| `PATCH`  | `/buku/:id`      | Bearer JWT (`admin`)                    | Memperbarui sebagian data buku (min. 1 field)                       | `200`, `400`, `401`, `403`, `404`, `409`, `413`, `500` |
| `DELETE` | `/buku/:id`      | Bearer JWT (`admin`)                    | Menghapus data buku tanpa response body                             | `204`, `400`, `401`, `403`, `404`, `500`               |
| `GET`    | `/openapi.json`  | Publik                                  | Mengambil dokumen kontrak OpenAPI 3.1.0 (`Cache-Control: no-store`) | `200`                                                  |
| `GET`    | `/docs`          | Publik                                  | Menampilkan halaman HTML tabel dokumentasi endpoint API             | `200`                                                  |

Dokumentasi API disajikan dinamis dari `src/docs/openapi.ts` pada [`/openapi.json`](http://localhost:3008/openapi.json) dan [`/docs`](http://localhost:3008/docs) saat server aktif. Koleksi permintaan siap pakai juga tersedia pada berkas [`requests.http`](./requests.http) (ekstensi REST Client di VS Code).

### Aturan Validasi Input

- **Register (`POST /auth/register`) & Login (`POST /auth/login`):** hanya menerima field `email` dan `password` (field asing ditolak). `email` di-trim dan diubah ke huruf kecil, maksimal `254` karakter dengan pola email valid. `password` berupa teks `8–72` karakter saat register dan `1–72` karakter saat login.
- **Tambah Buku (`POST /buku`):** hanya menerima `judul`, `penulis`, `tahun`, dan `stok` (opsional, default `0`). `judul` teks `3–150` karakter (di-trim), `penulis` teks `3–100` karakter (di-trim), `tahun` bilangan bulat `1000–2100`, `stok` bilangan bulat `0–2147483647`.
- **Update Buku (`PATCH /buku/:id`):** hanya menerima minimal satu dari field `judul`, `penulis`, `tahun`, atau `stok` dengan aturan tipe dan rentang yang sama; body kosong `{}` dan field asing ditolak (`400`).
- **Parameter Path `:id`:** wajib cocok dengan regex `^[1-9]\d*$` dan berada pada rentang integer 32-bit `1–2147483647`.
- **Query String `minStok`:** opsional; bila dikirim wajib berupa satu nilai teks bilangan bulat non-negatif (`^\d+$`, rentang `0–2147483647`). Parameter ganda (array) ditolak (`400`).

### Format Response dan Kode Error Standar

Setiap response menyertakan header **`X-Request-Id`** (UUID v4) yang nilainya sama dengan field `requestId` pada body JSON (kecuali `DELETE /buku/:id` yang mengembalikan `204` tanpa body).

**Response sukses umum (`200` / `201`):**

```json
{
  "success": true,
  "message": "Berhasil mengambil detail buku",
  "data": {
    "id": 1,
    "judul": "Clean Code",
    "penulis": "Robert C. Martin",
    "tahun": 2008,
    "stok": 5
  },
  "requestId": "11111111-1111-4111-8111-111111111111"
}
```

**Response readiness sehat (`GET /ready` → `200`):**

```json
{
  "success": true,
  "data": {
    "status": "siap",
    "lingkungan": "development",
    "versi": "1.0.0",
    "uptimeDetik": 12,
    "database": "terhubung"
  },
  "requestId": "11111111-1111-4111-8111-111111111111"
}
```

**Response error standar:**

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validasi input gagal",
  "details": [
    {
      "field": "judul",
      "message": "Judul harus terdiri dari 3-150 karakter"
    }
  ],
  "requestId": "11111111-1111-4111-8111-111111111111"
}
```

| Kode (`code`)         |  Status HTTP  | Pemicu Utama                                                                            |
| :-------------------- | :-----------: | :-------------------------------------------------------------------------------------- |
| `VALIDATION_ERROR`    | `400` / `413` | Validasi input gagal, JSON rusak (`SyntaxError`), atau ukuran body melebihi `10kb`      |
| `UNAUTHORIZED`        |     `401`     | Token tidak ada, tidak valid/kedaluwarsa, atau email/password login salah               |
| `FORBIDDEN`           |     `403`     | Role tidak berhak (`mahasiswa` mengakses route khusus `admin`) atau origin CORS ditolak |
| `NOT_FOUND`           |     `404`     | Buku tidak ditemukan, Prisma `P2025`, atau endpoint tidak terdaftar                     |
| `CONFLICT`            |     `409`     | Duplikasi email atau pasangan `judul`+`penulis` (Prisma `P2002`)                        |
| `TOO_MANY_REQUESTS`   |     `429`     | Melebihi batas `POST_BUKU_RATE_LIMIT` (3/10 detik) atau `AUTH_RATE_LIMIT` (10/60 detik) |
| `SERVICE_UNAVAILABLE` |     `503`     | `GET /ready` gagal menjalankan `SELECT 1` ke database                                   |
| `INTERNAL`            |     `500`     | Kesalahan tak terduga pada server (detail internal disembunyikan dari client)           |

## Contoh Pengujian Manual (`curl.exe` di PowerShell)

Pastikan server sudah berjalan (`npm start` atau `npm run dev` pada port `3008`).

```powershell
# 1. Liveness, Readiness, dan OpenAPI JSON
curl.exe -i http://localhost:3008/health
curl.exe -i http://localhost:3008/ready
curl.exe -i http://localhost:3008/openapi.json

# 2. Login Admin & simpan access token ke variabel PowerShell
#    (ganti password sesuai SEED_ADMIN_PASSWORD pada .env lokal bila telah diubah)
$login = curl.exe -s -X POST http://localhost:3008/auth/login `
  -H "Content-Type: application/json" `
  -d "{\"email\":\"admin@example.com\",\"password\":\"PasswordAdmin123!\"}" | ConvertFrom-Json
$adminToken = $login.data.accessToken

# 3. Login Mahasiswa & simpan access token
$loginMhs = curl.exe -s -X POST http://localhost:3008/auth/login `
  -H "Content-Type: application/json" `
  -d "{\"email\":\"mhs@example.com\",\"password\":\"PasswordMhs123!\"}" | ConvertFrom-Json
$mhsToken = $loginMhs.data.accessToken

# 4. CRUD Buku & filter stok minimum
curl.exe -i http://localhost:3008/buku -H "Authorization: Bearer $mhsToken"
curl.exe -i "http://localhost:3008/buku?minStok=3" -H "Authorization: Bearer $mhsToken"
curl.exe -i http://localhost:3008/buku/1 -H "Authorization: Bearer $mhsToken"

curl.exe -i -X POST http://localhost:3008/buku `
  -H "Authorization: Bearer $adminToken" `
  -H "Content-Type: application/json" `
  -d "{\"judul\":\"Clean Architecture\",\"penulis\":\"Robert C. Martin\",\"tahun\":2017,\"stok\":4}"

curl.exe -i -X PATCH http://localhost:3008/buku/5 `
  -H "Authorization: Bearer $adminToken" `
  -H "Content-Type: application/json" `
  -d "{\"stok\":10}"

curl.exe -i -X DELETE http://localhost:3008/buku/5 `
  -H "Authorization: Bearer $adminToken"

# 5. Kasus negatif utama
curl.exe -i http://localhost:3008/buku                                          # 401 UNAUTHORIZED
curl.exe -i -X POST http://localhost:3008/buku `
  -H "Authorization: Bearer $mhsToken" -H "Content-Type: application/json" `
  -d "{\"judul\":\"Ditolak\",\"penulis\":\"Penguji\",\"tahun\":2024,\"stok\":1}" # 403 FORBIDDEN
curl.exe -i http://localhost:3008/buku/abc -H "Authorization: Bearer $mhsToken" # 400 VALIDATION_ERROR
curl.exe -i http://localhost:3008/buku/999999 -H "Authorization: Bearer $mhsToken" # 404 NOT_FOUND
curl.exe -i -X POST http://localhost:3008/buku `
  -H "Authorization: Bearer $adminToken" -H "Content-Type: application/json" `
  -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert C. Martin\",\"tahun\":2008,\"stok\":5}" # 409 CONFLICT
curl.exe -i http://localhost:3008/tidak-ada                                     # 404 NOT_FOUND
```

## Struktur dan Arsitektur

Setiap request masuk ke `app.ts` melewati `beriRequestId` dan `catatAkses` (`src/middleware/request-context.middleware.ts`) untuk menetapkan `X-Request-Id` dan mencatat log JSON saat response selesai, dilanjutkan middleware keamanan (`helmet`, `corsMiddleware`, dan `express.json` dengan batas `10kb`). Router Express mengarahkan request ke `/health` & `/ready`, `/openapi.json` & `/docs`, `/auth`, atau `/buku`. Route terlindungi menjalankan rate limit, autentikasi JWT (`authenticate`), otorisasi role (`authorize`), dan validasi input sebelum handler route berinteraksi langsung dengan SQLite melalui `prisma` (`client.ts`). Project ini sengaja menempatkan handler di dalam berkas route tanpa pemisahan layer controller/service tersendiri. Request ke endpoint yang tidak ada diteruskan ke `notFoundHandler`, dan seluruh error ditangani terpusat oleh `errorHandler` (`src/errors/error-handler.ts`).

```mermaid
flowchart LR
    Client["Client"] --> RequestContext["RequestContext<br/>beriRequestId & catatAkses"]
    RequestContext --> Security["Security Middleware<br/>helmet, CORS, json 10kb"]
    Security --> Router["Express App<br/>app.ts"]
    Router --> Guard["Guard & Validasi<br/>rateLimit, JWT, RBAC, validasi"]
    Guard --> RouteHandler["Route Handlers<br/>src/routes & src/auth"]
    RouteHandler --> Prisma["Prisma Client<br/>client.ts"]
    Prisma --> Database[("SQLite<br/>prisma/dev.db")]
    RouteHandler --> Success["Success Response<br/>+ X-Request-Id"]
    Router -. route tidak ada .-> NotFound["notFoundHandler"]
    Guard -. error .-> ErrorHandler["errorHandler<br/>src/errors/error-handler.ts"]
    RouteHandler -. error .-> ErrorHandler
    NotFound -. 404 .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error Response JSON<br/>+ X-Request-Id"]
```

### Struktur Direktori

```text
UAS/
├── app.ts                      # Perakitan middleware & router Express
├── server.ts                   # Entrypoint HTTP server & graceful shutdown
├── client.ts                   # Instance singleton PrismaClient
├── package.json                # Metadata, scripts, dan dependencies
├── package-lock.json           # Lockfile dependency untuk npm ci
├── tsconfig.json               # Konfigurasi TypeScript (noEmit / typecheck)
├── tsconfig.build.json         # Konfigurasi kompilasi ke dist/
├── .env.example                # Contoh variabel environment nonrahasia
├── .gitignore                  # Pengecualian node_modules, dist, .env, *.db
├── requests.http               # Koleksi skenario uji manual (REST Client)
├── README.md                   # Dokumentasi project UAS
├── prisma/
│   ├── schema.prisma           # Definisi model User dan Buku (SQLite)
│   ├── seed.ts                 # Seed awal idempoten (upsert)
│   └── migrations/
│       └── 20270102114812_init/
│           └── migration.sql   # Migration DDL awal
├── scripts/
│   └── preflight.ts            # Pemeriksaan pra-jalankan lingkungan & build
├── src/
│   ├── auth/
│   │   ├── auth.middleware.ts  # authenticate (JWT HS256) & authorize (RBAC)
│   │   ├── auth.routes.ts      # POST /auth/register & POST /auth/login
│   │   └── auth.validation.ts  # Validasi kredensial register/login
│   ├── config/
│   │   ├── env.ts              # Pemuat dotenv & export konfigurasi beku
│   │   └── validasi.ts         # Validator env fail-fast & samarkanDatabaseUrl
│   ├── docs/
│   │   ├── docs.routes.ts      # GET /openapi.json & GET /docs
│   │   ├── openapi.ts          # Spesifikasi OpenAPI 3.1.0 lengkap
│   │   └── skema.ts            # Tipe OpenAPI & validator skema untuk test
│   ├── errors/
│   │   ├── app-error.ts        # Kelas AppError & helper factory kode error
│   │   └── error-handler.ts    # Error handler terpusat (+ mapping Prisma)
│   ├── health/
│   │   └── kesiapan.ts         # Logika penyusun status readiness (/ready)
│   ├── logger/
│   │   └── logger.ts           # Logger JSON terstruktur + redaksi data sensitif
│   ├── middleware/
│   │   ├── not-found.middleware.ts       # Handler 404 route tidak ditemukan
│   │   ├── request-context.middleware.ts # UUID X-Request-Id & access log
│   │   └── security.middleware.ts        # helmet, cors, dan rate limiter
│   ├── routes/
│   │   ├── buku.routes.ts      # CRUD buku & filter minStok
│   │   └── health.routes.ts    # GET /health & GET /ready
│   ├── types/
│   │   └── express.d.ts        # Augmentasi Request (requestId, user)
│   └── validation/
│       └── buku.validation.ts  # Validasi body buku, param :id, query minStok
└── tests/
    ├── unit/
    │   ├── validasi.test.ts    # Uji validasi input buku, id, minStok
    │   ├── env-kesiapan.test.ts# Uji validasi env, redaksi log, susunKesiapan
    │   └── openapi.test.ts     # Uji konsistensi kontrak & example OpenAPI 3.1
    └── integration/
        ├── buku.test.ts        # Uji auth, RBAC, CRUD, CORS, 413, 429
        ├── docs.test.ts        # Uji /openapi.json dan /docs
        └── ready-persistensi.test.ts # Uji /ready, persistensi SQLite, 404/400
```

Berkas/direktori lokal yang **tidak** disertakan di Git (diatur dalam `.gitignore`): `node_modules/`, `dist/`, `.env` (beserta `.env.*` kecuali `.env.example`), `prisma/dev.db`, `*.db`, `*.db-journal`, dan `logs/`.

## Pengujian

Seluruh perintah verifikasi di bawah dijalankan pada **2 Januari 2027** di Windows PowerShell menggunakan Node.js **`v24.15.0`** dan Prisma **`v6.19.3`**.

### Ringkasan Hasil Eksekusi

| Perintah atau skenario                                         | Hasil aktual                                                                                                                                  |
| :------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install`                                                  | Lulus (`added 145 packages, and audited 146 packages in 1m`; laporan audit: `4 high severity vulnerabilities`)                                |
| `npx prisma generate`                                          | Lulus; Prisma Client `v6.19.3` dihasilkan ke `.\node_modules\@prisma\client` (`116ms`)                                                        |
| `npx prisma migrate dev --name init`                           | Lulus; SQLite `prisma/dev.db` dibuat dan migration `20270102114812_init` diterapkan                                                           |
| `npm run seed` (dijalankan 2 kali)                             | Lulus & idempoten: `{"pesan":"seed selesai (idempoten)","users":["admin@example.com","mhs@example.com"],"jumlahBuku":4}`                      |
| `npm run typecheck`                                            | Lulus (`tsc --noEmit`, `0` error)                                                                                                             |
| `npm test`                                                     | **21 test lulus, 0 gagal, 0 skipped** dalam **8 suite** (`7059.0644 ms`)                                                                      |
| `npm run build`                                                | Lulus (`0` error); menghasilkan `dist/server.js`                                                                                              |
| `npm run preflight` (mode `development`)                       | Lulus (`exit code 0`): `envLokal: true`, `jwtSecretValid: true`, `buildSiap: true`, `prismaClientSiap: true`, `peringatan: []`, `masalah: []` |
| `npm start` (smoke test server hasil build & `Ctrl+C`)         | _Belum dijalankan ulang pada hasil build terbaru ini_                                                                                         |
| `npm run preflight` (`NODE_ENV=production` dengan placeholder) | _Belum dijalankan ulang pada hasil build terbaru ini_                                                                                         |

### Rincian 21 Pengujian Otomatis (`npm test`)

**Integration Tests (9 test — 3 suite):**

- **`Integrasi auth, RBAC, CRUD buku, dan keamanan` (`tests/integration/buku.test.ts` — 4/4 lulus, `1348.3584 ms`):**
  1. `GET /health` mengembalikan `200` dengan `X-Request-Id` konsisten (`12.3526 ms`)
  2. Registrasi membuat `mahasiswa`, menolak duplikat `409`, dan login mengembalikan JWT (`391.8137 ms`)
  3. Menjalankan CRUD penuh, filter `minStok`, serta kasus `401`/`403`/`400`/`404`/`409` (`95.015 ms`)
  4. Menolak payload `>10KB` (`413`), origin CORS asing (`403`), dan rate limit (`429`) (`86.7656 ms`)
- **`Endpoint dokumentasi API` (`tests/integration/docs.test.ts` — 2/2 lulus, `858.451 ms`):** 5. `GET /openapi.json` mengembalikan OpenAPI `3.1.0` dengan `Cache-Control: no-store` (`109.6931 ms`) 6. `GET /docs` mengembalikan halaman HTML daftar endpoint termasuk `/ready` (`16.6171 ms`)
- **`Endpoint /ready, persistensi SQLite, dan error lintas endpoint` (`tests/integration/ready-persistensi.test.ts` — 3/3 lulus, `811.2745 ms`):** 7. `GET /ready` mengembalikan `200` dan sesuai kontrak OpenAPI `ResponsReady` (`16.1764 ms`) 8. Data bertahan di SQLite setelah disconnect dan reconnect (`48.1824 ms`) 9. Endpoint tidak ada (`404`) dan JSON rusak (`400`) memakai format error konsisten (`12.5399 ms`)

**Unit Tests (12 test — 5 suite):**

- **`Validasi environment (bacaKonfigurasi)` (`tests/unit/env-kesiapan.test.ts` — 2/2 lulus, `7.1859 ms`):** 10. Melaporkan seluruh kesalahan konfigurasi sekaligus (`3.7062 ms`) 11. Membekukan konfigurasi valid dan menolak placeholder `JWT_SECRET` di `production` (`0.971 ms`)
- **`Penyamaran DATABASE_URL dan redaksi log` (`tests/unit/env-kesiapan.test.ts` — 2/2 lulus, `104.7239 ms`):** 12. Menyamarkan kredensial tanpa merusak path SQLite (`1.0019 ms`) 13. Meredaksi field sensitif di logger (`103.1746 ms`)
- **`Penyusun readiness (susunKesiapan)` (`tests/unit/env-kesiapan.test.ts` — 1/1 lulus, `2.3342 ms`):** 14. Mengembalikan `siap` saat database terhubung dan `belum_siap` saat gagal (`2.0783 ms`)
- **`Kontrak OpenAPI 3.1` (`tests/unit/openapi.test.ts` — 3/3 lulus, `25.481 ms`):** 15. Memuat versi `3.1.0` dan seluruh endpoint inti termasuk `/ready` (`1.7308 ms`) 16. Seluruh `example` pada `components.schemas` cocok dengan skemanya (`15.7469 ms`) 17. Seluruh `$ref` response dan `example` pada `paths` cocok dengan skemanya (`4.8413 ms`)
- **`Validasi input buku` (`tests/unit/validasi.test.ts` — 4/4 lulus, `29.1586 ms`):** 18. Menerima data buku baru valid, men-trim spasi, serta default `stok` `0` (`8.0767 ms`) 19. Menolak field asing, `tahun` bukan integer, dan `stok` negatif (`0.7323 ms`) 20. Menolak body `PATCH` kosong dan menerima pembaruan parsial valid (`12.2011 ms`) 21. Memvalidasi parameter `id` dan query `minStok` secara ketat (`4.6609 ms`)

### Output Aktual `npm run preflight` (Mode `development`)

```json
{
  "node": "24.15.0",
  "envLokal": true,
  "lingkungan": "development",
  "namaAplikasi": "rest-api-manajemen-buku",
  "versi": "1.0.0",
  "port": 3008,
  "logLevel": "info",
  "corsOrigins": [
    "http://localhost:5173",
    "[http://127.0.0.1:5173](http://127.0.0.1:5173)"
  ],
  "databaseUrl": "file:./dev.db",
  "jwtSecretValid": true,
  "buildSiap": true,
  "prismaClientSiap": true,
  "peringatan": [],
  "masalah": []
}
```

### Catatan Peringatan Selama Pengujian

- Pada `npm test` muncul peringatan `WRN_ERL_DEPRECATED_DEFAULT_EXPORT` dari `express-rate-limit` (import default akan diganti menjadi named export `{ rateLimit }` pada versi mayor berikutnya), namun tidak menggagalkan build maupun pengujian.
- Pada `npm install` terdapat laporan `4 high severity vulnerabilities`. `npm audit fix --force` sengaja tidak dijalankan agar tidak memicu kenaikan versi breaking pada dependency.

## Keamanan dan Keandalan

- **Validasi:** Seluruh masukan JSON, parameter `:id`, dan query `minStok` diperiksa oleh `src/validation/buku.validation.ts` dan `src/auth/auth.validation.ts` sebelum menyentuh database; field asing dan tipe tidak sesuai langsung ditolak (`400 VALIDATION_ERROR`). Konfigurasi environment divalidasi fail-fast dan dibekukan (`Object.freeze`) di `src/config/validasi.ts`.
- **Authentication & authorization:** Password di-hash menggunakan `bcryptjs` (cost factor `10`) dan tidak pernah dikembalikan dalam response. Token JWT ditandatangani dan diverifikasi eksplisit dengan algoritma `HS256`. Seluruh endpoint `/buku` wajib Bearer JWT, sedangkan `POST`, `PATCH`, dan `DELETE` dibatasi role `admin`. Dilengkapi `helmet`, allowlist CORS (`CORS_ORIGINS`), batas body JSON `10kb`, dan rate limiting (`POST /buku`: 3/10 detik; `/auth/*`: 10/60 detik).
- **Error handling & logging:** Seluruh kesalahan diproses terpusat oleh `src/errors/error-handler.ts` dengan format JSON konsisten tanpa membocorkan stack trace ke client. `src/logger/logger.ts` menulis log JSON satu baris (`info`/`debug` ke `stdout`, `warn`/`error` ke `stderr`), menyertakan `requestId`, meredaksi kunci sensitif (`password`, `passwordHash`, `authorization`, `token`, `accessToken`, `refreshToken`, `jwtSecret`, `jwt_secret`, `secret`, `cookie`, `set-cookie`, `apiKey`, `api_key`), dan menyamarkan kredensial pada `DATABASE_URL` melalui `samarkanDatabaseUrl`.
- **Health check & shutdown:** `GET /health` memeriksa liveness proses tanpa query database; `GET /ready` menjalankan `SELECT 1` ke SQLite dan mengembalikan `503 SERVICE_UNAVAILABLE` bila koneksi gagal. `server.ts` menangani `SIGINT` dan `SIGTERM` untuk menutup server HTTP dan memutus koneksi Prisma secara bersih dengan batas paksa `10_000 ms`, serta mencatat `unhandledRejection` dan `uncaughtException`.
- **Rahasia:** File `.env`, `node_modules/`, `dist/`, dan database lokal `*.db` dikecualikan melalui `.gitignore`. Variabel `JWT_SECRET` minimal 32 karakter dan nilai contoh pada `.env.example` ditolak saat `NODE_ENV=production`.

## Troubleshooting Singkat

- **`Konfigurasi environment tidak valid` saat startup:** Pastikan berkas `.env` sudah dibuat dari `.env.example` dan `DATABASE_URL` serta `JWT_SECRET` (minimal 32 karakter) terisi. Pada `NODE_ENV=production`, ganti placeholder `JWT_SECRET` dan pastikan `SEED_ADMIN_PASSWORD` / `SEED_MHS_PASSWORD` minimal 8 karakter.
- **Prisma Client belum tersedia:** Jalankan `npm run prisma:generate` lalu `npm run prisma:deploy` sebelum `npm run seed` atau `npm test`.
- **Port `3008` sudah dipakai (`EADDRINUSE`):** Hentikan proses server lama yang masih berjalan atau ubah nilai `PORT` di `.env`.
- **Terkena `429 TOO_MANY_REQUESTS` saat uji manual:** Tunggu `10 detik` untuk `POST /buku` atau `60 detik` untuk `/auth/*`, atau sesuaikan `POST_BUKU_RATE_LIMIT` / `AUTH_RATE_LIMIT` pada `.env` lokal.
- **Perintah `npm run preflight` menampilkan `dist/server.js belum dibangun`:** Jalankan `npm run build` terlebih dahulu.

## Deployment (Opsional)

Deployment online dan Docker tidak dilakukan karena bersifat opsional pada UAS ini; aplikasi dijalankan secara lokal menggunakan SQLite (`prisma/dev.db`). Jika kelak di-deploy pada layanan cloud dengan filesystem sementara (ephemeral), berkas SQLite lokal tidak cocok untuk penyimpanan data persisten sehingga perlu diganti ke database terkelola (misalnya PostgreSQL) dengan penyesuaian `provider` pada `prisma/schema.prisma`, `DATABASE_URL`, migration baru, serta pengujian ulang menyeluruh.
