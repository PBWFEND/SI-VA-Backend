# Pertemuan 10 — JWT dan Authorization

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## 1. Deskripsi Project

Project ini merupakan implementasi autentikasi dan otorisasi menggunakan JSON Web Token (JWT) pada aplikasi backend berbasis Node.js, Express, dan TypeScript.

Aplikasi menggunakan Prisma ORM dengan database SQLite untuk menyimpan data pengguna. Sistem autentikasi menggunakan email dan password yang di-hash menggunakan bcryptjs, sedangkan JWT digunakan untuk mengelola akses pengguna ke endpoint yang dilindungi.

Project ini menerapkan tiga jenis role, yaitu:
- `mahasiswa`
- `dosen`
- `staf`

Setiap role memiliki hak akses yang berbeda sesuai aturan otorisasi.

## 2. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Node.js | Runtime JavaScript |
| Express 5 | Framework backend |
| TypeScript | Bahasa pemrograman |
| Prisma ORM 7 | Pengelolaan database |
| SQLite | Database |
| jsonwebtoken | Pembuatan dan verifikasi JWT |
| bcryptjs | Hashing password |
| dotenv | Pengelolaan environment variable |

## 3. Fitur Aplikasi

1. Registrasi pengguna.
2. Login menggunakan email dan password.
3. Password disimpan dalam bentuk hash.
4. Pembuatan JWT access token.
5. Verifikasi token menggunakan middleware autentikasi.
6. Pemeriksaan masa berlaku token.
7. Pembatasan akses berdasarkan role.
8. Endpoint khusus dosen dan staf.
9. Validasi email dan data registrasi.

## 4. Instalasi dan Konfigurasi

### Persyaratan
- Node.js 22.12 atau lebih baru.
- npm.

### Langkah instalasi

Clone repository dan masuk ke folder project:

```bash
git clone URL_REPOSITORY
cd Latihan
```

Install dependencies:

```bash
npm install
```

Buat file `.env`:

```env
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="secret_random_minimal_32_byte"
JWT_EXPIRES_IN="15m"
PORT=3010
```

Buat secret JWT yang kuat dan rahasiakan nilainya.

Jalankan migrasi database:

```bash
npx prisma migrate dev
```

Generate Prisma Client:

```bash
npx prisma generate
```

Jalankan server:

```bash
npm run dev
```

Server berjalan pada:

`http://localhost:3010`

Untuk memeriksa TypeScript:

```bash
npx tsc --noEmit
```

## 5. Daftar Endpoint API

| Method | Endpoint | Keterangan | Hak Akses |
|---|---|---|---|
| GET | `/` | Informasi API | Publik |
| POST | `/auth/register` | Registrasi pengguna | Publik |
| POST | `/auth/login` | Login pengguna | Publik |
| GET | `/protected/me` | Melihat profil sendiri | Semua role terautentikasi |
| GET | `/protected/pengguna` | Melihat daftar pengguna | Dosen |
| GET | `/protected/staf` | Endpoint khusus staf | Staf |

## 6. Contoh Penggunaan API

### A. Registrasi

**Request**

`POST /auth/register`

```json
{
  "nama": "Contoh Mahasiswa",
  "email": "mahasiswa@test.com",
  "password": "Password123"
}
```

**Response berhasil — 201 Created**

```json
{
  "message": "Registrasi berhasil",
  "user": {
    "id": 1,
    "nama": "Contoh Mahasiswa",
    "email": "mahasiswa@test.com",
    "role": "mahasiswa"
  }
}
```

Role pengguna otomatis ditetapkan menjadi `mahasiswa`. Pengguna tidak dapat menentukan role sendiri melalui request registrasi.

### B. Login

**Request**

`POST /auth/login`

```json
{
  "email": "mahasiswa@test.com",
  "password": "Password123"
}
```

**Response berhasil — 200 OK**

```json
{
  "message": "Login berhasil",
  "token": "JWT_ACCESS_TOKEN"
}
```

Token digunakan untuk mengakses endpoint yang dilindungi.

### C. Melihat Profil

**Request**

`GET /protected/me`

Header:

```text
Authorization: Bearer JWT_ACCESS_TOKEN
```

Endpoint ini menampilkan informasi pengguna yang sedang terautentikasi.

### D. Daftar Pengguna Khusus Dosen

**Request**

`GET /protected/pengguna`

Header:

```text
Authorization: Bearer JWT_ACCESS_TOKEN
```

Endpoint hanya dapat diakses pengguna dengan role `dosen`.

### E. Endpoint Khusus Staf

**Request**

`GET /protected/staf`

Header:

```text
Authorization: Bearer JWT_ACCESS_TOKEN
```

Endpoint hanya dapat diakses pengguna dengan role `staf`.

## 7. Implementasi Authentication dan Authorization

### Authentication

Authentication merupakan proses untuk memverifikasi identitas pengguna.

Pada project ini:
1. Pengguna melakukan login menggunakan email dan password.
2. Sistem mencari pengguna berdasarkan email.
3. Password dibandingkan dengan password hash menggunakan bcryptjs.
4. Jika benar, server membuat JWT access token.
5. Token dikirim kepada pengguna.

### Authorization

Authorization merupakan proses untuk menentukan apakah pengguna memiliki izin mengakses suatu endpoint.

Pada project ini, middleware `periksaRole` digunakan untuk memeriksa role pengguna.

Contoh:
- Mahasiswa hanya dapat mengakses profil sendiri.
- Dosen dapat mengakses daftar pengguna.
- Staf dapat mengakses endpoint khusus staf.

### Middleware Authentication

File: `src/middleware/auth.middleware.ts`

Middleware melakukan:
- Memeriksa keberadaan header Authorization.
- Memastikan format token menggunakan Bearer.
- Memverifikasi signature JWT.
- Memeriksa masa berlaku token.
- Menyimpan informasi pengguna ke dalam request.

Jika token tidak ditemukan, tidak valid, atau kedaluwarsa, server memberikan status `401 Unauthorized`.

### Middleware Authorization

File: `src/middleware/role.middleware.ts`

Middleware memeriksa role pengguna berdasarkan role yang diizinkan untuk endpoint.

Jika pengguna sudah terautentikasi tetapi tidak memiliki izin, server memberikan status `403 Forbidden`.

## 8. Konfigurasi dan Keamanan JWT

JWT menggunakan konfigurasi dari environment variable:

| Variabel | Keterangan |
|---|---|
| `JWT_SECRET` | Secret untuk menandatangani dan memverifikasi token |
| `JWT_EXPIRES_IN` | Masa berlaku access token |
| `PORT` | Port server |

Masa berlaku token pada konfigurasi project adalah `15m`.

Token memuat informasi:
- `sub`: identitas pengguna.
- `role`: role pengguna.
- `iat`: waktu token dibuat.
- `exp`: waktu token kedaluwarsa.

Password tidak dimasukkan ke dalam payload JWT.

Secret JWT disimpan dalam `.env` dan tidak boleh diunggah ke repository.

## 9. Hasil Pengujian

Pengujian dilakukan menggunakan perintah cURL melalui terminal.

| No. | Skenario | Status HTTP | Hasil |
|---|---|---|---|
| 1 | Registrasi berhasil | 201 | Berhasil |
| 2 | Registrasi dengan role dari client | 400 | Berhasil |
| 3 | Login dengan password salah | 401 | Berhasil |
| 4 | Registrasi menggunakan email duplikat | 409 | Berhasil |
| 5 | Registrasi dengan format email tidak valid | 400 | Berhasil |
| 6 | Registrasi tanpa field wajib | 400 | Berhasil |
| 7 | Akses profil tanpa token | 401 | Berhasil |
| 8 | Akses dengan token kedaluwarsa | 401 | Berhasil |
| 9 | Akses dengan format Authorization salah | 401 | Berhasil |
| 10 | Akses dengan token yang dimanipulasi | 401 | Berhasil |
| 11 | Mahasiswa mengakses endpoint staf | 403 | Berhasil |

Pengujian tambahan yang telah dilakukan:
- Akses profil menggunakan token valid.
- Akses daftar pengguna menggunakan akun dosen.
- Akses endpoint staf menggunakan akun staf.

## 11. Tugas Individu

### 1. Menambahkan Role Staf

Role `staf` ditambahkan sebagai role ketiga selain `mahasiswa` dan `dosen`.

Endpoint `/protected/staf` dibuat dengan middleware autentikasi dan otorisasi khusus role staf.

### 2. Pengujian Login, Token, dan Role

Pengujian dilakukan untuk memastikan:
- Pengguna dapat login menggunakan kredensial yang benar.
- Request tanpa token ditolak.
- Token yang dimanipulasi ditolak.
- Token yang kedaluwarsa ditolak.
- Pengguna dengan role yang tidak sesuai tidak dapat mengakses endpoint tertentu.

### 3. Mengapa exp Harus Dicek pada Setiap Request?

Claim `exp` menunjukkan waktu kedaluwarsa token JWT.

Pemeriksaan `exp` diperlukan pada setiap request ke endpoint terlindungi agar token yang sudah kedaluwarsa tidak dapat digunakan kembali.

Dengan demikian, masa berlaku access token tetap diberlakukan selama pengguna mengakses aplikasi.

### 4. Perbandingan Token 15 Menit dan 24 Jam Jika Bocor

Token dengan masa berlaku 15 menit memiliki risiko penyalahgunaan yang lebih singkat apabila token bocor. Namun, pengguna mungkin perlu melakukan autentikasi kembali lebih sering.

Token dengan masa berlaku 24 jam lebih praktis karena dapat digunakan lebih lama, tetapi risiko penyalahgunaannya juga lebih besar jika token diketahui pihak lain.

Oleh karena itu, access token 15 menit dipilih untuk membatasi waktu penggunaan token apabila terjadi kebocoran.

## 12. Kesimpulan

Berdasarkan implementasi dan pengujian, aplikasi berhasil menerapkan autentikasi menggunakan JWT dan otorisasi berdasarkan role.

Middleware authentication digunakan untuk memverifikasi token dan masa berlakunya, sedangkan middleware authorization digunakan untuk membatasi akses berdasarkan role pengguna.

Dengan penerapan tersebut, endpoint yang dilindungi hanya dapat diakses oleh pengguna yang telah terautentikasi dan memiliki hak akses sesuai ketentuan.

