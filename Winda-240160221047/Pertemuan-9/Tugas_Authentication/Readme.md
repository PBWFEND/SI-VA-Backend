# TUGAS AUTHENTICATION — pertemuan 9

- **Nama:** Winda Nurhidayah
- **NIM:** 240160221047
- **Kelas:** SI-VA
- **Mata Kuliah:** Backend

## Deskripsi

Project ini merupakan tugas Pertemuan 9 mata kuliah Backend Development yang membahas proses authentication pada REST API.

Fitur yang dibuat meliputi registrasi akun dan login pengguna. Password yang dimasukkan saat registrasi tidak disimpan secara langsung, tetapi diolah menggunakan metode hashing `scrypt` sebelum disimpan ke database.

## Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- Postman
- Node.js Crypto (`scrypt`)

## Struktur Folder

```text
tugas_authentication/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── generated/
├── src/
│   ├── controller/
│   │   └── auth.controller.ts
│   ├── routes/
│   │   └── auth.routes.ts
│   └── service/
│       └── auth.service.ts
├── .env
├── .env.example
├── client.ts
├── prisma.config.ts
├── server.ts
├── package.json
└── README.md
```

## Cara Menjalankan Project

1. Install seluruh dependency:

```bash
npm install
```

2. Buat file `.env` dari `.env.example`.

Untuk Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Jalankan Prisma Client:

```bash
npx prisma generate
```

4. Jalankan migrasi database:

```bash
npx prisma migrate dev --name init
```

5. Jalankan server:

```bash
npm start
```

Jika berhasil, server akan berjalan pada alamat:

```text
http://localhost:3009
```

## Endpoint API

### 1. Health Check

- **Method:** GET
- **URL:** `/health`

Digunakan untuk memeriksa apakah server berjalan dengan baik.

### 2. Register

- **Method:** POST
- **URL:** `/auth/register`

Digunakan untuk mendaftarkan akun pengguna baru.

Contoh request body:

```json
{
  "nama": "Winda Nurhidayah",
  "email": "winda@gmail.com",
  "password": "password-kuat-123"
}
```

Jika berhasil, sistem memberikan informasi akun yang dibuat tanpa menampilkan password maupun password hash.

### 3. Login

- **Method:** POST
- **URL:** `/auth/login`

Digunakan untuk melakukan login menggunakan email dan password yang sudah didaftarkan.

Contoh request body:

```json
{
  "email": "winda@gmail.com",
  "password": "password-kuat-123"
}
```

Jika email dan password sesuai, sistem akan memberikan respons login berhasil.

## Pengujian API

Pengujian dilakukan menggunakan PowerShell dengan `Invoke-RestMethod`.

Pengujian yang dilakukan meliputi:

1. **Register akun:** berhasil membuat akun pengguna baru.
2. **Login dengan password benar:** berhasil melakukan login.
3. **Login dengan password salah:** ditolak oleh sistem.
4. **Register dengan email yang sudah terdaftar:** ditolak karena email harus unik.

### Contoh Perintah curl

Perintah berikut dapat digunakan melalui Git Bash, Linux, atau macOS.

**Register:**

```bash
curl -X POST http://localhost:3009/auth/register \
-H "Content-Type: application/json" \
-d '{"nama":"Winda Nurhidayah","email":"winda@gmail.com","password":"password-kuat-123"}'
```

**Login:**

```bash
curl -X POST http://localhost:3009/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"winda@gmail.com","password":"password-kuat-123"}'
```

## Keamanan Password

Pada project ini, password pengguna diproses menggunakan metode hashing `scrypt` dengan salt acak sebelum disimpan ke database.

Password asli tidak disimpan secara langsung. Selain itu, data yang dikirimkan melalui respons API hanya menampilkan informasi akun yang diperlukan dan tidak menyertakan password maupun password hash.

## Kesimpulan

Melalui tugas ini, saya mempelajari cara membuat fitur authentication sederhana menggunakan Express.js, Prisma ORM, dan SQLite. Fitur registrasi dan login berhasil dibuat dan diuji. Saya juga memahami pentingnya hashing password dan pembatasan informasi yang ditampilkan pada respons API agar data pengguna lebih aman.