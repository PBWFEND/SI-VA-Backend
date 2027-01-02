# Pertemuan 12 — Error Handling, Logging, Konfigurasi, dan Ketahanan Operasional

Repository ini merupakan pengembangan lanjutan dari proyek **REST API Manajemen Buku** (Pertemuan 8–11) pada mata kuliah Praktikum Pemrograman Berbasis Web Backend.

Seluruh lapisan keamanan dari Pertemuan 11 (validasi input, Prisma ORM, Helmet, CORS whitelist, JWT, RBAC, rate limiting, dan batas ukuran request body) tetap dipertahankan, lalu dilengkapi dengan lapisan ketahanan operasional Pertemuan 12 agar error konsisten, tidak membocorkan detail internal, mudah ditelusuri lewat log JSON, memvalidasi konfigurasi sejak startup, serta berhenti secara terkendali.

## 1. Identitas Proyek

| Keterangan         | Detail                                                               |
| ------------------ | -------------------------------------------------------------------- |
| Nama Proyek        | REST API Manajemen Buku                                              |
| Pertemuan          | 12 — Error Handling, Logging, Konfigurasi, dan Ketahanan Operasional |
| Mata Kuliah        | Praktikum Pemrograman Berbasis Web Backend                           |
| Nama               | Devaldy Dzikri Syach Mas'ud                                          |
| NIM                | 240160221050                                                         |
| Kelas / Repository | SI-VA / `SI-VA-Backend`                                              |
| Lokasi Folder      | `240160221050-DevaldyDS/pertemuan-12/tugas-ketahanan-operasional`    |
| Stack              | Node.js, Express.js 5, TypeScript, Prisma ORM 6, SQLite              |

## 2. Tujuan Pengembangan

1. Memanfaatkan propagasi error async bawaan Express 5 sehingga handler async tidak perlu dibungkus `try/catch` berulang.
2. Menerapkan kelas error aplikasi (`AppError`) yang memisahkan `statusCode`, `code`, `message`, `details`, dan flag `isOperational`.
3. Memusatkan seluruh penanganan kegagalan pada satu `errorHandler` dengan format JSON seragam dan `requestId`.
4. Memetakan error Prisma berdasarkan kode stabil (`P2002` menjadi `409 CONFLICT` dan `P2025` menjadi `404 NOT_FOUND`) tanpa membocorkan pesan internal database.
5. Menulis log terstruktur berformat JSON per baris lengkap dengan `waktu`, `tingkat`, `pesan`, konteks, redaksi nilai sensitif (`[REDACTED]`), serta pemisahan aliran `stdout` dan `stderr`.
6. Menyertakan `X-Request-Id` dan pencatatan durasi pemrosesan (`durasiMs`) pada setiap request.
7. Memvalidasi seluruh variabel environment satu kali saat startup dan membekukannya dengan `Object.freeze`.
8. Menangani penghentian terkendali (`SIGINT`/`SIGTERM`) dengan batas waktu paksa serta menangani `unhandledRejection` dan `uncaughtException`.
9. Menutup celah keamanan lanjutan dari Pertemuan 11 (rate limit pada `/auth/*`, validasi batas integer 32-bit, penguncian algoritma JWT `HS256`, serta validasi input `/auth/*` dengan `express-validator`).

## 3. Teknologi dan Dependensi

Tidak ada dependency npm baru yang ditambahkan pada Pertemuan 12; `randomUUID` dan `performance` menggunakan API bawaan Node.js.

| Teknologi / Library  | Versi      | Fungsi                                                      |
| -------------------- | ---------- | ----------------------------------------------------------- |
| Node.js              | Runtime JS | Menjalankan aplikasi backend (`node:crypto`, `performance`) |
| Express.js           | `^5.1.0`   | Framework REST API dengan penerusan otomatis error async    |
| TypeScript           | `^5.8.3`   | Bahasa pemrograman (`strict: true`, `module: NodeNext`)     |
| Prisma ORM           | `^6.19.0`  | Query database terparameterisasi & migrasi SQLite           |
| SQLite               | File DB    | Database lokal (`dev.db`)                                   |
| `jsonwebtoken`       | `^9.0.3`   | Autentikasi JWT (`HS256`, default TTL `15m`)                |
| `bcryptjs`           | `^3.0.3`   | Hashing dan verifikasi password (salt rounds `10`)          |
| `helmet`             | `^8.3.0`   | Pengamanan HTTP security headers                            |
| `cors`               | `^2.8.6`   | Whitelist origin lintas domain                              |
| `express-rate-limit` | `^8.7.5`   | Pembatasan jumlah request (`/buku` dan `/auth/*`)           |
| `express-validator`  | `^7.3.2`   | Validasi input body, parameter URL, dan query string        |
| `dotenv`             | `^16.4.7`  | Membaca file `.env` satu kali di modul konfigurasi          |
| `tsx`                | `^4.19.4`  | Eksekusi langsung file TypeScript                           |

## 4. Fitur Ketahanan Operasional dan Keamanan

### 4.1 Kelas Error Aplikasi (`src/errors/app-error.ts`)

`AppError` memisahkan `code` yang stabil untuk integrasi client dari `message` yang dapat disesuaikan:

| Helper Function                   | Status HTTP | `code`              | Penggunaan                                            |
| --------------------------------- | ----------- | ------------------- | ----------------------------------------------------- |
| `validationError(details, pesan)` | `400`       | `VALIDATION_ERROR`  | Validasi body, param `id`, dan query `minStok` gagal  |
| `unauthorizedError(pesan)`        | `401`       | `UNAUTHORIZED`      | Token kosong/tidak valid/kedaluwarsa atau login salah |
| `forbiddenError(pesan)`           | `403`       | `FORBIDDEN`         | Role tidak diizinkan atau origin CORS ditolak         |
| `notFoundError(pesan)`            | `404`       | `NOT_FOUND`         | Buku atau endpoint tidak ditemukan                    |
| `conflictError(pesan)`            | `409`       | `CONFLICT`          | Email sudah terdaftar atau bentrok unique constraint  |
| `tooManyRequestsError(pesan)`     | `429`       | `TOO_MANY_REQUESTS` | Melebihi batas rate limit                             |

Error pemrograman atau error non-operasional selalu dikembalikan sebagai `500 INTERNAL` dengan pesan umum `"Terjadi kesalahan pada server"`.

### 4.2 Error Handler Terpusat (`src/errors/error-handler.ts`)

Seluruh kegagalan—baik dari handler async (Express 5), middleware (`next(error)`), penolakan CORS, `notFoundHandler`, body parser, maupun Prisma—bermuara di satu middleware error handler dengan urutan pemetaan:

| Sumber Error                                            | Status HTTP  | `code`             | Pesan ke Client                                   |
| ------------------------------------------------------- | ------------ | ------------------ | ------------------------------------------------- |
| `AppError` operasional (`< 500`)                        | Sesuai error | Sesuai error       | Pesan aman dari `AppError` (+ `details` bila ada) |
| Body JSON rusak (`entity.parse.failed` / `SyntaxError`) | `400`        | `VALIDATION_ERROR` | `Body JSON tidak valid`                           |
| Body melebihi `10kb` (`entity.too.large`)               | `413`        | `VALIDATION_ERROR` | `Ukuran request terlalu besar. Maksimal 10 KB.`   |
| Prisma `P2002` (unique constraint `(judul, penulis)`)   | `409`        | `CONFLICT`         | `Data dengan nilai unik tersebut sudah ada`       |
| Prisma `P2025` (record tidak ditemukan)                 | `404`        | `NOT_FOUND`        | `Resource tidak ditemukan`                        |
| Error lain / `isOperational = false`                    | `500`        | `INTERNAL`         | `Terjadi kesalahan pada server`                   |

Format response error seragam:

```json
{
  "success": false,
  "code": "CONFLICT",
  "message": "Data dengan nilai unik tersebut sudah ada",
  "requestId": "uuid-request"
}
```

Status `4xx` dicatat pada tingkat `warn` tanpa stack trace, sedangkan status `5xx` dicatat pada tingkat `error` lengkap dengan `errorMessage` dan `stack` (hanya di server, tidak dikirim ke client).

### 4.3 Logging Terstruktur & Redaksi (`src/logger/logger.ts`)

Logger menulis **satu objek JSON per baris** dengan field `waktu` (ISO 8601), `tingkat` (`debug`, `info`, `warn`, `error`), `pesan`, dan konteks tambahan:

- `debug` dan `info` ditulis ke `stdout`.
- `warn` dan `error` ditulis ke `stderr`.
- Output disaring berdasarkan ambang `LOG_LEVEL`.
- Fungsi `redaksi()` mengganti nilai secara rekursif menjadi `"[REDACTED]"` pada kunci sensitif (tidak peka huruf besar/kecil): `password`, `passwordhash`, `authorization`, `token`, `accesstoken`, `refreshtoken`, `jwtsecret`, `jwt_secret`, `secret`, `cookie`, `set-cookie`, `apikey`, dan `api_key`.

Pada endpoint `POST /auth/register`, terdapat log `debug` yang menyertakan `password` guna membuktikan proses redaksi berjalan saat `LOG_LEVEL=debug`.

### 4.4 Korelasi Request & Durasi (`src/middleware/request-context.middleware.ts`)

Dipasang paling awal di `app.ts` sebelum seluruh middleware keamanan dan routing agar request yang ditolak oleh CORS, JSON parser, auth, maupun validasi tetap terlacak:

- `beriRequestId` membuat UUID v4 via `randomUUID()`, menyimpannya pada `req.requestId`, dan mengirim header `X-Request-Id`.
- `catatAkses` mengukur waktu dengan `performance.now()` dan menulis log `info` `"request selesai"` pada event `finish` berisi `requestId`, `method`, `path`, `status`, dan `durasiMs`.

### 4.5 Validasi Konfigurasi Environment (`src/config/env.ts`)

Seluruh `process.env` dibaca satu kali melalui modul `src/config/env.ts`, divalidasi saat startup (proses berhenti bila tidak valid), lalu dibekukan dengan `Object.freeze`:

| Variabel         | Wajib | Default                                       | Aturan Validasi                             |
| ---------------- | ----- | --------------------------------------------- | ------------------------------------------- |
| `NODE_ENV`       | Tidak | `development`                                 | `development`, `test`, atau `production`    |
| `PORT`           | Tidak | `3008`                                        | Bilangan bulat `1–65535`                    |
| `DATABASE_URL`   | Ya    | —                                             | String tidak boleh kosong (`file:./dev.db`) |
| `JWT_SECRET`     | Ya    | —                                             | String minimal `32` karakter                |
| `JWT_EXPIRES_IN` | Tidak | `15m`                                         | Format angka positif + `ms\|s\|m\|h\|d`     |
| `LOG_LEVEL`      | Tidak | `info`                                        | `debug`, `info`, `warn`, atau `error`       |
| `CORS_ORIGINS`   | Tidak | `http://localhost:5173,http://127.0.0.1:5173` | Daftar URL `http:`/`https:` dipisah koma    |

### 4.6 Penghentian Terkendali & Error Proses (`server.ts`)

- Menangani sinyal `SIGINT` dan `SIGTERM` dengan guard `sedangBerhenti` agar shutdown tidak berjalan dua kali.
- Menutup penerimaan koneksi baru (`server.close`), lalu memutus koneksi database (`prisma.$disconnect()`), dan keluar dengan exit code `0`.
- Dilengkapi timer batas waktu paksa `10_000` ms (`unref()`) agar proses tidak menggantung bila ada request macet.
- `unhandledRejection` dicatat pada tingkat `error` agar penyebab penolakan Promise terlihat.
- `uncaughtException` dicatat pada tingkat `error`, lalu memicu `tutupDenganAman("uncaughtException", 1)` karena kondisi memori/proses tidak dapat dijamin konsisten.

### 4.7 Lapisan Keamanan (P11 + Penguatan P12)

- **Helmet & CORS (`src/middleware/security.middleware.ts`)**: `helmet()` aktif global; CORS hanya mengizinkan origin dalam `CORS_ORIGINS` (request tanpa `Origin` seperti Postman/`curl.exe` diizinkan), membuka `exposedHeaders` `X-Request-Id`, `RateLimit`, dan `RateLimit-Policy`, serta menolak origin asing lewat `forbiddenError` (`403`).
- **Rate Limiting (`src/middleware/rate-limit.middleware.ts`)**:
  - `POST /buku`: maks `3` request per `10` detik per IP (`429 TOO_MANY_REQUESTS`).
  - `POST /auth/register` dan `POST /auth/login`: maks `10` request per `60` detik per IP (`429 TOO_MANY_REQUESTS`).
- **Validasi Input (`src/middleware/validation.middleware.ts`)**:
  - `judul`: string, `3–150` karakter (di-trim).
  - `penulis`: string, `3–100` karakter (di-trim).
  - `tahun`: integer aman `1000–2100`.
  - `stok`: integer aman `0–2147483647` (opsional).
  - Param `id`: bilangan bulat positif maks `2147483647`.
  - Query `minStok` (`GET /buku`): opsional, bilangan bulat `0–2147483647`.
  - Auth: `email` maks `254` karakter dengan format valid; `password` `8–72` karakter (register) dan `1–72` karakter (login).
  - Field asing ditolak pada semua endpoint JSON; `PATCH /buku/:id` wajib mengirim minimal satu field.
- **JWT & RBAC (`src/middleware/auth.middleware.ts`, `src/auth/auth.service.ts`)**:
  - Signing dan verifikasi JWT dikunci secara eksplisit pada algoritma `HS256`.
  - Seluruh endpoint `/buku` wajib Bearer token valid; `POST`, `PATCH`, dan `DELETE /buku` khusus role `admin`.
  - Registrasi selalu memakai role default `mahasiswa`.
- **Database Schema (`prisma/schema.prisma`)**:
  - `model Buku` memiliki `@@unique([judul, penulis])` untuk menjaga keunikan data buku sekaligus menguji pemetaan Prisma `P2002`.

## 5. Struktur Folder

```text
tugas-ketahanan-operasional/
├── prisma/
│   ├── migrations/
│   ├── dev.db                    # Lokal saja (di-ignore Git)
│   └── schema.prisma
├── src/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.routes.ts
│   │   └── auth.service.ts
│   ├── config/
│   │   └── env.ts
│   ├── controller/
│   │   └── buku.controller.ts
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-handler.ts
│   ├── logger/
│   │   └── logger.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── not-found.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   ├── request-context.middleware.ts
│   │   ├── security.middleware.ts
│   │   └── validation.middleware.ts
│   ├── routes/
│   │   └── buku.routes.ts
│   └── service/
│       └── buku.service.ts
├── .env                          # Lokal saja (di-ignore Git)
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── package.json
├── package-lock.json
├── prisma.config.ts
├── readme.md
├── server.ts
└── tsconfig.json
```

## 6. Peta Kegagalan Endpoint

| Endpoint                | Autentikasi / Role                | Skenario Kegagalan                           | Sumber         | Status | `code`              | Log Server          |
| ----------------------- | --------------------------------- | -------------------------------------------- | -------------- | ------ | ------------------- | ------------------- |
| `GET /health`           | Publik                            | Origin CORS tidak terdaftar                  | Client (`4xx`) | `403`  | `FORBIDDEN`         | `warn`              |
| `POST /auth/register`   | Publik (`authLimiter`)            | Email/password tidak valid atau field asing  | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `POST /auth/register`   | Publik (`authLimiter`)            | Email sudah terdaftar (`P2002` di service)   | Client (`4xx`) | `409`  | `CONFLICT`          | `warn`              |
| `POST /auth/register`   | Publik (`authLimiter`)            | >10 request / 60 detik                       | Client (`4xx`) | `429`  | `TOO_MANY_REQUESTS` | `warn`              |
| `POST /auth/login`      | Publik (`authLimiter`)            | Format input tidak valid                     | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `POST /auth/login`      | Publik (`authLimiter`)            | Email atau password salah                    | Client (`4xx`) | `401`  | `UNAUTHORIZED`      | `warn`              |
| `POST /auth/login`      | Publik (`authLimiter`)            | >10 request / 60 detik                       | Client (`4xx`) | `429`  | `TOO_MANY_REQUESTS` | `warn`              |
| `GET /buku`             | JWT                               | Token tidak ada / tidak valid / kedaluwarsa  | Client (`4xx`) | `401`  | `UNAUTHORIZED`      | `warn`              |
| `GET /buku?minStok=...` | JWT                               | `minStok` bukan integer `>= 0`               | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `GET /buku/:id`         | JWT                               | `id` tidak valid / melebihi `2147483647`     | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `GET /buku/:id`         | JWT                               | Buku tidak ditemukan (`notFoundError`)       | Client (`4xx`) | `404`  | `NOT_FOUND`         | `warn`              |
| `POST /buku`            | JWT + `admin` (`postBukuLimiter`) | Role `mahasiswa`                             | Client (`4xx`) | `403`  | `FORBIDDEN`         | `warn`              |
| `POST /buku`            | JWT + `admin` (`postBukuLimiter`) | Body JSON rusak                              | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `POST /buku`            | JWT + `admin` (`postBukuLimiter`) | Payload > `10kb`                             | Client (`4xx`) | `413`  | `VALIDATION_ERROR`  | `warn`              |
| `POST /buku`            | JWT + `admin` (`postBukuLimiter`) | Field tidak valid atau field asing           | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `POST /buku`            | JWT + `admin` (`postBukuLimiter`) | Duplikat `(judul, penulis)` (Prisma `P2002`) | Client (`4xx`) | `409`  | `CONFLICT`          | `warn`              |
| `POST /buku`            | JWT + `admin` (`postBukuLimiter`) | >3 request / 10 detik                        | Client (`4xx`) | `429`  | `TOO_MANY_REQUESTS` | `warn`              |
| `PATCH /buku/:id`       | JWT + `admin`                     | Role `mahasiswa`                             | Client (`4xx`) | `403`  | `FORBIDDEN`         | `warn`              |
| `PATCH /buku/:id`       | JWT + `admin`                     | `id` atau body update tidak valid / kosong   | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `PATCH /buku/:id`       | JWT + `admin`                     | Buku tidak ditemukan (Prisma `P2025`)        | Client (`4xx`) | `404`  | `NOT_FOUND`         | `warn`              |
| `DELETE /buku/:id`      | JWT + `admin`                     | Role `mahasiswa`                             | Client (`4xx`) | `403`  | `FORBIDDEN`         | `warn`              |
| `DELETE /buku/:id`      | JWT + `admin`                     | `id` tidak valid                             | Client (`4xx`) | `400`  | `VALIDATION_ERROR`  | `warn`              |
| `DELETE /buku/:id`      | JWT + `admin`                     | Buku tidak ditemukan (Prisma `P2025`)        | Client (`4xx`) | `404`  | `NOT_FOUND`         | `warn`              |
| Route tidak dikenal     | Publik                            | Path tidak terdaftar (`notFoundHandler`)     | Client (`4xx`) | `404`  | `NOT_FOUND`         | `warn`              |
| Semua endpoint          | —                                 | Error tak terduga / bug / DB terputus        | Server (`5xx`) | `500`  | `INTERNAL`          | `error` (+ `stack`) |

## 7. Instalasi dan Menjalankan Proyek

Masuk ke folder proyek di dalam repository `SI-VA-Backend`:

```powershell
cd 240160221050-DevaldyDS/pertemuan-12/tugas-ketahanan-operasional
npm install
Copy-Item .env.example .env
```

Isi `JWT_SECRET` pada file `.env` dengan string acak minimal 32 karakter (contoh generator dengan Node.js):

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Contoh isi `.env`:

```env
NODE_ENV=development
PORT=3008
DATABASE_URL="file:./dev.db"
JWT_SECRET="isi_dengan_hasil_random_minimal_32_karakter"
JWT_EXPIRES_IN="15m"
LOG_LEVEL=info
CORS_ORIGINS=http://localhost:5173,[http://127.0.0.1:5173](http://127.0.0.1:5173)
```

Lakukan migrasi database, generate Prisma Client, build TypeScript, lalu jalankan server:

```powershell
npx prisma migrate dev --name add_unique_judul_penulis
npx prisma generate
npm run build
npm start
```

Server berjalan pada `http://localhost:3008`.

## 8. Pengujian dan Verifikasi (PowerShell)

Gunakan `curl.exe` agar tidak bentrok dengan alias `curl` bawaan PowerShell.

### 8.1 Persiapan Akun Uji (`admin` & `mahasiswa`)

```powershell
'{"email":"admin.p12@example.com","password":"Password123!"}' | curl.exe -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" --data-binary "@-"
'{"email":"mhs.p12@example.com","password":"Password123!"}' | curl.exe -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" --data-binary "@-"
'{"email":"mhs.p12@example.com","password":"Password123!"}' | curl.exe -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" --data-binary "@-"

@'
import "dotenv/config";
import { prisma } from "./client.js";
await prisma.user.update({
  where: { email: "admin.p12@example.com" },
  data: { role: "admin" },
});
await prisma.$disconnect();
'@ | Set-Content -Path "_set-admin.ts" -Encoding UTF8
npx tsx _set-admin.ts
Remove-Item _set-admin.ts

$TOKEN_ADMIN = ('{"email":"admin.p12@example.com","password":"Password123!"}' | curl.exe -s -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" --data-binary "@-" | ConvertFrom-Json).data.accessToken
$TOKEN_MHS = ('{"email":"mhs.p12@example.com","password":"Password123!"}' | curl.exe -s -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" --data-binary "@-" | ConvertFrom-Json).data.accessToken
```

### 8.2 Ringkasan Skenario Pengujian Endpoint

| No. | Skenario Uji                        | Perintah Ringkas                                                              | Status | `code`              |
| --- | ----------------------------------- | ----------------------------------------------------------------------------- | ------ | ------------------- |
| 1   | Health check + `X-Request-Id`       | `curl.exe -i http://localhost:3008/health`                                    | `200`  | —                   |
| 2   | CORS diizinkan                      | `curl.exe -i -H "Origin: http://localhost:5173" http://localhost:3008/health` | `200`  | —                   |
| 3   | CORS ditolak                        | `curl.exe -i -H "Origin: https://evil.example" http://localhost:3008/health`  | `403`  | `FORBIDDEN`         |
| 4   | Tanpa token JWT                     | `curl.exe -i http://localhost:3008/buku`                                      | `401`  | `UNAUTHORIZED`      |
| 5   | RBAC `mahasiswa` akses `POST /buku` | `POST /buku` dengan `$TOKEN_MHS`                                              | `403`  | `FORBIDDEN`         |
| 6   | Email register duplikat             | `POST /auth/register` ulang email sama                                        | `409`  | `CONFLICT`          |
| 7   | Query `minStok` tidak valid         | `GET /buku?minStok=abc` dengan `$TOKEN_ADMIN`                                 | `400`  | `VALIDATION_ERROR`  |
| 8   | Buku tidak ada (`AppError`)         | `GET /buku/999` dengan `$TOKEN_ADMIN`                                         | `404`  | `NOT_FOUND`         |
| 9   | Update buku tidak ada (`P2025`)     | `PATCH /buku/999` body `{"stok":10}`                                          | `404`  | `NOT_FOUND`         |
| 10  | Hapus buku tidak ada (`P2025`)      | `DELETE /buku/999`                                                            | `404`  | `NOT_FOUND`         |
| 11  | Endpoint tidak ada                  | `curl.exe -i http://localhost:3008/tidak-ada`                                 | `404`  | `NOT_FOUND`         |
| 12  | Body JSON rusak                     | `POST /buku` body `{broken`                                                   | `400`  | `VALIDATION_ERROR`  |
| 13  | Payload > `10kb`                    | `POST /buku` string `12000` karakter                                          | `413`  | `VALIDATION_ERROR`  |
| 14  | Tambah buku valid                   | `POST /buku` data Clean Code                                                  | `201`  | —                   |
| 15  | Tambah buku duplikat (`P2002`)      | Ulangi `POST /buku` Clean Code                                                | `409`  | `CONFLICT`          |
| 16  | Body buku tidak valid               | `POST /buku` `{"judul":"","penulis":"X","tahun":999,"stok":-1}`               | `400`  | `VALIDATION_ERROR`  |
| 17  | Rate limit `POST /buku`             | Request ke-4 dalam `10` detik                                                 | `429`  | `TOO_MANY_REQUESTS` |

### 8.3 Pengujian Operasional Server

```powershell
# 1. Validasi konfigurasi gagal saat startup (berhenti sebelum listen)
$env:PORT = "abc"
npm start
Remove-Item Env:PORT

# 2. Uji LOG_LEVEL=debug (tampil redaksi password)
$env:LOG_LEVEL = "debug"
npm start
# Kirim POST /auth/register, cek terminal lalu hentikan dengan Ctrl+C

# 3. Uji LOG_LEVEL=warn (log info "server berjalan" & "request selesai" disembunyikan)
$env:LOG_LEVEL = "warn"
npm start
# Akses GET /health (tidak tercatat) dan GET /tidak-ada (tercatat warn), lalu Ctrl+C
Remove-Item Env:LOG_LEVEL
```

### 8.4 Format Baris Log JSON (Ilustrasi Sesuai Implementasi)

```json
{"waktu":"2027-01-02T04:20:00.000Z","tingkat":"info","pesan":"server berjalan","url":"http://localhost:3008","env":"development","logLevel":"info"}
{"waktu":"2027-01-02T04:20:05.120Z","tingkat":"debug","pesan":"memproses registrasi pengguna","requestId":"11111111-1111-4111-8111-111111111111","email":"uji.redaksi@example.com","password":"[REDACTED]"}
{"waktu":"2027-01-02T04:20:08.340Z","tingkat":"warn","pesan":"request ditolak","requestId":"22222222-2222-4222-8222-222222222222","method":"POST","path":"/buku","statusCode":409,"code":"CONFLICT","errorName":"PrismaClientKnownRequestError"}
{"waktu":"2027-01-02T04:20:08.342Z","tingkat":"info","pesan":"request selesai","requestId":"22222222-2222-4222-8222-222222222222","method":"POST","path":"/buku","status":409,"durasiMs":12.45}
{"waktu":"2027-01-02T04:21:00.000Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGINT"}
{"waktu":"2027-01-02T04:21:00.015Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGINT"}
```

Contoh error startup saat `PORT=abc`:

```text
Error: Konfigurasi PORT harus bilangan bulat 1-65535, diterima "abc"
```

_(Ganti blok ilustrasi log di atas dengan tangkapan log JSON asli dari terminal setelah pengujian lokal selesai dijalankan.)_

## 9. Catatan Singkat Konsep Pertemuan 12

- **Express 5 async error**: Handler async tidak lagi membutuhkan `try/catch` lokal karena Promise yang ditolak otomatis diteruskan ke `errorHandler`.
- **Error operasional vs pemrograman**: Error operasional (`4xx`) berasal dari request/kondisi bisnis dan diberi pesan aman; error pemrograman (`5xx`) dicatat lengkap di server namun client hanya menerima pesan umum.
- **Alasan `uncaughtException` menghentikan proses**: Setelah exception tidak tertangkap, state aplikasi di memori tidak lagi terjamin konsisten; sebaliknya `unhandledRejection` dicatat agar penyebabnya terdiagnosis tanpa selalu mematikan layanan seketika.
- **Alasan validasi env saat startup**: Mencegah aplikasi tampak berjalan dengan nilai salah dan gagal secara mendadak saat request pertama masuk.

## 10. Pengelolaan Keamanan Repository

Pastikan file dan folder berikut **tidak** ikut di-commit ke GitHub:

- `node_modules/`
- `.env`
- `prisma/dev.db` (serta `*.db`, `*.db-journal`)
- `prisma/generated/`
- `dist/`

File yang **wajib** ikut di-commit: `.env.example`, `.gitignore`, seluruh source code, `package.json`, `package-lock.json`, `tsconfig.json`, `prisma.config.ts`, `prisma/schema.prisma`, `prisma/migrations/`, dan `readme.md`.

## 11. Pemanfaatan AI sebagai Coding Assistant

Dalam pengerjaan tugas ini, Google Gemini digunakan sebagai asisten untuk:

1. Meninjau celah keamanan dan dokumentasi dari proyek Pertemuan 11 (`authLimiter`, batas integer 32-bit, validasi startup `JWT_SECRET`, penguncian `HS256`, dan `.env.example`).
2. Membantu merancang struktur modular Pertemuan 12 (`src/config/env.ts`, `src/logger/logger.ts`, `src/errors/app-error.ts`, `src/errors/error-handler.ts`, serta pemisahan middleware `request-context`, `security`, dan `not-found`).
3. Menyusun daftar skenario pengujian `curl.exe` di PowerShell, peta kegagalan endpoint, dan kerangka dokumentasi `readme.md`.

Kredensial rahasia tidak dianjurkan dikirim ke layanan AI (gunakan ulang `JWT_SECRET` baru apabila proyek nanti dipakai di luar pengujian lokal). Setiap perilaku endpoint, kode error, redaksi log, validasi environment, dan shutdown tetap wajib diverifikasi langsung menggunakan terminal sebelum dikumpulkan.

---
