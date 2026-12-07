# Tugas Authentication (Pertemuan 9) — REST API Sistem Informasi Absensi

Implementasi **Authentication** (`POST /auth/register` dan `POST /auth/login`) dengan *password hashing* `scrypt` (`node:crypto`) yang diintegrasikan ke proyek fondasi **Sistem Informasi Absensi Organisasi/Mahasiswa** dari Pertemuan 8.

---

## 1. Identitas Mahasiswa

* **Nama:** Nabilla Natasya Putri
* **NIM:** 240160221029
* **Program Studi:** Sistem Informasi
* **Kelas:** SI-VA
* **Mata Kuliah:** Pemrograman Berbasis Web Back End (Pertemuan 9)
* **Direktori Proyek:** `240160221029-NabillaNatasya/Pertemuan-9/tugas-otentikasi/`

---

## 2. Teknologi yang Digunakan

* **Runtime:** Node.js 22 (`--experimental-strip-types`)
* **Bahasa:** TypeScript (ES Modules)
* **Framework:** Express.js 5
* **Database & ORM:** SQLite + Prisma ORM 7 (`@prisma/adapter-better-sqlite3`, `better-sqlite3`)
* **Hashing:** `node:crypto` (`randomBytes`, `scrypt`, `timingSafeEqual`)

---

## 3. Struktur Direktori Proyek

```text
tugas-otentikasi/
├── app.ts                      # Setup Express, JSON parser, router /auth & /absensi, 404, error handler
├── server.ts                   # HTTP server (port 3009) dan graceful shutdown
├── client.ts                   # Facade singleton PrismaClient
├── prisma.config.ts            # Konfigurasi Prisma 7
├── package.json                # Dependensi & script npm (start, dev, test, prisma:*)
├── tsconfig.json               # Konfigurasi TypeScript
├── .env.example                # Template variabel lingkungan (PORT=3009, DATABASE_URL)
├── .gitignore                  # Mengabaikan node_modules, .env, generated, dan dev.db
├── test-auth.ts                # Test suite otomatis authentication & regresi CRUD Absensi
├── prisma/
│   ├── schema.prisma           # Model Absensi (P8) + Model Pengguna (P9)
│   └── migrations/             # Riwayat migrasi (init_mahasiswa, init_absensi, init_auth)
└── src/
    ├── config/client.ts        # Singleton PrismaClient dengan PrismaBetterSqlite3
    ├── controller/
    │   ├── absensi.controller.ts
    │   └── auth.controller.ts  # Validasi register/login & penanganan konflik P2002
    ├── routes/
    │   ├── absensi.routes.ts
    │   └── auth.routes.ts      # POST /auth/register, POST /auth/login
    └── service/
        ├── absensi.service.ts
        └── auth.service.ts     # Hashing scrypt, timingSafeEqual, & query Prisma aman
```

---

## 4. Instalasi, Migrasi, dan Menjalankan Server

1. Masuk ke direktori proyek:
   ```powershell
   cd D:\SI-VA-Backend\240160221029-NabillaNatasya\Pertemuan-9\tugas-otentikasi
   ```
2. Pasang dependensi dan salin konfigurasi environment:
   ```powershell
   npm install
   Copy-Item .env.example .env
   ```
3. Terapkan migrasi dan generate Prisma Client:
   ```powershell
   npx prisma migrate dev --name init_auth
   npx prisma generate
   ```
4. Jalankan server:
   ```powershell
   npm start
   ```
   Server berjalan pada `http://localhost:3009`.

---

## 5. Daftar Endpoint

| Method | Endpoint | Fungsi | Status Sukses | Status Gagal |
|:---:|---|---|---:|---:|
| `GET` | `/` | Informasi status API | `200` | — |
| `GET` | `/api/health` | Pemeriksaan kesehatan database SQLite | `200` | `500` |
| `POST` | `/auth/register` | Registrasi akun baru (`nama`, `nim?`, `email`, `password`) | `201` | `400`, `409` |
| `POST` | `/auth/login` | Verifikasi kredensial (`email`, `password`) | `200` | `400`, `401` |
| `GET` | `/absensi` | Daftar absensi (filter `status`, `nim`, `tanggal`) | `200` | `400` |
| `GET` | `/absensi/:id` | Detail absensi berdasarkan ID | `200` | `400`, `404` |
| `POST` | `/absensi` | Tambah catatan absensi | `201` | `400` |
| `PATCH` / `PUT` | `/absensi/:id` | Perbarui catatan absensi | `200` | `400`, `404` |
| `DELETE` | `/absensi/:id` | Hapus catatan absensi | `204` | `400`, `404` |

---

## 6. Contoh Pengujian dengan `curl`

### A. Register Akun Baru (`POST /auth/register`)
```bash
curl -i -X POST http://localhost:3009/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Nabilla Natasya Putri","nim":"240160221029","email":"nabilla@example.test","password":"password-kuat-123"}'
```
*Response (`201 Created`):* hanya mengembalikan profil publik (`id`, `nama`, `nim`, `email`, `createdAt`), tanpa `password` ataupun `passwordHash`.

### B. Login Kredensial Benar (`POST /auth/login`)
```bash
curl -i -X POST http://localhost:3009/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nabilla@example.test","password":"password-kuat-123"}'
```

### C. Login Kredensial Salah (`POST /auth/login`)
```bash
curl -i -X POST http://localhost:3009/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nabilla@example.test","password":"salah-password"}'
```
*Response (`401 Unauthorized`):* `{"success":false,"message":"Email atau password tidak sesuai"}`

---

## 7. Hasil Pengujian Terintegrasi (`npx tsc --noEmit` & `npm test`)

* **TypeScript Type Check (`npx tsc --noEmit`):** **0 error** (Lulus).
* **Automated Test Suite (`npm test` / `test-auth.ts`):** **14 / 14 skenario PASS**.

| No | Skenario | Endpoint | Ekspektasi | Aktual | Hasil |
|:-:|:---|:---|---:|---:|:---:|
| 1 | Register berhasil (tanpa NIM) & tanpa bocor hash | `POST /auth/register` | 201 | 201 | PASS |
| 2 | Register berhasil (dengan NIM) & tanpa bocor hash | `POST /auth/register` | 201 | 201 | PASS |
| 3 | Password tersimpan ter-hash format `scrypt$salt$key` di SQLite | DB `pengguna` | — | Terverifikasi | PASS |
| 4 | Register email duplikat ditolak (`P2002`) | `POST /auth/register` | 409 | 409 | PASS |
| 5 | Register input tidak valid (email & password pendek) | `POST /auth/register` | 400 | 400 | PASS |
| 6 | Register format NIM tidak valid | `POST /auth/register` | 400 | 400 | PASS |
| 7 | Login kredensial benar tanpa bocor hash | `POST /auth/login` | 200 | 200 | PASS |
| 8 | Login password salah | `POST /auth/login` | 401 | 401 | PASS |
| 9 | Login email tidak terdaftar (pesan umum sama) | `POST /auth/login` | 401 | 401 | PASS |
| 10–14 | Regresi P8 (`GET /api/health`, `POST/GET/PATCH/DELETE /absensi`) | `/api/health`, `/absensi` | 200/201/204 | 200/201/204 | PASS |

---

## 8. Panduan Pengambilan Bukti Screenshot Manual (Opsional jika Diminta Dosen)

1. Jalankan `npm start` di folder `Pertemuan-9/tugas-otentikasi/`.
2. Buka Postman atau terminal dan ambil tangkapan layar untuk:
   - `POST /auth/register` sukses (`201 Created`).
   - `POST /auth/register` dengan email sama (`409 Conflict`).
   - `POST /auth/register` dengan input tidak valid (`400 Bad Request`).
   - `POST /auth/login` kredensial benar (`200 OK`) dan kredensial salah (`401 Unauthorized`).
   - Isi tabel `pengguna` pada `npx prisma studio` yang memperlihatkan kolom `passwordHash` diawali `scrypt$`.

