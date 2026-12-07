# Pertemuan 10 - Tugas JWT dan Authorization
**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## 1. Deskripsi Proyek

Mini project ini merupakan implementasi RESTful API untuk Sistem Informasi Perpustakaan dengan resource utama **Buku**. API dikembangkan menggunakan Node.js, Express 5, TypeScript, Prisma ORM 7, dan SQLite.

API menyediakan fitur CRUD (Create, Read, Update, Delete), filter data buku berdasarkan penulis dan stok minimal, serta validasi input.

Pada tugas ini, proyek dikembangkan dengan menambahkan autentikasi menggunakan JSON Web Token (JWT), middleware authentication, dan pembatasan akses endpoint berdasarkan role pengguna.

## 2. Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- better-sqlite3
- JSON Web Token (jsonwebtoken)
- bcryptjs

## 3. Struktur Folder

```text
Tugas Individu/
├── app.ts
├── server.ts
├── client.ts
├── test.ts
├── prisma.config.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── routes/
│   │   ├── buku.routes.ts
│   │   └── auth.routes.ts
│   ├── controller/
│   │   ├── buku.controller.ts
│   │   └── auth.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── role.middleware.ts
│   └── service/
│       └── buku.service.ts
├── hasilpengujian/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

**Keterangan:**
- `routes/` mengatur endpoint API.
- `controller/` menangani request, response, dan validasi.
- `service/` menangani proses pengolahan data.
- `middleware/` menangani autentikasi dan otorisasi pengguna.
- `test.ts` berisi pengujian otomatis untuk JWT dan authorization.
- `prisma/migrations/` menyimpan riwayat migrasi database.

Folder `prisma/generated/` dan file database tidak disertakan dalam struktur berkas yang di-commit.

## 4. Instalasi dan Menjalankan Proyek

Pastikan Node.js sudah terpasang, kemudian buka terminal pada folder proyek.

### 4.1 Instalasi Dependency

```bash
npm install
```

### 4.2 Konfigurasi Environment

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Atur konfigurasi environment pada file `.env`:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3008
JWT_SECRET="isi_dengan_secret_acak"
JWT_EXPIRES_IN="15m"
```

`JWT_SECRET` digunakan untuk menandatangani dan memverifikasi token. Secret asli disimpan di `.env` dan tidak disertakan dalam repository.

### 4.3 Migrasi Database

```bash
npx prisma migrate dev
```

### 4.4 Generate Prisma Client

```bash
npx prisma generate
```

### 4.5 Menjalankan Server

```bash
npm run dev
```

Server berjalan pada alamat:

```text
http://localhost:3008
```

## 5. Arsitektur Aplikasi

Aplikasi menggunakan pemisahan beberapa bagian dengan tanggung jawab sebagai berikut:

- **Routes:** Mengatur endpoint dan menghubungkan request ke controller.
- **Controller:** Menangani request, response, validasi input, dan status HTTP.
- **Service:** Menangani proses pengolahan data dan komunikasi dengan database.
- **Middleware:** Memeriksa token JWT dan membatasi akses berdasarkan role.
- **Prisma ORM:** Mengelola interaksi aplikasi dengan database SQLite.

## 6. Endpoint API

Base URL:

```text
http://localhost:3008
```

### 6.1 Endpoint Buku

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/buku` | Mengambil seluruh data buku |
| GET | `/api/buku/:id` | Mengambil detail buku berdasarkan ID |
| POST | `/api/buku` | Menambahkan data buku |
| PATCH | `/api/buku/:id` | Memperbarui data buku |
| DELETE | `/api/buku/:id` | Menghapus data buku |

Daftar buku juga dapat difilter menggunakan query parameter:

- `penulis` untuk memfilter berdasarkan nama penulis.
- `minStok` untuk memfilter berdasarkan stok minimum.

Contoh:

```text
/api/buku?penulis=Pramoedya%20Ananta%20Toer
/api/buku?minStok=5
/api/buku?penulis=Pramoedya%20Ananta%20Toer&minStok=5
```

Seluruh endpoint buku memerlukan token autentikasi.

### 6.2 Endpoint Autentikasi

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Registrasi pengguna |
| POST | `/api/auth/login` | Login dan penerbitan access token |

## 7. Implementasi JWT dan Authorization

### 7.1 Registrasi Pengguna

Pengguna dapat membuat akun melalui endpoint:

```text
POST /api/auth/register
```

Data yang diperlukan:
- Nama
- Email
- Password

Password disimpan dalam bentuk hash menggunakan bcryptjs, bukan dalam bentuk teks asli.

Role awal pengguna ditetapkan sebagai `mahasiswa`. Pengguna tidak dapat menentukan role sendiri melalui request registrasi.

### 7.2 Login dan Penerbitan Token

Login dilakukan melalui endpoint:

```text
POST /api/auth/login
```

Pengguna memasukkan email dan password yang sudah terdaftar.

Jika data login benar, server akan menerbitkan access token JWT dengan masa berlaku 15 menit.

Secret untuk JWT dibaca dari environment variable `JWT_SECRET`, sedangkan masa berlaku token diatur melalui `JWT_EXPIRES_IN`.

### 7.3 Middleware Authentication

Middleware authentication digunakan untuk memeriksa token pada request yang mengakses endpoint buku.

Token dikirim melalui header Authorization dengan format:

```text
Authorization: Bearer <access_token>
```

Jika token tidak tersedia, tidak valid, atau sudah kedaluwarsa, server akan mengembalikan status HTTP 401 Unauthorized.

### 7.4 Middleware Authorization

Middleware authorization digunakan untuk membatasi akses berdasarkan role pengguna.

Pembagian hak akses:

| Role | Hak Akses |
|---|---|
| mahasiswa | Melihat daftar dan detail buku |
| staf | Melihat, menambah, dan mengubah buku |
| admin | Melihat, menambah, mengubah, dan menghapus buku |

Jika pengguna mencoba mengakses endpoint yang tidak sesuai dengan role-nya, server akan mengembalikan status HTTP 403 Forbidden.

### 7.5 Keamanan Response

Implementasi autentikasi memperhatikan beberapa aspek keamanan:

- Password disimpan dalam bentuk hash menggunakan bcryptjs.
- Secret JWT disimpan dalam environment variable.
- Token memiliki masa berlaku yang singkat.
- Password tidak disertakan dalam response API.
- Registrasi tidak mengizinkan pengguna menentukan role sendiri.
- Response error tidak menampilkan informasi sensitif.

## 8. Pengujian API CRUD

Pengujian CRUD dilakukan menggunakan cURL melalui terminal dengan server berjalan pada port 3008.

Pengujian mencakup 14 skenario, yaitu:

| No. | Skenario Pengujian | Status HTTP | Hasil |
|---|---|---|---|
| 1 | GET seluruh buku | 200 | Berhasil |
| 2 | GET filter penulis | 200 | Berhasil |
| 3 | GET filter stok minimal | 200 | Berhasil |
| 4 | GET kombinasi filter | 200 | Berhasil |
| 5 | GET detail buku | 200 | Berhasil |
| 6 | POST tambah buku | 201 | Berhasil |
| 7 | POST judul kosong | 400 | Ditolak sesuai validasi |
| 8 | POST tahun tidak valid | 400 | Ditolak sesuai validasi |
| 9 | POST stok negatif | 400 | Ditolak sesuai validasi |
| 10 | PATCH ubah stok | 200 | Berhasil |
| 11 | PATCH input tidak valid | 400 | Ditolak sesuai validasi |
| 12 | PATCH ID tidak ditemukan | 404 | Ditangani dengan benar |
| 13 | DELETE buku | 204 | Berhasil |
| 14 | DELETE ID tidak ditemukan | 404 | Ditangani dengan benar |

**Total pengujian CRUD: 14 skenario berhasil dari 14 skenario.**

Bukti pengujian CRUD berupa screenshot disimpan pada folder `hasilpengujian/`.

## 9. Pengujian Otomatis JWT dan Authorization

Pengujian autentikasi dan authorization dilakukan menggunakan file `test.ts`.

Pastikan server API sudah berjalan, kemudian buka terminal kedua pada folder proyek.

Jalankan perintah:

```bash
npx tsx test.ts
```

### 9.1 Skenario Pengujian

| No. | Skenario Pengujian | Hasil yang Diharapkan |
|---|---|---|
| 1 | Registrasi dengan input role admin | Role tetap mahasiswa |
| 2 | Login menggunakan password salah | HTTP 401 |
| 3 | Login menggunakan akun valid | HTTP 200 dan access token diterbitkan |
| 4 | Mengakses endpoint buku tanpa token | HTTP 401 |
| 5 | Mengakses endpoint buku dengan token tidak valid | HTTP 401 |
| 6 | Mengakses endpoint buku dengan token valid | HTTP 200 |
| 7 | Mahasiswa mencoba menambahkan buku | HTTP 403 |

### 9.2 Hasil Pengujian

Hasil pengujian yang diperoleh dari terminal:

```text
=== PENGUJIAN JWT PERPUSTAKAAN ===

PASS - Registrasi berhasil dan role tidak bisa dimanipulasi
PASS - Login dengan password salah ditolak
PASS - Login berhasil menghasilkan access token
PASS - Endpoint buku tanpa token ditolak
PASS - Endpoint buku dengan token tidak valid ditolak
PASS - Endpoint buku dengan token valid berhasil
PASS - Role mahasiswa tidak boleh menambah buku

=== RINGKASAN HASIL ===
Total pengujian : 7
Berhasil        : 7
Gagal           : 0
```

**Total pengujian JWT dan authorization: 7 skenario berhasil dari 7 skenario.**

## 10. Database

### Model Buku

| Atribut | Tipe Data | Keterangan |
|---|---|---|
| id | Int | ID buku dengan nilai bertambah otomatis |
| judul | String | Judul buku |
| penulis | String | Nama penulis buku |
| tahun | Int | Tahun terbit buku |
| stok | Int | Jumlah stok buku, default 0 |

### Model User

| Atribut | Tipe Data | Keterangan |
|---|---|---|
| id | Int | ID pengguna |
| nama | String | Nama pengguna |
| email | String | Email pengguna dan bersifat unik |
| password | String | Password dalam bentuk hash |
| role | String | Hak akses pengguna |
| createdAt | DateTime | Waktu pembuatan akun |
| updatedAt | DateTime | Waktu pembaruan akun |

Riwayat perubahan struktur database disimpan dalam folder `prisma/migrations/`.

## 11. Kesimpulan

Mini project RESTful API Sistem Informasi Perpustakaan telah dikembangkan dengan fitur CRUD, filter data, validasi input, autentikasi JWT, dan authorization berdasarkan role pengguna.

Pengujian CRUD menghasilkan 14 skenario berhasil dari 14 skenario. Sementara itu, pengujian otomatis JWT dan authorization menggunakan `test.ts` menghasilkan 7 skenario berhasil dari 7 skenario.

Dengan demikian, seluruh fitur dan pengujian yang dilakukan telah berjalan sesuai dengan tujuan tugas JWT dan Authorization pada Pertemuan 10.