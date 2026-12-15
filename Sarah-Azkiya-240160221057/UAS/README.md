# Sistem Informasi Perpustakaan — Final Project Backend

## Identitas

| Informasi | Isi |
| :--- | :--- |
| **Nama** | Sarah Azkiya |
| **NIM** | 240160221057 |
| **Kelas** | SI-VA |
| **Kelompok** | Kelompok 6 (Raihan Anugrah Pratama — 240160221036, Yosep Adipura Herdi — 240160221048, Sarah Azkiya — 240160221057) |
| **Lokasi folder** | `Sarah-Azkiya-240160221057/UAS/` pada branch `240160221057` |

---

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan katalog buku, keanggotaan perpustakaan, serta pencatatan peminjaman dan pengembalian buku memerlukan validasi ketat, kontrol hak akses antar-peran (`staf`, `dosen`, `mahasiswa`), keamanan endpoint API, serta jaminan konsistensi stok agar stok buku tidak pernah menjadi negatif akibat peminjaman berlebih.
- **Pengguna atau pihak yang dilayani:**
  1. **Staf Perpustakaan (`staf`):** Mengelola penuh katalog buku, data anggota, dan mencatat transaksi peminjaman serta pengembalian buku.
  2. **Dosen (`dosen`):** Membaca katalog buku/anggota/transaksi serta mengusulkan/menambah referensi buku baru.
  3. **Mahasiswa (`mahasiswa`):** Menelusuri katalog buku, melihat profil akun, serta melihat riwayat peminjaman miliknya sendiri.
- **Tujuan aplikasi:** Menyediakan RESTful API Sistem Informasi Perpustakaan yang aman, terstruktur, terdokumentasi dengan OpenAPI 3.1, teruji secara otomatis, serta siap dijalankan dari hasil kompilasi TypeScript (`dist/server.js`).
- **Batasan project:** Belum mencakup perhitungan denda keterlambatan otomatis, notifikasi email pengingat jatuh tempo, serta belum menggunakan container Docker secara runtime pada mesin pengembangan (Deployment online dan Docker bersifat opsional).

---

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Membangun fondasi Node.js runtime, HTTP server, Express.js, pola arsitektur berlapis (*Route → Controller → Service*), serta integrasi database SQLite melalui Prisma ORM untuk domain Sistem Informasi Perpustakaan.
- **Pertemuan 8 — Mini project:** Mengembangkan Mini Project UTS berupa API CRUD Katalog Buku & Keanggotaan dengan Prisma SQLite. Final project UAS ini **melanjutkan dan menyempurnakan** studi kasus Perpustakaan tersebut sebagai aplikasi mandiri yang lengkap.
- **Pertemuan 9–15 — Pengembangan:**
  - **P9–P10:** Authentication (`scrypt` + `randomBytes` + `timingSafeEqual`) serta JWT (`HS256`, expiry `15m`) & RBAC (`autentikasiWajib`, `periksaRole`).
  - **P11:** Security hardening (`helmet`, `cors` whitelist berbasis environment, `express-rate-limit`, batas payload `100kb`, query terparameterisasi Prisma, validasi rentang & tipe ketat).
  - **P12:** Ketahanan operasional (`AppError`, centralized error handler dengan pemetaan Prisma `P2002`/`P2025`/`P2003`, structured JSON logger + redaksi field sensitif `[REDACTED]`, korelasi `X-Request-Id`, validasi & pembekuan konfigurasi `Object.freeze`, graceful shutdown `SIGTERM`/`SIGINT`).
  - **P13:** Testing otomatis dengan `node:test` dan `node:assert/strict` (unit test & integration test terisolasi).
  - **P14:** Kontrak OpenAPI 3.1 (`/openapi.json`, `/docs`) beserta contract-testing client (`client.ts`).
  - **P15:** Build production ke `dist/server.js` (`tsconfig.build.json`), pemisahan `/health` dan `/ready`, serta skrip `preflight.ts`.
  - **P16 (UAS):** Penambahan relasi dan transaksi atomik `Peminjaman` & pengembalian buku (`prisma.$transaction`), ISBN unik pada `Buku`, serta `seed.ts` idempotent.

---

## Fitur dan Teknologi

- **Fitur utama:**
  - Registrasi akun publik (default role `mahasiswa`, menolak manipulasi `role` pada payload) & Login JWT (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`).
  - Manajemen Katalog Buku (`GET/POST/PATCH/DELETE /api/buku`) dengan ISBN unik (`409`), filter `judul`, `penulis`, `minStok`, serta validasi stok non-negatif.
  - Manajemen Anggota Perpustakaan (`GET/POST/DELETE /api/anggota`) dengan NIM & email unik.
  - Transaksi Peminjaman & Pengembalian Atomik (`GET/POST /api/peminjaman`, `PATCH /api/peminjaman/:id/kembali`) berbasis `prisma.$transaction` (stok berkurang/bertambah otomatis dan menolak peminjaman jika stok tidak cukup dengan `409 CONFLICT`).
  - Endpoint kesehatan (`/health` liveness, `/ready` readiness `200`/`503`) dan Dokumentasi OpenAPI 3.1 (`/openapi.json`, `/docs`).
- **Teknologi:** Node.js `v24.21.0`, Express.js `5.3.0`, TypeScript `7.x`, Prisma ORM `7.10.1`, SQLite (`better-sqlite3`), `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`.
- **Prasyarat:** Node.js 22.12+ dan npm (database menggunakan SQLite lokal sehingga tidak membutuhkan server database eksternal).

---

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js 22.12+ dan npm sudah terpasang.
2. Masuk ke folder `UAS/` dan pasang dependency:

   ```powershell
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu sesuaikan nilai lokal (isi `JWT_SECRET` minimal 32 karakter). Jangan commit `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Jalankan migration Prisma, generate Prisma Client, dan isi data demo awal (idempotent):

   ```powershell
   npx prisma migrate deploy
   npx prisma generate
   npm run db:seed
   ```

5. Jalankan pemeriksaan tipe, seluruh test suite, build production, dan preflight:

   ```powershell
   npm run typecheck
   npm test
   npm run build
   npm run preflight
   ```

6. Jalankan aplikasi dari hasil build (`dist/server.js`):

   ```powershell
   npm start
   ```

7. *(Opsional)* Uji integrasi client berbasis kontrak OpenAPI pada terminal terpisah saat server aktif:

   ```powershell
   npm run client
   ```

---

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
| :--- | :--- | :---: |
| `NODE_ENV` | Mode lingkungan (`development`, `test`, `production`) | Tidak (default `development`) |
| `PORT` | Port HTTP server (`1–65535`, contoh non-rahasia: `3016`) | Tidak (default `3016`) |
| `APP_VERSION` | Versi aplikasi pada response `/health` dan `/ready` | Tidak (default `1.0.0`) |
| `LOG_LEVEL` | Ambang log JSON (`debug`, `info`, `warn`, `error`) | Tidak (default `info`) |
| `DATABASE_URL` | Path database SQLite, mis. `file:./prisma/dev.db` | Ya (pada `production`) |
| `CORS_ORIGIN` | Whitelist origin CORS dipisah koma | Tidak |
| `RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limiter dalam milidetik | Tidak (default `15000`) |
| `RATE_LIMIT_MAX` | Batas request global per jendela waktu | Tidak (default `100`) |
| `AUTH_RATE_LIMIT_MAX` | Batas request khusus endpoint `/api/auth` | Tidak (default `20`) |
| `JWT_SECRET` | Secret penandatanganan JWT (minimal 32 karakter) | **Ya** |
| `JWT_EXPIRES_IN` | Masa berlaku access token (contoh: `15m`) | Tidak (default `15m`) |

> **Catatan Keamanan:** Jangan pernah menaruh nilai secret produksi di dalam repository atau README. `.env.example` hanya berisi placeholder non-rahasia.

### Akun Demo Lokal (`npm run db:seed`)
Untuk pengujian lokal setelah menjalankan `npm run db:seed`, tersedia 3 akun uji dengan password demo lokal `DemoPerpus2026!`:
- **Staf:** `staf@perpustakaan.demo` (role `staf`)
- **Dosen:** `dosen@perpustakaan.demo` (role `dosen`)
- **Mahasiswa:** `sarah@perpustakaan.demo` (role `mahasiswa`)

*(Password tersebut khusus untuk data uji lokal `seed.ts` dan bukan kredensial produksi.)*

---

## Endpoint Utama

| Method | Path | Authentication / Role | Fungsi | Status Penting |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Publik | Liveness check proses aplikasi | `200` |
| `GET` | `/ready` | Publik | Readiness check konfigurasi & koneksi SQLite | `200`, `503` |
| `GET` | `/openapi.json` | Publik | Dokumen spesifikasi OpenAPI 3.1 (`no-store`) | `200` |
| `GET` | `/docs` | Publik | Halaman penampil daftar endpoint API | `200` |
| `POST` | `/api/auth/register` | Publik | Registrasi akun mahasiswa baru | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Publik | Verifikasi kredensial & terbitkan JWT | `200`, `400`, `401` |
| `GET` | `/api/auth/me` | Wajib Login | Profil pengguna aktif tanpa `passwordHash` | `200`, `401` |
| `GET` | `/api/buku` | Publik | Daftar buku dengan filter `judul`, `penulis`, `minStok` | `200`, `400` |
| `GET` | `/api/buku/:id` | Publik | Detail satu buku berdasarkan ID | `200`, `400`, `404` |
| `POST` | `/api/buku` | Login (`staf`, `dosen`) | Menambahkan buku baru (ISBN unik) | `201`, `400`, `401`, `403`, `409` |
| `PATCH` | `/api/buku/:id` | Login (`staf`) | Memperbarui data/stok buku | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE` | `/api/buku/:id` | Login (`staf`) | Menghapus buku (ditolak `409` jika ada riwayat pinjam) | `204`, `401`, `403`, `404`, `409` |
| `GET` | `/api/anggota` | Login (`staf`, `dosen`) | Melihat daftar anggota perpustakaan | `200`, `401`, `403` |
| `POST` | `/api/anggota` | Login (`staf`) | Mendaftarkan anggota baru | `201`, `400`, `401`, `403`, `409` |
| `GET` | `/api/peminjaman` | Wajib Login | Melihat riwayat pinjam (mahasiswa hanya miliknya) | `200`, `401` |
| `POST` | `/api/peminjaman` | Login (`staf`) | Mencatat peminjaman & kurangi stok (atomik) | `201`, `400`, `401`, `403`, `404`, `409` |
| `PATCH` | `/api/peminjaman/:id/kembali` | Login (`staf`) | Mengembalikan buku & pulihkan stok (atomik) | `200`, `401`, `403`, `404`, `409` |

Dokumentasi API: [`docs/openapi.json`](./docs/openapi.json) serta endpoint aktif `GET /openapi.json` dan `GET /docs`.

---

## Struktur dan Arsitektur

Request masuk melewati middleware keamanan (`beriRequestId`, `catatAkses`, `helmet`, `corsTerbatas`, `rateLimit`, `express.json({ limit: "100kb" })`), lalu diteruskan ke Router. Endpoint privat melewati `autentikasiWajib` dan `periksaRole`. Controller memvalidasi input menggunakan fungsi murni pada `src/validation/` lalu memanggil Service yang mengeksekusi aturan bisnis serta transaksi Prisma ke SQLite. Setiap error dilempar ke centralized `errorHandler` sehingga menghasilkan respons JSON konsisten dengan `code` dan `requestId`.

```mermaid
flowchart LR
    Client["Client"] --> Context["Request Context<br/>X-Request-Id & Access Log"]
    Context --> Sec["Security Middleware<br/>Helmet, CORS, RateLimit"]
    Sec --> Router["Express Router"]
    Router --> Auth["Auth & Role Middleware<br/>JWT & RBAC"]
    Auth --> Controller["Controller + Validation"]
    Controller --> Service["Service Layer<br/>($transaction)"]
    Service --> Prisma["Prisma ORM 7"]
    Prisma --> Database[("SQLite dev.db")]
    Database --> Prisma
    Prisma --> Service
    Service --> Controller
    Controller --> Success["Success JSON Response"]
    Auth -. error .-> ErrorHandler["Centralized Error Handler"]
    Controller -. error .-> ErrorHandler
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Standard Error JSON + requestId"]
```

---

## Pengujian

Seluruh pengujian dijalankan ulang secara aktual pada folder `UAS/`:

| Perintah / Skenario | Hasil Aktual |
| :--- | :--- |
| `npm run typecheck` (`tsc --noEmit`) | **Lulus** (`0` TypeScript error) |
| `npm test` — Run 1 (`node --experimental-strip-types --test ...`) | **10/10 test lulus**, 5 suites, 0 gagal (`duration_ms 5204.19`) |
| `npm test` — Run 2 (determinisme) | **10/10 test lulus**, 5 suites, 0 gagal (`duration_ms 4328.23`) |
| `npm run build` (`tsc -p tsconfig.build.json`) | **Lulus** — menghasilkan `dist/server.js` |
| `npm run preflight` | **Lulus** (exit code `0`, `buildSiap: true`, `masalah: []`) |
| `npm run db:seed` (2x berturut-turut) | **Lulus** — idempotent, exit code `0` |
| `npm start` (`node dist/server.js`) + `npm run client` | **Lulus** — `/health` `200`, `/ready` `200`, `/api/buku` `200`, `/api/buku/999999` `404 NOT_FOUND` |
| Persistensi Database setelah restart `node dist/server.js` | **Lulus** — `POST /api/buku` ("Design Patterns") tetap terbaca (`count: 1`) setelah server dihentikan dan dinyalakan ulang |
| Transaksi Peminjaman & Pengembalian (`$transaction`) | **Lulus** — pinjam 2 menurunkan stok `3 → 1`, pinjam berlebih ditolak `409 CONFLICT`, kembali memulihkan stok `1 → 3`, kembali ulang ditolak `409 CONFLICT` |
| Skenario Negatif (`400`, `401`, `403`, `404`, `409`, `413`, `503`) | **Lulus** — terverifikasi melalui integration test suite |

---

## Keamanan dan Keandalan

- **Validasi:** Tipe, panjang teks, format email/NIM/ISBN, dan rentang bilangan bulat diperiksa sebelum service; payload tidak valid mengembalikan `400 VALIDATION_ERROR` lengkap dengan daftar `details`.
- **Authentication/Authorization:** Password di-hash dengan `node:crypto` `scrypt` + random 16-byte salt dan dibandingkan dengan `timingSafeEqual`. Access token JWT (`HS256`, `15m`) diverifikasi di `autentikasiWajib`, sedangkan hak akses peran (`staf`, `dosen`, `mahasiswa`) ditegakkan di `periksaRole`. Registrasi publik selalu menetapkan role `mahasiswa`.
- **Hardening & Error Handling:** `helmet`, CORS whitelist via `CORS_ORIGIN`, rate limiting (`express-rate-limit`), batas JSON `100kb`, serta centralized error handler memetakan Prisma `P2002`/`P2025`/`P2003` ke HTTP `409`/`404`. Log JSON menulis `requestId` dan menyamarkan field sensitif (`[REDACTED]`).
- **Health Check:** `/health` (liveness tanpa ketergantungan DB) dipisahkan dari `/ready` (readiness yang memeriksa konfigurasi dan ping database `SELECT 1` dengan status `200` atau `503`).
- **Rahasia:** Seluruh secret (`JWT_SECRET`, `DATABASE_URL`) dibaca dari environment variable, `.env` dan `*.db` diabaikan pada `.gitignore`.

---

## Deployment (Opsional)

Deployment online maupun Docker tidak dijalankan pada lingkungan lokal karena binary `docker` tidak terpasang pada mesin pengujian. Aplikasi diverifikasi penuh secara lokal melalui hasil kompilasi production `npm run build` (`dist/server.js`) dan dijalankan via `npm start`. Untuk eksperimen deployment online di masa mendatang (mis. Render + PostgreSQL Supabase), `datasource` Prisma dan migration perlu disesuaikan ke `postgresql`.

---

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Memisahkan `tsconfig.json` (`noEmit: true` untuk typecheck) dengan `tsconfig.build.json` (`rewriteRelativeImportExtensions: true` mengompilasi sumber dan `prisma/generated/**/*.ts` ke `dist/`), serta menggunakan `prisma.$transaction` pada transaksi peminjaman/pengembalian buku.
- **Alasan:** Prisma 7 (`prisma-client`) menghasilkan file TypeScript ber-ekstensi `.ts` di `prisma/generated/`. Mengompilasinya bersama kode aplikasi memastikan `node dist/server.js` dapat berjalan murni sebagai JavaScript di lingkungan tanpa flag eksperimental TypeScript. Penggunaan `$transaction` menjamin pemotongan stok buku dan pembuatan record `Peminjaman` bersifat atomik (tidak ada kondisi stok terpotong tanpa transaksi atau sebaliknya).
- **Konsekuensi atau batasan:** Saat ini database menggunakan SQLite lokal sehingga lebih cocok untuk instance tunggal; rate limiter juga menyimpan state di memori proses. Pengiriman `SIGTERM` antar-proses di Windows berbeda dari perilaku container Linux sehingga pengujian `SIGTERM` penuh lebih akurat pada Linux/container.
- **Perbaikan berikutnya:** Menambahkan dukungan PostgreSQL + Redis rate-limit store bila skala aplikasi meningkat menjadi multi-instance, serta menambah fitur perpanjangan peminjaman dan perhitungan denda keterlambatan.

---

## Penggunaan AI

AI digunakan sebagai asisten pengembang dalam menyusun struktur modular kode P11–UAS, draf spesifikasi OpenAPI 3.1, serta skenario kasus uji unit dan integrasi. Seluruh kode, migration Prisma, seed database, kompilasi `npm run build`, dan seluruh kasus uji pada `npm test` maupun `npm run client` telah dijalankan dan diverifikasi secara langsung oleh mahasiswa terhadap perilaku aktual endpoint.
