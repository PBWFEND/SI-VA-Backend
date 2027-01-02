# API Sistem Informasi Perpustakaan — Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Faatin Ashri Widiatin |
| NIM | 240160221011 |
| Kelas | SI-VA |
| Lokasi folder | `UAS/` pada branch `240160221011` |

## Ringkasan Project

- **Masalah yang ditangani:** Pencatatan data buku perpustakaan yang masih manual menyulitkan pengelolaan koleksi, pengecekan stok, dan kontrol akses pengelola.
- **Pengguna atau pihak yang dilayani:** Admin/petugas perpustakaan (mengelola data buku) dan pengguna/anggota (melihat katalog buku).
- **Tujuan aplikasi:** Menyediakan REST API untuk autentikasi pengguna dan pengelolaan data buku perpustakaan (CRUD) dengan penyimpanan database yang persisten.
- **Batasan project:** Belum mencakup modul peminjaman/pengembalian, denda, upload cover buku, notifikasi, dan integrasi frontend produksi.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Mempelajari runtime Node.js, HTTP, struktur API Express, routing, controller/service, serta dasar penyimpanan data. Project awal berupa API buku sederhana.
- **Pertemuan 8 — Mini project:** Membangun mini project "Sistem Informasi Perpustakaan" dengan endpoint dasar pengelolaan buku (CRUD) sebagai fondasi domain project.
- **Pertemuan 9–15 — Pengembangan:** Project dikembangkan dengan autentikasi JWT (register/login), otorisasi berbasis role (`admin` dan `anggota`), validasi input, error handling terpusat dengan format respons konsisten, logging request (`requestId`), health/readiness check, test otomatis (unit + integrasi), dan dokumentasi OpenAPI. Final project ini melanjutkan domain yang sama (perpustakaan/buku) dengan penyimpanan SQLite persisten.

## Fitur dan Teknologi

- **Fitur utama:**
  - Registrasi dan login pengguna (JWT).
  - Role-based access control (`admin`, `anggota`). User pertama otomatis menjadi `admin`.
  - CRUD data buku (buat, lihat daftar/detail, perbarui, hapus) dengan proteksi role admin untuk operasi tulis.
  - Filter daftar buku berdasarkan judul (`?judul=`).
  - Health check (`GET /health`) dan readiness check (`GET /ready`) termasuk pengecekan database.
  - Validasi input dan respons error konsisten (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL_ERROR`).
  - Request ID (`X-Request-Id`) untuk pelacakan request.
- **Teknologi:** Node.js 24 (kompatibel >= 22.12), Express.js 5, TypeScript, SQLite (`node:sqlite` bawaan Node.js), JWT (`jsonwebtoken`), bcryptjs, dotenv.
- **Prasyarat:** Node.js >= 22.12 dan npm.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js >= 22.12 dan npm tersedia.

2. Pasang dependency:

   ```bash
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi nilai lokal yang diperlukan. Jangan commit `.env`.

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Bash:

   ```bash
   cp .env.example .env
   ```

4. Sesuaikan konfigurasi `.env` berdasarkan variabel yang tersedia pada `.env.example`. Database SQLite dibuat otomatis saat aplikasi dijalankan.

5. Jalankan pemeriksaan dan build:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

6. Jalankan aplikasi:

   ```bash
   npm start
   ```

   Server berjalan di `http://localhost:3016` (atau sesuai `PORT` di `.env`).

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `PORT` | Port HTTP server | Tidak |
| `JWT_SECRET` | Secret untuk tanda tangan JWT (minimal 16 karakter) | Ya |
| `JWT_EXPIRES_IN` | Masa berlaku token JWT | Tidak |
| `DB_PATH` | Path file database SQLite | Tidak |

Jangan cantumkan nilai secret pada tabel ini. Nilai lokal diatur pada `.env`, sedangkan `.env.example` berisi nama variabel dan contoh nonrahasia.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| GET | `/health` | Publik | Cek liveness service | 200 |
| GET | `/ready` | Publik | Cek kesiapan service + database | 200, 503 |
| POST | `/api/auth/register` | Publik | Registrasi user (user pertama jadi admin) | 201, 400, 409 |
| POST | `/api/auth/login` | Publik | Login dan mendapatkan JWT | 200, 400, 401 |
| GET | `/api/auth/me` | Bearer token (semua role) | Profil user saat ini | 200, 401 |
| GET | `/api/buku` | Publik | Daftar buku (opsional filter `?judul=`) | 200 |
| GET | `/api/buku/:id` | Publik | Detail buku | 200, 400, 404 |
| POST | `/api/buku` | Bearer token (admin) | Tambah buku baru | 201, 400, 401, 403, 409 |
| PATCH | `/api/buku/:id` | Bearer token (admin) | Perbarui data buku | 200, 400, 401, 403, 404 |
| DELETE | `/api/buku/:id` | Bearer token (admin) | Hapus buku | 200, 401, 403, 404 |

Dokumentasi API: [`docs/openapi.yaml`](./docs/openapi.yaml)

## Struktur dan Arsitektur

Alur request mengikuti pemisahan tanggung jawab: route memetakan endpoint, middleware menangani concern lintas-endpoint (requestId, auth, role), controller menangani request dan response HTTP, validation memeriksa input, service berisi aturan bisnis dan akses database, lalu error handler memusatkan respons error.

```mermaid
flowchart LR
    Client["Client"] --> ReqId["Middleware requestId"]
    ReqId --> Router["Express Router"]
    Router --> Auth["Middleware auth/role jika perlu"]
    Auth --> Controller["Controller"]
    Controller --> Validation["Validation"]
    Controller --> Service["Service"]
    Service --> DB[("SQLite Database")]
    Controller --> Success["Success response JSON"]
    Controller -. error .-> ErrorHandler["Central error handler"]
    Service -. error .-> ErrorHandler
    Auth -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error response JSON + requestId"]
```

## Pengujian

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm ci` | Berhasil, 96 packages ditambahkan, 0 vulnerabilities |
| `npm run typecheck` | Lulus (tanpa error) |
| `npm test` | Lulus (26 test, 0 gagal) |
| `npm run build` | Lulus (tsc build ke `dist/`) |
| `GET /health` | 200, `success: true`, `status: up` |
| `GET /ready` | 200, `status: siap`, `database: ok` |
| `GET /api/auth/me` tanpa token | 401, `code: UNAUTHORIZED` (integration test otomatis) |
| Register admin + login | 201/200, token JWT diterbitkan dan autentikasi berhasil |
| CRUD buku (admin) | Create 201, list/detail 200, update 200, delete 200 |
| Filter buku berdasarkan judul | 200, data buku sesuai kata kunci ditampilkan |
| Katalog buku tanpa token | 200, katalog dapat diakses secara publik |
| Input buku tidak valid | 400, `code: VALIDATION_ERROR`, ada `details` |
| Tanpa token saat create buku | 401, `code: UNAUTHORIZED` |
| Role anggota saat create buku | 403, `code: FORBIDDEN` |
| ID buku tidak valid / tidak ditemukan | 400 / 404 |
| Duplikat judul+penulis | 409, `code: CONFLICT` |
| JSON rusak / endpoint tidak dikenal | 400 / 404 dengan format error konsisten |
| Data tetap ada setelah koneksi DB dibuka ulang (simulasi restart) | Lulus (data buku masih terbaca) |
| Server dihentikan menggunakan sinyal SIGINT | Lulus, server berhenti secara normal |

### Contoh Request dan Response

**1. Register pengguna**

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "nama": "Admin Perpustakaan",
  "email": "admin@example.com",
  "password": "password123"
}
```

Hasil pengujian: `201 Created`. Pengguna pertama mendapatkan role `admin`.

**2. Login pengguna**

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Hasil pengujian: `200 OK` dan token JWT diterbitkan.

**3. Membuat buku sebagai admin**

```http
POST /api/buku
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

```json
{
  "judul": "Bumi Manusia",
  "penulis": "Pramoedya Ananta Toer",
  "stok": 5
}
```

Hasil pengujian: `201 Created`.

**4. Kasus negatif: membuat buku tanpa token**

```http
POST /api/buku
Content-Type: application/json
```

Hasil pengujian: `401 Unauthorized`.

Contoh bentuk respons:

```json
{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Token tidak ditemukan",
  "requestId": "contoh-request-id"
}
```

**5. Kasus negatif: anggota mencoba membuat buku**

Request menggunakan JWT milik pengguna dengan role `anggota`.

Hasil pengujian: `403 Forbidden`.

Contoh bentuk respons:

```json
{
  "success": false,
  "code": "FORBIDDEN",
  "message": "Akses ditolak",
  "requestId": "contoh-request-id"
}
```

Catatan: Contoh pesan `message` di atas mengikuti ilustrasi. Nilai persisnya harus sesuai dengan pesan pada `AppError` yang digunakan aplikasi. Field `details` hanya disertakan jika error memilikinya.

### Rincian Pengujian Otomatis

Pengujian otomatis terdiri dari 26 test yang dibagi menjadi:

| Jenis pengujian | Jumlah | Cakupan |
|:--|:--:|:--|
| Unit test konfigurasi | 4 | Validasi environment dan konfigurasi aplikasi |
| Unit test validasi | 5 | Validasi input autentikasi dan buku |
| Integration test | 17 | Endpoint, autentikasi, otorisasi, error handling, dan persistensi database |
| **Total** | **26** | **Semua test lulus** |

### Validasi Dokumentasi OpenAPI

Dokumentasi OpenAPI diperiksa menggunakan:

```bash
npx --yes @apidevtools/swagger-cli validate docs/openapi.yaml
```

Hasil:

```text
docs/openapi.yaml is valid
```

Validasi tersebut memastikan struktur YAML dan spesifikasi OpenAPI valid secara sintaksis.

### Kesimpulan Pengujian

Berdasarkan pengujian otomatis dan manual, aplikasi berhasil melewati seluruh 26 test. Endpoint utama berjalan sesuai fungsinya, operasi CRUD buku dapat dilakukan oleh admin, katalog dapat diakses secara publik, dan pembatasan hak akses anggota berjalan sesuai aturan. Persistensi data juga berhasil diperiksa melalui pengujian pembukaan ulang koneksi database.

Instalasi ulang dependency menggunakan `npm ci` berhasil dengan 0 vulnerabilities. Typecheck, seluruh 26 test, dan build tetap lulus setelah instalasi ulang.

## Keamanan dan Keandalan

- **Validasi:** Input register/login/buku divalidasi sebelum diproses service. Request tidak valid mengembalikan `400` dengan `details`.
- **Authentication/authorization:** JWT Bearer token digunakan untuk endpoint terlindungi. Endpoint tulis buku (`POST/PATCH/DELETE /api/buku`) dibatasi role `admin`; role `anggota` mendapat `403`.
- **Error handling dan logging:** Semua error ditangani melalui error handler terpusat. Respons error menggunakan format JSON yang konsisten, dengan field `success`, `code`, `message`, dan `requestId`. Field `details` disertakan jika tersedia. Error internal dicatat ke stderr tanpa membocorkan detail internal kepada client.
- **Request tracking:** Request memiliki `requestId` dan header `X-Request-Id` untuk membantu pelacakan.
- **Health check:** `GET /health` untuk liveness, `GET /ready` untuk readiness termasuk pemeriksaan koneksi database.
- **Rahasia:** Secret (misalnya `JWT_SECRET`) dibaca dari environment variable (`.env` lokal), tidak di-hardcode. `.env` di-ignore oleh Git; disediakan `.env.example`.

## Deployment (Opsional)

Deployment online tidak dilakukan karena bersifat opsional. Aplikasi dijalankan dan diuji secara lokal. Docker juga tidak disertakan sebagai syarat.

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Menggunakan SQLite melalui modul bawaan Node.js (`node:sqlite`) untuk penyimpanan data.
- **Alasan:** Memenuhi kebutuhan database persisten tanpa dependency native tambahan, mudah dijalankan lokal, dan tetap sesuai dengan syarat data tersimpan pada database.
- **Konsekuensi/batasan:** Cocok untuk skala kecil/pembelajaran; untuk produksi multi-instance perlu database server (misalnya PostgreSQL) dan strategi migrasi yang lebih formal.
- **Keputusan:** User pertama yang register otomatis menjadi `admin`.
- **Alasan:** Memudahkan bootstrap sistem tanpa seed manual akun admin.
- **Konsekuensi/batasan:** Perlu dikontrol pada lingkungan nyata (misalnya undangan/admin provisioning).
- **Perbaikan berikutnya:** Menambah modul peminjaman buku, pagination, refresh token, dan migrasi ke PostgreSQL bila dideploy.

## Penggunaan AI

AI (asisten coding) digunakan untuk membantu merapikan struktur project UAS, menulis boilerplate kode, dan menyusun draft dokumentasi/pengujian. Seluruh hasil diperiksa kembali dengan menjalankan `npm run typecheck`, `npm test`, `npm run build`, dan smoke test endpoint lokal untuk memastikan perilaku sesuai kebutuhan project.