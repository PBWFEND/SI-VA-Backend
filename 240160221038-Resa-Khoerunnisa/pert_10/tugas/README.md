
# Pertemuan 10 — JWT dan Authorization

## Identitas Mahasiswa

- Nama: Resa Khoerunnisa
- NIM: 240160221038
- Program Studi: Sistem Informasi
- Universitas: Universitas Sebelas April

## Deskripsi Project

Project ini merupakan pengembangan dari tugas backend sebelumnya untuk Sistem Informasi Manajemen Baloh Kopi Adhikari.

Pada Pertemuan 10, project dikembangkan dengan menambahkan fitur JSON Web Token (JWT) untuk autentikasi pengguna dan Authorization untuk membatasi akses berdasarkan role pengguna.

Dengan adanya fitur ini, sistem dapat memastikan bahwa hanya pengguna yang memiliki token valid yang dapat mengakses endpoint terlindungi. Selain itu, hak akses pengguna dibedakan berdasarkan role yang dimiliki.

## Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- SQLite
- JSON Web Token (JWT)
- Postman

## Fitur yang Dikembangkan

1. Register pengguna untuk membuat akun baru.
2. Login pengguna menggunakan email dan password.
3. Pembuatan JWT setelah login berhasil.
4. Verifikasi token JWT sebelum mengakses endpoint terlindungi.
5. Middleware autentikasi untuk memeriksa token.
6. Middleware authorization untuk memeriksa role pengguna.
7. Melihat profil pengguna yang sedang login.
8. Melihat daftar pengguna dengan pembatasan hak akses.

## Role Pengguna

| Role | Hak Akses |
|---|---|
| Customer | Melihat profil sendiri dan melakukan pemesanan sesuai fitur sistem |
| Kasir | Mengakses fitur sesuai hak akses kasir |
| Admin | Mengelola fitur administrasi sistem |
| Pemilik | Melihat dan mengelola seluruh fitur sistem |

Pendaftaran akun secara umum menggunakan role customer secara otomatis. Role khusus diberikan melalui proses pengelolaan yang tepercaya.

## Struktur Folder

```text
tugas/
├── prisma/
│   ├── generated/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   ├── auth.controller.ts
│   │   ├── menu.controller.ts
│   │   └── protected.controller.ts
│   ├── middleware/
│   │   └── auth.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── menu.routes.ts
│   │   └── protected.routes.ts
│   └── service/
│       ├── auth.service.ts
│       ├── menu.service.ts
│       └── token.service.ts
├── .env
├── app.ts
├── client.ts
├── package.json
├── prisma.config.ts
├── server.ts
└── tsconfig.json
```

## Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Mendaftarkan akun baru |
| POST | `/auth/login` | Login dan mendapatkan token JWT |
| GET | `/protected/me` | Mengambil profil pengguna sendiri |
| GET | `/protected/pengguna` | Mengambil daftar pengguna khusus admin dan pemilik |

## Konfigurasi JWT

JWT menggunakan algoritma HS256 dengan masa berlaku token selama 15 menit.

Tambahkan konfigurasi berikut pada file `.env`:

```env
JWT_SECRET=isi_secret_acak_minimal_32_byte
JWT_EXPIRES_IN=15m
```

Jangan membagikan nilai JWT_SECRET kepada orang lain atau mengunggah file `.env` ke GitHub.

## Cara Menjalankan Project

1. Buka terminal pada folder project.
2. Install dependency:

```bash
npm install
```

3. Generate Prisma Client:

```bash
npx prisma generate
```

4. Jalankan migrasi database:

```bash
npx prisma migrate dev
```

5. Jalankan server:

```bash
npm run dev
```

Server berjalan pada alamat:

```text
http://localhost:3008
```

## Pengujian API

Pengujian dilakukan menggunakan Postman dengan hasil sebagai berikut:

| No. | Skenario Pengujian | Hasil |
|---|---|---|
| 1 | Register akun baru | 201 Created |
| 2 | Login dan mendapatkan JWT | 200 OK |
| 3 | Mengakses profil tanpa token | 401 Unauthorized |
| 4 | Mengakses profil dengan token valid | 200 OK |
| 5 | Customer mengakses daftar pengguna | 403 Forbidden |
| 6 | Menggunakan token tidak valid | 401 Unauthorized |
| 7 | Register menggunakan email yang sudah terdaftar | 409 Conflict |

Berdasarkan pengujian yang dilakukan, seluruh skenario pengujian berhasil sesuai dengan hasil yang diharapkan.

## Kesimpulan

Pada Pertemuan 10, project backend Sistem Informasi Manajemen Baloh Kopi Adhikari berhasil dikembangkan dengan menambahkan autentikasi menggunakan JSON Web Token (JWT) dan authorization berdasarkan role pengguna.

Fitur yang dikembangkan memungkinkan sistem memeriksa keabsahan token sebelum memberikan akses ke endpoint tertentu. Selain itu, pembatasan hak akses berdasarkan role membantu menjaga keamanan data dan memastikan setiap pengguna hanya dapat mengakses fitur sesuai kewenangannya.
