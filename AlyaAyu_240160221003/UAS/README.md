# Sistem Informasi Perpustakaan — Final Project Backend (UAS)

Final project backend individual mata kuliah Pengembangan Backend Web Framework (SI-VA) yang melanjutkan dan mengintegrasikan proyek Pertemuan 9–15 ke dalam layanan REST API **Sistem Informasi Perpustakaan** yang siap dijalankan dari hasil build TypeScript.

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Alya Ayu Meysha |
| NIM | 240160221003 |
| Kelas | SI-VA |
| Lokasi folder | `AlyaAyu_240160221003/UAS/` pada branch `240160221003` |

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan katalog buku ber-ISBN valid, data anggota, autentikasi pengguna, kontrol akses berbasis role (`dosen`, `staf`, `mahasiswa`), serta pencatatan peminjaman dan pengembalian buku yang menjaga konsistensi stok membutuhkan API backend terstruktur dengan pelacakan error yang jelas.
- **Pengguna atau pihak yang dilayani:** `mahasiswa` (membaca katalog buku, melihat profil, serta melihat transaksi peminjaman dan histori pengembalian miliknya sendiri), `staf` (mengelola buku, anggota, transaksi peminjaman, dan pengembalian sebagian/penuh), serta `dosen` (seluruh akses `staf` ditambah melihat daftar seluruh akun pengguna di `/protected/pengguna`).
- **Tujuan aplikasi:** Menyediakan REST API backend **Sistem Informasi Perpustakaan** berbasis Node.js, Express 5, TypeScript, dan Prisma ORM (SQLite) dengan kontrak tunggal OpenAPI `3.1.0`, client integrasi `client-api.ts`, dan koleksi Postman.
- **Batasan project:** Aplikasi difokuskan pada backend REST API tanpa antarmuka frontend web; autentikasi memakai Bearer JWT HS256 *stateless* tanpa mekanisme blacklist/revokasi token saat logout; penyimpanan lokal memakai SQLite satu berkas (`./prisma/uas.db`) dengan eksekusi transaksi terserialisasi oleh adapter SQLite.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Membangun pemahaman runtime Node.js, HTTP server, Express routing, RESTful API, validasi dasar, serta integrasi database SQLite dengan Prisma ORM.
- **Pertemuan 8 — Mini project:** UTS membangun fondasi API Sistem Informasi Perpustakaan dengan Prisma SQLite.
- **Pertemuan 9–15 — Pengembangan:** Melanjutkan mini project yang sama dengan autentikasi password `scrypt` (P9), JWT & RBAC (`mahasiswa`, `staf`, `dosen`) (P10), keamanan header/CORS/rate limit/`X-Request-Id` (P11), `AppError` terpusat + structured JSON logger + graceful shutdown (P12), test suite unit & integrasi (P13), kontrak tunggal OpenAPI 3.1 + `/openapi.json` + `/docs` + `client-api.ts` (P14), serta build `dist/server.js`, validasi environment, `/health` & `/ready`, dan skrip `preflight` (P15).

## Fitur dan Teknologi

- **Fitur utama:** Registrasi (`mahasiswa`) dan login JWT (`/auth/register`, `/auth/login`), profil pengguna & daftar akun (`dosen`) (`/protected/me`, `/protected/pengguna`), CRUD Buku dengan normalisasi dan validasi checksum & keunikan **ISBN-13 / ISBN-10** (`/buku`, `/buku/:id`), CRUD Anggota dengan relasi opsional `penggunaId` (`/anggota`, `/anggota/:id`), transaksi atomik **Peminjaman & Pengembalian** sebagian/penuh (`/peminjaman`, `/peminjaman/:id`, `/peminjaman/:id/pengembalian`, `/pengembalian`), seed database idempotent (`npm run db:seed`), kontrak tunggal OpenAPI 3.1.0 (`/openapi.json`, `/docs`), client integrasi `client-api.ts` (`npm run client`), koleksi Postman (`postman/`), serta liveness/readiness (`/health`, `/ready`) dan `preflight`.
- **Teknologi:** Node.js `>=22.12.0` (diuji pada `v24.21.0`, npm `11.19.0`), Express `5.3.0`, TypeScript `7.0.2`, Prisma ORM `7.10.1`, `@prisma/adapter-better-sqlite3`, SQLite, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`.
- **Prasyarat:** Node.js `>=22.12.0` dan npm. Database SQLite lokal (`./prisma/uas.db`) dikelola langsung melalui Prisma migration sehingga tidak membutuhkan server database eksternal terpisah.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js `>=22.12.0` dan npm tersedia.
2. Pasang dependency dari folder `AlyaAyu_240160221003/UAS/`:

   ```bash
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET` (acak minimal 32 byte). Pada PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   *(Pada Bash: `cp .env.example .env`. Jangan pernah meng-commit `.env`.)*

4. Siapkan client Prisma, terapkan migrasi, dan isi seed demo idempotent pada database terisolasi UAS (`./prisma/uas.db`):

   ```bash
   npm run db:generate
   npm run db:migrate:deploy
   npm run db:seed
   ```

   Akun demo lokal hasil `npm run db:seed` (password demo bersama: `PerpustakaanDemo123!`, hanya untuk pengujian lokal dan di-hash dengan `scrypt` di database):
   - `dosen@perpustakaan.test` (role `dosen`)
   - `staf@perpustakaan.test` (role `staf`)
   - `mahasiswa@perpustakaan.test` (role `mahasiswa`, terhubung ke data anggota NIM `240160221001`)

5. Jalankan pemeriksaan tipe, pengujian, dan build production:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

6. Jalankan aplikasi dari hasil build (`dist/server.js`), lalu (opsional) uji client integrasi atau koleksi Postman terhadap server lokal yang berjalan:

   ```bash
   npm start
   ```

   Pada terminal lain (saat server aktif dan `.env` terisi):

   ```bash
   npm run client
   ```

   Atau impor [`postman/perpustakaan.postman_collection.json`](./postman/perpustakaan.postman_collection.json) beserta [`postman/perpustakaan.postman_environment.json`](./postman/perpustakaan.postman_environment.json) di Postman untuk menguji login demo, buku, anggota, peminjaman, serta pengembalian sebagian dan penuh.

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `NODE_ENV` | Mode runtime (`development`, `test`, `production`) | Tidak (default `development`) |
| `PORT` | Port HTTP server (`1..65535`; default P15 tetap dipertahankan `3015`) | Tidak (default `3015`) |
| `APP_NAME` | Nama aplikasi pada `/health`, `/ready`, dan log | Tidak |
| `APP_VERSION` | Versi aplikasi pada `/health` dan `/ready` | Tidak |
| `DATABASE_URL` | Lokasi database SQLite UAS (`file:./prisma/uas.db`) | Ya saat `NODE_ENV=production` |
| `LOG_LEVEL` | Tingkat log JSON (`debug`, `info`, `warn`, `error`) | Tidak (default `info`) |
| `JWT_SECRET` | Kunci rahasia penandatanganan JWT minimal `32` byte | **Ya** |
| `JWT_EXPIRES_IN` | Masa berlaku token JWT (mis. `15m`) | Tidak (default `15m`) |
| `CORS_ORIGIN` | Daftar origin yang diizinkan, dipisah koma | Tidak |
| `RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limiter dalam milidetik | Tidak (default `15000`) |
| `RATE_LIMIT_MAX` | Maksimum request umum per jendela waktu | Tidak (default `20`) |
| `AUTH_RATE_LIMIT_MAX` | Maksimum request ke `/auth` per jendela waktu | Tidak (default `10`) |

Jangan mencantumkan nilai rahasia atau isi `.env` pada dokumen ini.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| `GET` | `/health` | Publik | Liveness proses Node/Express | `200` |
| `GET` | `/ready` | Publik | Readiness konfigurasi + ping SQLite | `200`, `503` |
| `GET` | `/openapi.json` | Publik | Spesifikasi kontrak OpenAPI `3.1.0` JSON | `200` |
| `GET` | `/docs` | Publik | Halaman HTML dokumentasi API | `200` |
| `POST` | `/auth/register` | Publik (rate limit) | Registrasi akun default `mahasiswa` | `201`, `400`, `409` |
| `POST` | `/auth/login` | Publik (rate limit) | Autentikasi & penerbitan Bearer JWT | `200`, `400`, `401` |
| `GET` | `/protected/me` | Bearer JWT | Mengambil profil pengguna aktif | `200`, `401`, `404` |
| `GET` | `/protected/pengguna` | Bearer JWT (`dosen`) | Daftar seluruh pengguna tanpa `passwordHash` | `200`, `401`, `403` |
| `GET` | `/buku` | Publik | Daftar buku dengan filter `judul` & `minStok` | `200`, `400` |
| `GET` | `/buku/:id` | Publik | Detail satu buku berdasarkan ID | `200`, `400`, `404` |
| `POST` | `/buku` | Bearer JWT (`dosen`/`staf`) | Menambah data buku baru (`isbn` valid & unik) | `201`, `400`, `401`, `403`, `409` |
| `PATCH` | `/buku/:id` | Bearer JWT (`dosen`/`staf`) | Memperbarui sebagian data buku (`isbn`, `judul`, `penulis`, `tahun`, `stok`) | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE` | `/buku/:id` | Bearer JWT (`dosen`/`staf`) | Menghapus data buku (ditolak bila masih memiliki histori transaksi) | `204`, `400`, `401`, `403`, `404`, `409` |
| `GET` | `/anggota` | Bearer JWT | Daftar anggota perpustakaan | `200`, `401` |
| `GET` | `/anggota/:id` | Bearer JWT | Detail satu anggota berdasarkan ID | `200`, `400`, `401`, `404` |
| `POST` | `/anggota` | Bearer JWT (`dosen`/`staf`) | Menambah anggota baru (`nim` unik, opsional `penggunaId`) | `201`, `400`, `401`, `403`, `409` |
| `PATCH` | `/anggota/:id` | Bearer JWT (`dosen`/`staf`) | Memperbarui sebagian data anggota | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE` | `/anggota/:id` | Bearer JWT (`dosen`/`staf`) | Menghapus data anggota (ditolak bila masih memiliki histori transaksi) | `204`, `400`, `401`, `403`, `404`, `409` |
| `GET` | `/peminjaman` | Bearer JWT | Daftar transaksi peminjaman (`mahasiswa` hanya miliknya) | `200`, `400`, `401` |
| `GET` | `/peminjaman/:id` | Bearer JWT | Detail transaksi beserta histori pengembalian | `200`, `400`, `401`, `403`, `404` |
| `POST` | `/peminjaman` | Bearer JWT (`dosen`/`staf`) | Membuat transaksi peminjaman & mengurangi stok atomik | `201`, `400`, `401`, `403`, `404`, `409` |
| `POST` | `/peminjaman/:id/pengembalian` | Bearer JWT (`dosen`/`staf`) | Memproses pengembalian sebagian/penuh & memulihkan stok atomik | `201`, `400`, `401`, `403`, `404`, `409` |
| `GET` | `/pengembalian` | Bearer JWT | Riwayat transaksi pengembalian (`mahasiswa` hanya miliknya) | `200`, `401` |

Dokumentasi API interaktif & JSON kontrak tunggal tersedia melalui `GET /openapi.json` dan `GET /docs` (bersumber dari [`src/docs/openapi.ts`](./src/docs/openapi.ts)). Alur uji otomatis berbasis kontrak tersedia di [`client-api.ts`](./client-api.ts) dan koleksi Postman pada [`postman/`](./postman).

## Struktur dan Arsitektur

Request HTTP melewati `beriRequestId`, `catatAkses` (structured JSON log), `securityHeaders` (Helmet), `corsTerbatas`, `healthRoutes` (`/health` & `/ready`), dan `pembatasiRequest` sebelum masuk ke router masing-masing fitur (`/auth`, `/protected`, `/buku`, `/anggota`, `/peminjaman`, `/pengembalian`, `docsRoutes`). Route yang terproteksi melewati `autentikasiWajib` dan `periksaRole`, kemudian controller memvalidasi input dan memanggil lapisan service yang mengakses SQLite melalui Prisma client (`client.ts`) termasuk `prisma.$transaction` untuk peminjaman dan pengembalian atomik. Seluruh kegagalan diteruskan ke `errorHandler` terpusat bersama `requestId`.

```mermaid
flowchart LR
    Client["Client"] --> RequestLog["Request ID & Access Log<br/>X-Request-Id"]
    RequestLog --> Security["Helmet, CORS, Rate Limit"]
    Security --> Router["Express Router"]
    Router --> Auth["Auth / RBAC & Validation Middleware"]
    Auth --> Controller["Controller"]
    Controller --> Service["Service"]
    Service --> Prisma["Prisma ORM + SQLite Adapter"]
    Prisma --> Database[("SQLite uas.db")]
    Database --> Prisma
    Prisma --> Service
    Service --> Controller
    Controller --> Success["Success JSON / 204"]
    Controller -. error .-> ErrorHandler["Central errorHandler"]
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error JSON + requestId"]
```

## Pengujian

Pengujian integrasi menggunakan database pengujian terisolasi `./prisma/uas-test.db` (diinisialisasi otomatis oleh `tests/helpers.ts` melalui mekanisme migrasi resmi Prisma) sehingga tidak menghapus atau mengubah data demo pada `./prisma/uas.db`. Seluruh `55` pengujian di bawah dijalankan menggunakan runner bawaan Node.js (`node:test`) setelah finalisasi OpenAPI 3.1.0, `client-api.ts`, dan koleksi Postman.

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm ci` | PASS (`270` paket terpasang) |
| `npx --no-install prisma validate` | PASS (skema valid) |
| `npm run db:generate` | PASS (`Prisma Client 7.10.1` ke `./prisma/generated`) |
| `npm run db:migrate:deploy` | PASS (`2` migrasi diterapkan ke `./prisma/uas.db`) |
| `npm run db:seed` (2x berturut-turut) | PASS (`3` akun demo, `5` buku, `5` anggota, idempotent) |
| Validasi JSON & struktur Postman | PASS (terverifikasi dalam unit test `dokumen.test.ts`) |
| `npm run typecheck` | PASS (`0` galat TypeScript termasuk `client-api.ts`, `scripts/`, dan `prisma/seed.ts`) |
| `npm run build` | PASS (kompilasi bersih ke `dist/`) |
| `npm run preflight` (env uji sementara) | PASS (`siap: true`, `buildSiap: true`, `masalah: []`) |
| `npm test` | PASS (`55` test, `17` suite, `0` fail, `0` skipped, `0` cancelled) |
| Runtime Docker (`docker build` / `compose`) | `NOT RUN — Docker bukan prasyarat UAS` |

## Keamanan dan Keandalan

- **Validasi:** Input diperiksa di lapisan validasi (`src/validation/*.validation.ts` dan `validasiQueryBuku`) dengan allowlist field, pemeriksaan tipe ketat tanpa koersi diam-diam, penolakan field `role` saat registrasi publik (`400 VALIDATION_ERROR`), dan penolakan data duplikat (`409 CONFLICT`).
- **Authentication/authorization:** Password di-hash menggunakan `crypto.scrypt` dengan salt acak 16-byte dan dibandingkan memakai `timingSafeEqual`; token JWT HS256 diverifikasi oleh `autentikasiWajib`, sementara mutasi data dibatasi melalui `periksaRole("dosen", "staf")` dan daftar pengguna oleh `periksaRole("dosen")`.
- **Error handling dan logging:** `AppError`, kesalahan JSON body parser, endpoint tidak ditemukan (`404`), dan error Prisma (`P2002` unik, `P2003` integritas relasi/FK, `P2025` tidak ditemukan) dipetakan seragam oleh `errorHandler` bersama `requestId` dan header `X-Request-Id`; logger JSON menyamarkan kunci sensitif seperti `password`, `token`, dan `secret`.
- **Konsistensi stok transaksi:** `createPeminjaman` dan `prosesPengembalian` berjalan di dalam `prisma.$transaction` menggunakan pembaruan stok kondisional atomik (`stok >= jumlah` pada peminjaman serta pengecekan `jumlahDikembalikan` saat pengembalian) sehingga kegagalan satu item otomatis melakukan rollback penuh dan mencegah stok negatif atau pengembalian ganda.
- **Health check & shutdown:** `/health` memeriksa liveness proses tanpa DB; `/ready` memeriksa validitas env (`bacaKonfigurasi`) dan koneksi SQLite (`SELECT 1`); `server.ts` menangani `SIGTERM`/`SIGINT` dengan batas waktu `10.000 ms` serta `prisma.$disconnect()`.
- **Rahasia:** `JWT_SECRET` dan konfigurasi env dibaca melalui environment (`.env` tidak di-commit; `.env.example` hanya memuat nilai nonrahasia), dan `samarkanDatabaseUrl` menyamarkan kredensial URL database pada log dan preflight.

## Deployment (Opsional)

Deployment online dan penggunaan Docker bersifat **opsional** dalam UAS (`NOT RUN — Docker bukan prasyarat UAS`, karena pengujian berfokus pada runtime lokal Node.js v24 + SQLite tanpa menginstal Docker Desktop maupun WSL). Berkas pendukung opsional dari Pertemuan 15 ([`Dockerfile`](./Dockerfile), [`compose.yaml`](./compose.yaml), [`.dockerignore`](./.dockerignore), dan [`scripts/init-db.ts`](./scripts/init-db.ts)) tetap disertakan.

**Catatan keterbatasan Docker:** `scripts/init-db.ts` menjalankan `prisma migrate deploy` melalui CLI `prisma` yang tercantum di `devDependencies`, sedangkan `Dockerfile` saat ini melakukan `npm prune --omit=dev` pada tahap build. Jika image Docker hendak dibangun untuk deployment kontainer, langkah `prisma migrate deploy` perlu dijalankan sebelum `npm prune --omit=dev` atau CLI `prisma` perlu dipertahankan pada tahap runtime.

## Keputusan Teknis dan Retrospektif

- **Keputusan:** Menghapus dependency top-level `better-sqlite3@^13.0.3` yang tidak digunakan oleh source code, menyatukan DDL melalui migrasi Prisma resmi di `scripts/init-db.ts`, menormalisasi input ISBN-10/ISBN-13 ke bentuk 13 digit konsisten, dan memakai pembaruan stok atomik kondisional di dalam `prisma.$transaction`, serta memperluas pemeriksa skema OpenAPI `3.1.0` (`src/docs/skema.ts`) agar mendukung tipe union nullable seperti `["string", "null"]`.
- **Alasan:** Mencegah instalasi gagal pada Windows Node.js v24 akibat kompilasi native addon berlebih, mencegah penyimpangan skema antara skrip init dan migrasi, menjaga validitas checksum serta keunikan ISBN lintas format penulisan, mencegah stok negatif atau pengembalian ganda pada SQLite, dan memastikan kontrak OpenAPI di `/openapi.json` dapat divalidasi langsung terhadap payload aktual termasuk field nullable (`tanggalSelesai`, `catatan`, `penggunaId`).
- **Konsekuensi atau batasan:** Koneksi SQLite pada `@prisma/adapter-better-sqlite3` bekerja serial per transaksi, token JWT tidak memiliki tabel blacklist untuk pencabutan sesi sebelum masa berlaku (`15m`) habis, dan uji coba kontainer Docker berstatus `NOT RUN`.
- **Pembelajaran:** Menjaga satu sumber kebenaran pada skema database (migrasi Prisma) dan kontrak OpenAPI (`src/docs/openapi.ts`) membuat perubahan domain—seperti penambahan `isbn` maupun pengembalian sebagian—langsung teruji konsistensinya dari unit validasi, integrasi HTTP, client kontrak, hingga koleksi Postman.

## Penggunaan AI

AI digunakan sebagai asisten pengembang dalam merancang pemisahan database UAS (`./prisma/uas.db` & `./prisma/uas-test.db`), mengaudit dependency `better-sqlite3` terhadap `@prisma/adapter-better-sqlite3`, menyusun boilerplate model/validasi transaksi peminjaman-pengembalian, memperbarui dokumen kontrak OpenAPI 3.1.0 + `client-api.ts` + koleksi Postman, serta merapikan dokumentasi `README.md`. Seluruh kode sumber, skema Prisma, migrasi, seed, dan 55 kasus uji diverifikasi dan dijalankan ulang langsung pada environment lokal Node.js `v24.21.0`.
