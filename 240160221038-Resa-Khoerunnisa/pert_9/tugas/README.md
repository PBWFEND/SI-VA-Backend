# Project Pertemuan 9
## Sistem Informasi Manajemen Baloh Kopi Adhikari

### Identitas Mahasiswa

| Keterangan | Identitas |
|---|---|
| Nama | Resa Khoerunnisa |
| NIM | 240160221038 |
| Program Studi | Sistem Informasi |
| Fakultas | Fakultas Teknologi Informasi |
| Universitas | Universitas Sebelas April |

---

### 1. Deskripsi Proyek

Project ini merupakan pengembangan REST API untuk Sistem Informasi Manajemen Baloh Kopi Adhikari. Proyek ini dibuat sebagai lanjutan dari mini project Backend pada Pertemuan 8 dengan menambahkan fitur authentication berupa register, login, dan password hashing.

Aplikasi ini menggunakan Node.js, Express, Prisma ORM, dan database SQLite. Pengembangan ini bertujuan agar proses pendaftaran dan pemeriksaan akun pengguna dapat dilakukan dengan lebih aman dan terstruktur.

### 2. Teknologi yang Digunakan

- Node.js
- Express.js 5
- TypeScript
- Prisma ORM 7
- SQLite
- Better SQLite3
- Node.js Crypto (scrypt) untuk password hashing

### 3. Fitur Aplikasi

| No. | Fitur | Keterangan |
|---|---|---|
| 1 | Menu | Mengelola data menu kedai kopi. |
| 2 | Register | Mendaftarkan akun pengguna baru. |
| 3 | Login | Memeriksa email dan password pengguna. |
| 4 | Password Hashing | Mengamankan password sebelum disimpan ke database. |
| 5 | Validasi Input | Memeriksa kelengkapan dan format data yang dikirim. |
| 6 | Penanganan Error | Memberikan respons sesuai kondisi request. |

### 4. Struktur Folder

```text
tugas/
├── prisma/
│   ├── generated/
│   ├── migrations/
│   ├── dev.db
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   ├── auth.controller.ts
│   │   └── menu.controller.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── menu.routes.ts
│   └── service/
│       ├── auth.service.ts
│       └── menu.service.ts
├── .env
├── app.ts
├── client.ts
├── package.json
├── prisma.config.ts
├── README.md
└── server.ts
```

### 5. Instalasi dan Menjalankan Proyek

1. Buka terminal pada folder proyek.
2. Instal seluruh dependency:

```bash
npm install
```
3. Jalankan migrasi database:
```bash
npx prisma migrate dev
```
4. Generate Prisma Client:

```bash
npx prisma generate
```
5. Jalankan aplikasi dalam mode development:
```bash
npm run dev
```
Server berjalan pada alamat:

```text
http://localhost:3008
```

### 6. Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Menampilkan informasi proyek. |
| GET | `/health` | Memeriksa status server. |
| GET/POST/PUT/DELETE | `/menu` | Mengelola data menu sesuai route yang tersedia. |
| POST | `/auth/register` | Mendaftarkan akun baru. |
| POST | `/auth/login` | Melakukan login pengguna. |

### 7. Pengujian Authentication

Pengujian fitur authentication dilakukan menggunakan Postman untuk memastikan setiap endpoint dapat berjalan sesuai fungsinya.

**A. Register**

Endpoint:

```text
POST http://localhost:3008/auth/register
```

Contoh JSON:

```json
{
  "nama": "Resa Khoerunnisa",
  "email": "resa@example.com",
  "password": "resa12345"
}

Jika berhasil, server memberikan status `201 Created` dan mengembalikan data profil pengguna tanpa password maupun password hash.

**B. Login**

Endpoint:

```text
POST http://localhost:3008/auth/login
```

Contoh JSON:

```json
{
  "email": "resa@example.com",
  "password": "resa12345"
}

```

Jika berhasil, server memberikan status `200 OK` dan menampilkan profil pengguna.

**C. Hasil Pengujian**

| No. | Skenario Pengujian | Hasil yang Diharapkan |
|---|---|---|
| 1 | Register dengan data valid | 201 Created |
| 2 | Login dengan email dan password benar | 200 OK |
| 3 | Login dengan password salah | 401 Unauthorized |
| 4 | Register menggunakan email yang sudah terdaftar | 409 Conflict |
| 5 | Register dengan input kosong | 400 Bad Request |

### 8. Keamanan Password

Password pengguna tidak disimpan dalam bentuk teks biasa. Proyek ini menggunakan algoritma `scrypt` dari modul `node:crypto` untuk menghasilkan password hash dengan salt acak.

Saat login, password yang dimasukkan akan diverifikasi dengan hash yang tersimpan di database. Data password dan password hash tidak dikirimkan dalam response kepada pengguna.

### 9. Catatan Pengembangan

Project Pertemuan 9 merupakan pengembangan dari mini project Backend Pertemuan 8. Fitur pengelolaan menu tetap dipertahankan, sedangkan fitur register, login, validasi input, dan password hashing ditambahkan sebagai bagian dari materi authentication.

### 10. Kesimpulan

Berdasarkan hasil pengembangan dan pengujian, REST API Sistem Informasi Manajemen Baloh Kopi Adhikari telah memiliki fitur authentication yang mencakup register, login, validasi input, dan password hashing. Pengujian dilakukan menggunakan Postman untuk memastikan setiap proses memberikan respons sesuai dengan kondisi yang diuji. Dengan adanya pengembangan ini, pengelolaan akun pengguna menjadi lebih terstruktur dan keamanan password lebih terjaga.