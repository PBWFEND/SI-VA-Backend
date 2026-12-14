# Tugas JWT dan Authorization (Pertemuan 10) — REST API Sistem Informasi Absensi

Pengembangan lanjutan dari proyek Pertemuan 9 dengan menambahkan **penerbitan Access Token JWT** setelah login, **middleware authentication (`401`)**, serta **Role-Based Authorization (`403`)** pada layanan **Sistem Informasi Absensi Organisasi/Mahasiswa**.

---

## 1. Identitas Mahasiswa

* **Nama:** Nabilla Natasya Putri
* **NIM:** 240160221029
* **Program Studi:** Sistem Informasi
* **Kelas:** SI-VA
* **Mata Kuliah:** Pemrograman Berbasis Web Back End (Pertemuan 10)
* **Direktori Proyek:** `240160221029-NabillaNatasya/Pertemuan-10/tugas-jwt/`

---

## 2. Teknologi dan Konfigurasi Secret

* **Stack Utama:** Node.js 22, TypeScript, Express.js 5, Prisma ORM 7, SQLite (`better-sqlite3`).
* **Pustaka Tambahan:** `jsonwebtoken` (`^9.0.2`), `@types/jsonwebtoken`.
* **Konfigurasi Environment (`.env.example`):**
  ```env
  DATABASE_URL="file:./prisma/dev.db"
  PORT=3010
  JWT_SECRET=""
  JWT_EXPIRES_IN="15m"
  ```
  `src/service/token.service.ts` memvalidasi `JWT_SECRET` saat aplikasi startup dan menolak startup jika secret kosong atau kurang dari `32` byte.

---

## 3. Cara Menjalankan Aplikasi

1. Masuk ke folder proyek:
   ```powershell
   cd D:\SI-VA-Backend\240160221029-NabillaNatasya\Pertemuan-10\tugas-jwt
   ```
2. Install dependensi dan salin `.env`:
   ```powershell
   npm install
   Copy-Item .env.example .env
   ```
3. Buat secret acak minimal 32 byte lalu tempelkan ke `JWT_SECRET` di file `.env`:
   ```bash
   node --input-type=module -e 'import { randomBytes } from "node:crypto"; console.log(randomBytes(32).toString("hex"));'
   ```
4. Terapkan migrasi dan generate Prisma Client:
   ```powershell
   npx prisma migrate dev --name add_role
   npx prisma generate
   ```
5. Jalankan server (`http://localhost:3010`):
   ```powershell
   npm start
   ```

---

## 4. Daftar Endpoint & Aturan Hak Akses

| Method | Endpoint | Auth (`401`) | Role Diizinkan (`403`) | Keterangan |
|:---:|---|---|---|---|
| `GET` | `/` | Publik | Semua | Informasi status API |
| `GET` | `/api/health` | Publik | Semua | Health check SQLite |
| `POST` | `/auth/register` | Publik | Menolak field `role` (`400`) | Registrasi selalu menetapkan role `mahasiswa` |
| `POST` | `/auth/login` | Publik | Semua | Verifikasi kredensial & terbitkan JWT (`token`) |
| `GET` | `/protected/me` | Wajib JWT | Semua role terautentikasi | Profil akun pengguna saat ini |
| `GET` | `/protected/staf` | Wajib JWT | `staf`, `pengurus`, `admin`, `dosen` | Rekapitulasi jumlah status absensi |
| `GET` | `/protected/pengguna` | Wajib JWT | `admin`, `dosen` | Daftar seluruh pengguna terdaftar |
| `GET` | `/absensi`, `/absensi/:id` | Wajib JWT | Semua role terautentikasi | Membaca daftar/detail data absensi |
| `POST` | `/absensi` | Wajib JWT | Semua role terautentikasi | Mencatat absensi baru |
| `PATCH`, `PUT` | `/absensi/:id` | Wajib JWT | `staf`, `pengurus`, `admin`, `dosen` | Memperbarui data/status absensi |
| `DELETE` | `/absensi/:id` | Wajib JWT | `admin`, `dosen` | Menghapus data absensi |

---

## 5. Pengujian Manual dengan `curl`

1. **Register akun baru** (selalu mendapat role `mahasiswa`; mengirim `"role":"admin"` ditolak `400`):
   ```bash
   curl -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" \
     -d '{"nama":"Nabilla Natasya Putri","email":"nabilla@p10.test","password":"password-kuat-123"}'
   ```
2. **Provisioning role `staf` / `admin` untuk uji lokal (non-publik):**
   Jalankan `npx prisma studio`, ubah kolom `role` akun uji pada tabel `pengguna` menjadi `staf` atau `admin`, lalu login ulang untuk memperoleh token dengan role baru.
3. **Login untuk mendapatkan JWT:**
   ```bash
   curl -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" \
     -d '{"email":"nabilla@p10.test","password":"password-kuat-123"}'
   ```
4. **Uji endpoint terlindungi & pembedaan `401` vs `403`:**
   ```bash
   curl -i http://localhost:3010/protected/me
   curl -i http://localhost:3010/protected/me -H "Authorization: Bearer TOKEN"
   curl -i http://localhost:3010/protected/pengguna -H "Authorization: Bearer TOKEN_MAHASISWA"
   curl -i http://localhost:3010/protected/pengguna -H "Authorization: Bearer TOKEN_ADMIN"
   ```

---

## 6. Hasil Pengujian Terintegrasi (`npx tsc --noEmit` & `npm test`)

* **TypeScript Type Check (`npx tsc --noEmit`):** **0 error** (Lulus).
* **Automated Test Suite (`npm test` / `test-jwt.ts`):** **19 / 19 skenario PASS**.

| No | Skenario | Endpoint | Ekspektasi | Aktual | Hasil |
|:-:|:---|:---|---:|---:|:---:|
| 1 | Register menyertakan field `role` ditolak | `POST /auth/register` | 400 | 400 | PASS |
| 2 | Register publik berhasil dengan role default `mahasiswa` | `POST /auth/register` | 201 | 201 | PASS |
| 3–4 | Login `mahasiswa` & `admin` menerbitkan JWT tanpa `passwordHash` | `POST /auth/login` | 200 | 200 | PASS |
| 5–7 | Akses `/protected/me` tanpa token / token dimodifikasi / token expired | `GET /protected/me` | 401 | 401 | PASS |
| 8 | Akses `/protected/me` dengan token valid | `GET /protected/me` | 200 | 200 | PASS |
| 9–10 | `/protected/pengguna` ditolak untuk `mahasiswa` (`403`), diizinkan untuk `admin` (`200`) | `GET /protected/pengguna` | 403 / 200 | 403 / 200 | PASS |
| 11–12 | `/protected/staf` ditolak untuk `mahasiswa` (`403`), diizinkan untuk `staf` (`200`) | `GET /protected/staf` | 403 / 200 | 403 / 200 | PASS |
| 13–18 | Integrasi CRUD `/absensi` (`GET` 401 tanpa token, `POST` 201, `PATCH` 403 mhs / 200 staf, `DELETE` 403 staf / 204 admin) | `/absensi` | 401/201/403/200/204 | Sesuai | PASS |
| 19 | Endpoint publik `/api/health` tetap dapat diakses tanpa token | `GET /api/health` | 200 | 200 | PASS |

---

## 7. Panduan Pengambilan Bukti Screenshot Manual

Untuk melengkapi bukti laporan jika diminta dosen, jalankan `npm start` dan ambil tangkapan layar pada Postman/terminal untuk:
1. `POST /auth/register` yang menyertakan `"role":"admin"` (`400 Bad Request`).
2. `POST /auth/login` yang menampilkan field `token` pada response JSON (`200 OK`).
3. `GET /protected/me` dan `GET /absensi` tanpa token (`401 Unauthorized`).
4. `DELETE /absensi/:id` memakai token `mahasiswa` (`403 Forbidden`) vs token `admin` (`204 No Content`).

