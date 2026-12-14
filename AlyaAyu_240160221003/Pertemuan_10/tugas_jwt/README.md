# Tugas JWT dan Authorization — Sistem Informasi Perpustakaan (Pertemuan 10)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)
- **Port Default:** `3010`

---

## 1. Deskripsi

Project ini melanjutkan project Pertemuan 9 (`tugas_authentication`) dengan menambahkan **JWT Access Token** (`jsonwebtoken`) dan **Role-Based Authorization**:

- `POST /auth/register`: registrasi publik selalu memakai role default `mahasiswa` (field `role` dari body ditolak dengan `400`).
- `POST /auth/login`: memverifikasi password dengan `scrypt` dan menerbitkan JWT `token` (`sub`, `role`, `exp` singkat `15m`) tanpa mengembalikan `passwordHash`.
- Middleware `autentikasiWajib`: memeriksa `Authorization: Bearer <token>`, mengembalikan `401 Unauthorized` bila token tidak ada, rusak, atau kedaluwarsa.
- Middleware `periksaRole(...roles)`: mengembalikan `403 Forbidden` bila user sudah terautentikasi tetapi role-nya tidak memiliki izin.
- Endpoint terlindungi pada `/protected/me`, `/protected/pengguna` (`dosen`), `/buku` (`POST`/`PATCH`/`DELETE` khusus `dosen`/`staf`), dan `/anggota` (`GET` terautentikasi, tulis khusus `dosen`/`staf`).

---

## 2. Konfigurasi Secret & Cara Menjalankan

```bash
npm install
cp .env.example .env
# Generate secret acak minimal 32 byte untuk JWT_SECRET di .env:
node --input-type=module -e 'import { randomBytes } from "node:crypto"; console.log(randomBytes(32).toString("hex"));'
npx prisma migrate dev --name init
npx prisma generate
npm start
```

Server menolak startup apabila `JWT_SECRET` kosong atau panjangnya kurang dari 32 byte.

---

## 3. Daftar Endpoint

| Method | Endpoint | Akses | Sukses | Error |
|---|---|---|---|---|
| `GET` | `/health` | Publik | `200` | - |
| `POST` | `/auth/register` | Publik | `201` | `400`, `409` |
| `POST` | `/auth/login` | Publik (mengembalikan JWT `token`) | `200` | `400`, `401` |
| `GET` | `/protected/me` | Semua role terautentikasi | `200` | `401`, `404` |
| `GET` | `/protected/pengguna` | Role `dosen` | `200` | `401`, `403` |
| `GET` | `/buku`, `/buku/:id` | Publik | `200` | `400`, `404` |
| `POST/PATCH/DELETE` | `/buku`, `/buku/:id` | Role `dosen`, `staf` | `201`/`200`/`204` | `400`, `401`, `403`, `404` |
| `GET` | `/anggota`, `/anggota/:id` | Semua role terautentikasi | `200` | `401`, `400`, `404` |
| `POST/PATCH/DELETE` | `/anggota`, `/anggota/:id` | Role `dosen`, `staf` | `201`/`200`/`204` | `400`, `401`, `403`, `404` |

---

## 4. Contoh Pengujian

```bash
# Login dan simpan token
curl -i -X POST http://localhost:3010/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alya@example.test","password":"password-kuat-123"}'

# Akses tanpa token -> 401
curl -i http://localhost:3010/protected/me

# Akses dengan token valid -> 200
curl -i http://localhost:3010/protected/me -H "Authorization: Bearer <TOKEN>"

# Akses role tidak sesuai (mahasiswa ke /protected/pengguna) -> 403
curl -i http://localhost:3010/protected/pengguna -H "Authorization: Bearer <TOKEN_MAHASISWA>"
```
