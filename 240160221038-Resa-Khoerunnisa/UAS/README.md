# FINAL PROJECT UAS — SISTEM INFORMASI MANAJEMEN BALOH KOPI ADHIKARI

## 1. Identitas

| Keterangan | Informasi |
|---|---|
| Nama | Resa Khoerunnisa |
| NIM | 240160221038 |
| Program Studi | Sistem Informasi |
| Universitas | Universitas Sebelas April |
| Mata Kuliah | Pemrograman Backend |
| Jenis Project | Final Project Individual |

## 2. Ringkasan Project

Sistem Informasi Manajemen Baloh Kopi Adhikari merupakan aplikasi backend berbasis REST API yang dikembangkan untuk mendukung pengelolaan data menu dan pengguna pada usaha kedai kopi Baloh Kopi Adhikari.

Project ini dibuat untuk membantu pengelolaan data menu kopi dan non-kopi secara terstruktur serta menyediakan autentikasi pengguna dengan pembatasan akses berdasarkan role.

Pengguna sistem terdiri dari customer, kasir, admin, staf, dan pemilik dengan hak akses yang disesuaikan pada implementasi aplikasi.

## 3. Tujuan dan Ruang Lingkup

Tujuan pengembangan project adalah:
- Menyediakan REST API untuk pengelolaan menu.
- Menyediakan fitur registrasi dan login pengguna.
- Menerapkan autentikasi menggunakan JWT.
- Menerapkan pembatasan akses berdasarkan role.
- Menyimpan data menggunakan database SQLite melalui Prisma.
- Menerapkan keamanan, validasi, logging, dan penanganan error.

Ruang lingkup implementasi saat ini berfokus pada pengelolaan menu dan pengguna. Fitur transaksi penjualan, pengeluaran, serta laporan keuangan belum termasuk dalam cakupan implementasi backend ini.

## 4. Fitur Aplikasi

1. **Manajemen Menu:** melihat, menambahkan, mencari, memperbarui, dan menghapus menu.
2. **Autentikasi:** registrasi dan login pengguna.
3. **Manajemen Akses:** autentikasi JWT dan pembatasan akses berdasarkan role.
4. **Profil Pengguna:** melihat profil pengguna yang sedang login.
5. **Data Pengguna:** melihat daftar pengguna dengan akses admin dan pemilik.
6. **Keamanan API:** Helmet, CORS, rate limiting, dan pembatasan ukuran request body.
7. **Monitoring:** endpoint health check dan readiness check.
8. **Logging:** pencatatan aktivitas request dan informasi error.
9. **Dokumentasi API:** dokumentasi OpenAPI dalam format JSON dan halaman dokumentasi.

## 5. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Node.js 22 | Runtime JavaScript |
| Express 5 | Framework backend |
| TypeScript | Bahasa pemrograman |
| Prisma ORM | Pengelolaan database |
| SQLite | Database |
| JWT | Autentikasi token |
| Helmet | Keamanan HTTP |
| CORS | Pengaturan akses lintas origin |
| Express Rate Limit | Pembatasan request |
| Node.js Test Runner | Pengujian aplikasi |

## 6. Struktur Project

```text
UAS/
├── docs/
│   └── openapi.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── scripts/
├── src/
│   ├── config/
│   ├── controller/
│   ├── errors/
│   ├── logger/
│   ├── middleware/
│   ├── routes/
│   └── service/
├── tests/
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── server.ts
├── package.json
├── package-lock.json
└── tsconfig.json
```

## 7. Persiapan dan Instalasi

Persyaratan:
- Node.js versi 22 atau lebih baru.
- npm.
- Database SQLite.

Langkah instalasi:

```bash
npm ci
```

Salin `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi lokal.

Jalankan generator Prisma:

```bash
npm run prisma:generate
```

Jalankan migrasi database sesuai kebutuhan:

```bash
npm run prisma:migrate
```

Jalankan pemeriksaan tipe:

```bash
npm run typecheck
```

Jalankan pengujian:

```bash
npm test
```

Build aplikasi:

```bash
npm run build
```

Jalankan aplikasi:

```bash
npm start
```

Server berjalan pada port yang ditentukan melalui konfigurasi environment.

## 8. Konfigurasi Environment

| Variabel | Keterangan |
|---|---|
| NODE_ENV | Lingkungan aplikasi |
| PORT | Port server |
| DATABASE_URL | Lokasi database SQLite |
| LOG_LEVEL | Tingkat pencatatan log |
| CORS_ORIGIN | Origin yang diizinkan |
| JWT_SECRET | Secret untuk JWT |
| JWT_EXPIRES_IN | Masa berlaku token |

File `.env` hanya digunakan secara lokal dan tidak disertakan dalam repository.

## 9. Dokumentasi Endpoint API

| Method | Endpoint | Fungsi | Akses |
|---|---|---|---|
| GET | `/` | Informasi aplikasi | Publik |
| GET | `/health` | Pemeriksaan kesehatan API | Publik |
| GET | `/ready` | Pemeriksaan kesiapan database | Publik |
| GET | `/docs` | Halaman dokumentasi API | Publik |
| GET | `/openapi.json` | Dokumentasi OpenAPI | Publik |
| POST | `/auth/register` | Registrasi pengguna | Publik |
| POST | `/auth/login` | Login pengguna | Publik |
| GET | `/protected/me` | Melihat profil sendiri | Terautentikasi |
| GET | `/protected/pengguna` | Melihat daftar pengguna | Admin dan pemilik |
| GET | `/menu` | Mengambil semua menu | Publik |
| POST | `/menu` | Menambahkan menu | Publik |
| GET | `/menu/:id` | Mengambil menu berdasarkan ID | Publik |
| PATCH | `/menu/:id` | Memperbarui menu | Publik |
| DELETE | `/menu/:id` | Menghapus menu | Publik |

Endpoint menu dan autentikasi menggunakan controller dan middleware sesuai implementasi aplikasi.

## 10. Arsitektur Aplikasi

Aplikasi menggunakan pola pemisahan tanggung jawab antara route, controller, service, middleware, dan database.

```mermaid
flowchart TD
    A[Client] --> B[Express Server]
    B --> C[Middleware]
    C --> D[Routes]
    D --> E[Controller]
    E --> F[Service]
    F --> G[Prisma ORM]
    G --> H[(SQLite)]
    B --> I[Error Handler]
    B --> J[Logger]
```

## 11. Database

Database menggunakan SQLite dengan Prisma ORM.

Model yang digunakan:

**Menu**
- id
- nama
- kategori
- harga
- stok
- tersedia

**Pengguna**
- id
- nama
- email
- passwordHash
- role
- createdAt

Password disimpan dalam bentuk hash, bukan password asli.

## 12. Pengujian Aplikasi

Pengujian dilakukan menggunakan Node.js Test Runner.

Pemeriksaan yang telah dilakukan pada project UAS:

| Pengujian | Hasil |
|---|---|
| Instalasi dependensi dengan npm ci | Berhasil |
| Prisma generate | Berhasil |
| TypeScript typecheck | Berhasil |
| npm test | Berhasil tanpa error |
| npm run build | Berhasil |
| npm start | Berhasil setelah konfigurasi JWT dilengkapi |
| GET /health | Berhasil |
| GET /ready | Berhasil, database terhubung |
| GET / | Berhasil |
| GET /openapi.json | Berhasil |

## 13. Keamanan dan Keandalan

Keamanan aplikasi diterapkan melalui:
- JWT untuk autentikasi pengguna.
- Password hashing.
- Role-based access control.
- Helmet untuk perlindungan header HTTP.
- CORS untuk pembatasan origin.
- Rate limiting untuk membatasi jumlah request.
- Pembatasan ukuran request body sebesar 10 KB.
- Validasi input.
- Centralized error handler.
- Request logging dan penyamaran informasi sensitif.

Aplikasi juga menyediakan endpoint `/health` dan `/ready` untuk membantu pemeriksaan kondisi server dan koneksi database.

## 14. Keputusan Teknis dan Evaluasi

Penggunaan Express 5 dan TypeScript dipilih agar struktur backend lebih terorganisasi dan mudah dikembangkan. Prisma ORM digunakan untuk mempermudah pengelolaan database SQLite.

JWT digunakan untuk mendukung autentikasi dan pembatasan akses pengguna. Middleware keamanan serta centralized error handler diterapkan untuk meningkatkan keamanan dan konsistensi respons API.

Selama pengembangan, dilakukan beberapa perbaikan terhadap konfigurasi environment, database, validasi, dan proses build. Pengujian dilakukan secara bertahap untuk memastikan aplikasi dapat dijalankan dan fitur utamanya berfungsi.

Pengembangan selanjutnya dapat mencakup transaksi penjualan, pengelolaan stok bahan baku, pengeluaran, dan laporan keuangan.

## 15. Penggunaan AI

AI digunakan sebagai alat bantu dalam memahami konsep backend, membantu proses debugging, memberikan masukan terhadap struktur kode, dan menyusun dokumentasi project. Implementasi dan pengujian disesuaikan dengan kebutuhan project Baloh Kopi Adhikari.

## 16. Penutup

Final Project ini menghasilkan backend REST API untuk Sistem Informasi Manajemen Baloh Kopi Adhikari yang menerapkan pengelolaan menu, autentikasi pengguna, pembatasan hak akses, pengelolaan database, keamanan API, serta pengujian aplikasi.