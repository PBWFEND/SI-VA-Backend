# Tugas Pertemuan 9 — Authentication: Register, Login, dan Password Hashing

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (`SI-VA`)  
**Studi Kasus:** Sistem Informasi Perpustakaan  
**Port Default:** `3009`

---

## 1. Deskripsi Singkat

Proyek ini mengembangkan fondasi UTS Pertemuan 8 (**Sistem Informasi Perpustakaan**) dengan menambahkan fitur *authentication* (`POST /auth/register` dan `POST /auth/login`) menggunakan `node:crypto` (`scrypt` + salt acak 16 byte + `timingSafeEqual`), validasi input yang ketat, serta penyimpanan akun ke model `Pengguna` di SQLite melalui Prisma ORM 7. Fitur CRUD `Buku` dan `Anggota` dari UTS tetap dipertahankan.

---

## 2. Teknologi yang Digunakan

- Node.js `v24.15.0` (`--experimental-strip-types`, ESM)
- Express.js `5.3.0`
- TypeScript `7.0.2`
- Prisma ORM `7.10.1` & `@prisma/adapter-better-sqlite3` (`better-sqlite3` `13.0.3`)
- `node:crypto` (`randomBytes`, `scrypt`, `timingSafeEqual`)
- `dotenv` `18.0.9`

---

## 3. Cara Menjalankan

```bash
npm install
cp .env.example .env    # PowerShell: Copy-Item .env.example .env
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm start
```

Server berjalan pada `http://localhost:3009`.

---

## 4. Kontrak Endpoint Authentication

| Method | Path | Deskripsi | Status Respons |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Mendaftarkan pengguna baru (`nim`, `nama`, `email`, `password`) dengan role default `"anggota"` | `201`, `400`, `409` |
| `POST` | `/auth/login` | Memverifikasi kredensial (`email`, `password`) dan mengembalikan profil publik | `200`, `400`, `401` |

### Ketentuan Keamanan yang Diterapkan

- Password tidak pernah disimpan dalam bentuk plaintext; format penyimpanan adalah `scrypt$<saltHex>$<derivedKeyHex>` dengan salt acak 16 byte per akun.
- Verifikasi password menggunakan `timingSafeEqual` setelah panjang buffer dipastikan sama.
- `email` dan `nim` bersifat `@unique` pada database (`prisma/schema.prisma`), dan error Prisma `P2002` dipetakan menjadi `409 Conflict`.
- Registrasi publik menolak field `role` (`400 Bad Request`) dan menetapkan role `"anggota"` di server.
- Respons `register` dan `login` hanya mengembalikan profil publik (`id`, `nim`, `nama`, `email`, `role`, `createdAt`) tanpa `password` atau `passwordHash`.
- Kegagalan login (baik email tidak ditemukan maupun password salah) mengembalikan status `401` dengan pesan umum yang sama: `"Email atau password salah"`.

---

## 5. Hasil Pemeriksaan dan Pengujian Aktual

### 5.1 Typecheck & Migrasi Database
- `npx prisma migrate dev --name init`: **Berhasil** (migrasi `20261216123423_init` diterapkan ke `prisma/dev.db`).
- `npx prisma generate`: **Berhasil** (Prisma Client 7.10.1 dihasilkan ke `./prisma/generated`).
- `npm run typecheck` (`tsc --noEmit`): **Lulus (exit code 0)**.

### 5.2 Pengujian Endpoint Aktual (Port `3009`)

```text
[ROOT] GET / -> 200 | {"success":true,"project":"Sistem Informasi Perpustakaan","message":"REST API Perpustakaan (Pertemuan 9 - Authentication) berjalan"}
[HEALTH] GET /api/health -> 200 | {"success":true,"message":"API dan database terhubung"}
[REG_VALID] POST /auth/register -> 201 | {"success":true,"message":"Registrasi berhasil","data":{"id":1,"nim":"240160221032","nama":"Nur Octaviani Tri Wulandari","email":"octa@perpus.test","role":"anggota","createdAt":"2026-12-16T12:39:03.242Z"}}
[REG_DUP_EMAIL] POST /auth/register -> 409 | {"success":false,"message":"Email atau NIM sudah terdaftar"}
[REG_DUP_NIM] POST /auth/register -> 409 | {"success":false,"message":"Email atau NIM sudah terdaftar"}
[REG_BAD_NIM] POST /auth/register -> 400 | {"success":false,"message":"Data registrasi tidak valid","details":["Field 'nim' harus berupa string berisi 8 sampai 15 digit angka"]}
[REG_ROLE_ESC] POST /auth/register -> 400 | {"success":false,"message":"Data registrasi tidak valid","details":["Field 'role' tidak dapat ditentukan melalui registrasi publik"]}
[LOGIN_OK] POST /auth/login -> 200 | {"success":true,"message":"Login berhasil","data":{"id":1,"nim":"240160221032","nama":"Nur Octaviani Tri Wulandari","email":"octa@perpus.test","role":"anggota","createdAt":"2026-12-16T12:39:03.242Z"}}
[LOGIN_WRONG_PW] POST /auth/login -> 401 | {"success":false,"message":"Email atau password salah"}
[LOGIN_UNKNOWN_EMAIL] POST /auth/login -> 401 | {"success":false,"message":"Email atau password salah"}
[LOGIN_BAD_TYPE] POST /auth/login -> 400 | {"success":false,"message":"Data login tidak valid","details":["Field 'password' wajib diisi dan berupa teks"]}
[DB_HASH_CHECK] {"prefix":"scrypt","saltHexLen":32,"hashHexLen":128,"role":"anggota"}
[BUKU_POST] POST /buku -> 201 | {"success":true,"message":"Data buku berhasil ditambahkan","data":{"id":1,"judul":"Clean Code","penulis":"Robert C. Martin","tahun":2008,"stok":5}}
[BUKU_GET] GET /buku -> 200 | {"success":true,"total":1,"data":[{"id":1,"judul":"Clean Code","penulis":"Robert C. Martin","tahun":2008,"stok":5}]}
[ANGGOTA_POST] POST /anggota -> 201 | {"success":true,"message":"Anggota berhasil ditambahkan","data":{"id":1,"nama":"Nur Octaviani Tri Wulandari","nim":"240160221032","jurusan":"Sistem Informasi"}}
[ANGGOTA_GET] GET /anggota -> 200 | {"success":true,"total":1,"data":[{"id":1,"nama":"Nur Octaviani Tri Wulandari","nim":"240160221032","jurusan":"Sistem Informasi"}]}
```

---

## 6. Penggunaan AI sebagai Coding Assistant

AI digunakan sebagai asisten penyusunan struktur kode `auth.service.ts`, `auth.controller.ts`, dan skrip verifikasi endpoint. Seluruh implementasi diverifikasi ulang dengan menjalankan `prisma migrate dev`, `tsc --noEmit`, serta pengujian HTTP langsung terhadap seluruh kasus sukses dan penolakan.
