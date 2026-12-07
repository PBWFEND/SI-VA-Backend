# Pertemuan 9 - Tugas Authentication
**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Deskripsi

Project ini merupakan tugas individu Pertemuan 9 pada mata kuliah Pemrograman Web Backend. Project mengimplementasikan fitur autentikasi pengguna menggunakan Node.js, Express, TypeScript, Prisma ORM, dan SQLite.

Fitur utama yang tersedia:
- Registrasi pengguna (`POST /auth/register`).
- Login pengguna (`POST /auth/login`).
- Password disimpan menggunakan hashing `scrypt`.
- Email harus unik.
- Validasi data dan format email.
- Password dan password hash tidak ditampilkan dalam respons API.

## Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- better-sqlite3
- scrypt (`node:crypto`)

## Instalasi dan Menjalankan Project

1. Pastikan Node.js sudah terpasang.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Salin file konfigurasi environment:

   ```bash
   cp .env.example .env
   ```

4. Jalankan migrasi database:

   ```bash
   npx prisma migrate dev
   ```

5. Generate Prisma Client:

   ```bash
   npx prisma generate
   ```

6. Jalankan server:

   ```bash
   npm run dev
   ```

Server berjalan pada:

```text
http://localhost:3008
```

## Endpoint API

### 1. Register

**Endpoint:** `POST /auth/register`

Digunakan untuk mendaftarkan pengguna baru.

Contoh request:

```json
{
  "nama": "Faatin Ashri Widiatin",
  "email": "faatin.ashri@gmail.com",
  "password": "password123"
}
```

Respons berhasil:

**HTTP 201 Created**

```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "id": 1,
    "nama": "Faatin Ashri Widiatin",
    "email": "faatin.ashri@gmail.com",
    "createdAt": "2026-12-03T14:00:19.231Z"
  }
}
```

### 2. Login

**Endpoint:** `POST /auth/login`

Digunakan untuk melakukan autentikasi pengguna yang sudah terdaftar.

Contoh request:

```json
{
  "email": "faatin.ashri@gmail.com",
  "password": "password123"
}
```

Respons berhasil:

**HTTP 200 OK**

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Faatin Ashri Widiatin",
    "email": "faatin.ashri@gmail.com",
    "createdAt": "2026-12-03T14:00:19.231Z"
  }
}
```

## Hasil Pengujian API

Pengujian dilakukan menggunakan perintah `curl` melalui terminal.

| No. | Skenario Pengujian | Status HTTP | Hasil |
|---|---|---:|---|
| 1 | Register dengan data pengguna valid | 201 | Berhasil |
| 2 | Login dengan email dan password benar | 200 | Berhasil |
| 3 | Login dengan password salah | 401 | Ditolak sesuai harapan |
| 4 | Register menggunakan email yang sudah terdaftar | 409 | Ditolak sesuai harapan |
| 5 | Register dengan format email tidak valid | 400 | Ditolak sesuai harapan |
| 6 | Register dengan password kurang dari 8 karakter | 400 | Ditolak sesuai harapan |

### Detail Respons Pengujian

**1. Register berhasil**

Nama: Faatin Ashri Widiatin

Email: faatin.ashri@gmail.com

Respons: `201 Created`

Pesan: `Registrasi berhasil`

**2. Login berhasil**

Menggunakan email dan password yang benar.

Respons: `200 OK`

Pesan: `Login berhasil`

**3. Login dengan password salah**

```json
{
  "success": false,
  "message": "Email atau password salah"
}
```

Status: `401 Unauthorized`

**4. Register dengan email duplikat**

```json
{
  "success": false,
  "message": "Email sudah terdaftar"
}
```

Status: `409 Conflict`

**5. Register dengan format email tidak valid**

```json
{
  "success": false,
  "message": "Format email tidak valid"
}
```

Status: `400 Bad Request`

**6. Register dengan password kurang dari 8 karakter**

```json
{
  "success": false,
  "message": "Password minimal 8 karakter"
}
```

Status: `400 Bad Request`

## Keamanan

- Password tidak disimpan dalam bentuk teks biasa.
- Password diproses menggunakan algoritma hashing `scrypt`.
- Verifikasi password menggunakan `timingSafeEqual`.
- Email pengguna memiliki batasan unik.
- Password dan password hash tidak disertakan dalam respons API.
- Pesan kegagalan login dibuat umum untuk menghindari pengungkapan informasi akun.

## Penutup

Project ini mengimplementasikan fitur dasar autentikasi pengguna berupa registrasi dan login, dilengkapi hashing password, validasi input, serta penanganan email duplikat dan kredensial yang salah.