# PERTEMUAN 12
## Error Handling, Logging, dan Konfigurasi
### Sistem Informasi Manajemen Baloh Kopi Adhikari

###  Identitas 

- Nama: Resa Khoerunnisa
- NIM: 240160221038
- Program Studi: Sistem Informasi
- Pertemuan: 12


## Deskripsi Project

Pada Pertemuan 12  pengembangan difokuskan pada penerapan konfigurasi environment, pengelolaan database menggunakan Prisma, error handling, logging, serta pengujian keamanan API.

## Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma ORM 7.10.1
- SQLite
- JSON Web Token (JWT)
- Helmet
- CORS
- Express Rate Limit
- Postman
- Visual Studio Code

## Fitur yang Dikembangkan

1. **Environment Configuration**  
   Mengatur konfigurasi aplikasi melalui file `env.ts` dan `.env`, seperti port server, database URL, lingkungan aplikasi, tingkat logging, dan CORS.

2. **Database Management**  
   Menggunakan Prisma ORM untuk mengelola database SQLite serta melakukan migrasi berdasarkan struktur model pada `schema.prisma`.

3. **Error Handling**  
   Menggunakan `AppError` untuk menangani kesalahan seperti validasi data, data tidak ditemukan, konflik data, dan kesalahan internal server.

4. **Logging**  
   Mencatat aktivitas permintaan API dengan informasi waktu, tingkat log, pesan, serta konteks permintaan.

5. **Authentication**  
   Menggunakan JSON Web Token (JWT) untuk proses registrasi, login, dan autentikasi pengguna.

6. **Protected Route**  
   Melindungi endpoint tertentu agar hanya dapat diakses menggunakan token yang valid.

7. **API Security**  
   Menerapkan Helmet, CORS, pembatasan ukuran request body, dan Rate Limiting untuk meningkatkan keamanan API.

## Struktur Project

```text
tugas/
├── prisma/
│   ├── generated/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── controller/
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-handler.ts
│   ├── logger/
│   │   └── logger.ts
│   ├── routes/
│   └── service/
├── app.ts
├── server.ts
├── client.ts
├── prisma.config.ts
├── package.json
├── package-lock.json
├── .env
└── README.md
```

## Konfigurasi Project

Buat file `.env` pada folder utama project dan sesuaikan isinya dengan konfigurasi lokal:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3008
JWT_SECRET="isi_dengan_secret_acak_yang_kuat"
JWT_EXPIRES_IN=15m
LOG_LEVEL=info
NODE_ENV=development
CORS_ORIGIN=http://localhost:3008
```

**Catatan:** File `.env` tidak boleh diunggah ke repository publik karena berisi informasi konfigurasi dan secret aplikasi.

## Instalasi dan Menjalankan Project

1. Instal seluruh dependency:

```bash
npm install
```

2. Generate Prisma Client:

```bash
npm run prisma:generate
```

3. Jalankan migrasi database:

```bash
npm run prisma:migrate -- --name init
```

4. Jalankan server dalam mode development:

```bash
npm run dev
```

5. Akses API melalui:

```text
http://localhost:3008
```

## Pengujian API

Pengujian dilakukan menggunakan Postman dengan beberapa skenario berikut:

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Menampilkan data menu (GET) | Berhasil |
| 2 | Menambahkan data menu (POST) | Berhasil |
| 3 | Registrasi pengguna | Berhasil |
| 4 | Login pengguna | Berhasil |
| 5 | Login dengan password salah | Berhasil ditolak |
| 6 | Registrasi email duplikat | Berhasil ditolak |
| 7 | Protected Route tanpa token | 401 Unauthorized |
| 8 | Protected Route dengan token tidak valid | 401 Unauthorized |
| 9 | Protected Route dengan token valid | Berhasil |
| 10 | Pengujian data tidak valid | Berhasil ditangani |
| 11 | Pengujian endpoint tidak ditemukan | 404 Not Found |
| 12 | Pengujian Rate Limiting | 429 Too Many Requests |
| 13 | Pengujian Logging | Berhasil |

## Hasil yang Dicapai

Pada Pertemuan 12, project Sistem Informasi Manajemen Baloh Kopi Adhikari berhasil dikembangkan dengan penambahan konfigurasi environment, pengelolaan database menggunakan Prisma, penerapan error handling, dan logging.

Selain itu, fitur authentication, protected route, serta keamanan API telah diuji menggunakan Postman. Berdasarkan pengujian yang dilakukan, setiap fitur dapat berjalan sesuai dengan skenario pengujian yang telah diterapkan.

## Penutup

Pengembangan P12 menjadi kelanjutan dari project P11 dengan fokus pada peningkatan pengelolaan backend, keamanan, dan penanganan kesalahan. Dengan adanya pengembangan ini, API Sistem Informasi Manajemen Baloh Kopi Adhikari menjadi lebih terstruktur dan lebih mudah dikelola.
