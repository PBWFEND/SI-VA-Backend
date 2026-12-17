# Tugas Pertemuan 10 — JWT dan Authorization

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (`SI-VA`)  
**Studi Kasus:** Sistem Informasi Perpustakaan  
**Port Default:** `3010`

---

## 1. Deskripsi Singkat

Proyek ini melanjutkan hasil Pertemuan 9 dengan menambahkan penerbitan *access token* JWT (`jsonwebtoken` HS256) pada `POST /auth/login`, middleware verifikasi token (`autentikasiWajib`), serta pembatasan hak akses berbasis role (`periksaRole`) untuk role `admin`, `petugas`, dan `anggota` pada endpoint `/protected/*`, `/buku`, dan `/anggota`.

---

## 2. Konfigurasi Environment

Salin `.env.example` menjadi `.env`, lalu buat `JWT_SECRET` acak minimal 32 byte:

```bash
node --input-type=module -e 'import { randomBytes } from "node:crypto"; console.log(randomBytes(32).toString("hex"));'
```

| Variabel | Fungsi | Wajib |
| :--- | :--- | :---: |
| `DATABASE_URL` | Lokasi database SQLite Prisma | Ya |
| `PORT` | Port server Express (`3010`) | Tidak |
| `JWT_SECRET` | Secret HS256 minimal 32 byte (server menolak startup bila kosong/pendek) | Ya |
| `JWT_EXPIRES_IN` | Masa berlaku access token (default `15m`) | Tidak |

---

## 3. Cara Menjalankan

```bash
npm install
cp .env.example .env    # isi JWT_SECRET lokal minimal 32 byte
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm start
```

---

## 4. Matriks Authorization Endpoint

| Method | Path | Role Diizinkan | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Publik (role dipaksa `anggota`) | `201`, `400`, `409` |
| `POST` | `/auth/login` | Publik | `200`, `400`, `401` |
| `GET` | `/protected/me` | `admin`, `petugas`, `anggota` | `200`, `401` |
| `GET` | `/protected/petugas` | `admin`, `petugas` | `200`, `401`, `403` |
| `GET` | `/protected/pengguna` | `admin` | `200`, `401`, `403` |
| `GET` | `/buku`, `/buku/:id` | `admin`, `petugas`, `anggota` | `200`, `401`, `404` |
| `POST/PATCH/DELETE` | `/buku`, `/buku/:id` | `admin`, `petugas` | `200`/`201`/`204`, `401`, `403` |
| `GET/POST/PATCH` | `/anggota`, `/anggota/:id` | `admin`, `petugas` | `200`/`201`, `401`, `403` |
| `DELETE` | `/anggota/:id` | `admin` | `204`, `401`, `403`, `404` |

---

## 5. Hasil Pemeriksaan dan Pengujian Aktual

- `npx prisma migrate dev --name init`: **Berhasil** (`20261216124756_init`).
- `npx prisma generate`: **Berhasil** (Prisma Client 7.10.1).
- `npm run typecheck`: **Lulus (exit code 0)**.

```text
[REG_ADMIN] POST /auth/register -> 201 | {"success":true,"message":"Registrasi berhasil","data":{"id":4,"nim":"240160221001","nama":"Admin Uji","email":"admin@perpus.test","role":"anggota","createdAt":"2026-12-16T12:50:04.732Z"}}
[REG_PETUGAS] POST /auth/register -> 201 | {"success":true,"message":"Registrasi berhasil","data":{"id":5,"nim":"240160221002","nama":"Petugas Uji","email":"petugas@perpus.test","role":"anggota","createdAt":"2026-12-16T12:50:04.921Z"}}
[REG_ANGGOTA] POST /auth/register -> 201 | {"success":true,"message":"Registrasi berhasil","data":{"id":6,"nim":"240160221032","nama":"Nur Octaviani Tri Wulandari","email":"octa@perpus.test","role":"anggota","createdAt":"2026-12-16T12:50:05.122Z"}}
[REG_ROLE_ESC] POST /auth/register -> 400 | {"success":false,"message":"Data registrasi tidak valid","details":["Field 'role' tidak dapat ditentukan melalui registrasi publik"]}
[LOGIN_ADMIN] POST /auth/login -> 200 | {"success":true,"message":"Login berhasil","data":{"token":"<JWT_REDACTED>","pengguna":{...,"role":"admin"}}}
[LOGIN_PETUGAS] POST /auth/login -> 200 | {"success":true,"message":"Login berhasil","data":{"token":"<JWT_REDACTED>","pengguna":{...,"role":"petugas"}}}
[LOGIN_ANGGOTA] POST /auth/login -> 200 | {"success":true,"message":"Login berhasil","data":{"token":"<JWT_REDACTED>","pengguna":{...,"role":"anggota"}}}
[ME_NO_TOKEN] GET /protected/me -> 401 | {"success":false,"message":"Token tidak ditemukan"}
[ME_TAMPERED] GET /protected/me -> 401 | {"success":false,"message":"Token tidak valid atau kedaluwarsa"}
[ME_ANGGOTA] GET /protected/me -> 200 | {"success":true,"message":"Profil pengguna berhasil diambil","data":{...,"role":"anggota"}}
[PETUGAS_BY_ANGGOTA] GET /protected/petugas -> 403 | {"success":false,"message":"Anda tidak memiliki izin untuk endpoint ini"}
[PETUGAS_BY_PETUGAS] GET /protected/petugas -> 200 | {"success":true,"message":"Akses area operasional petugas perpustakaan berhasil","data":{"penggunaId":5,"role":"petugas"}}
[PENGGUNA_BY_PETUGAS] GET /protected/pengguna -> 403 | {"success":false,"message":"Anda tidak memiliki izin untuk endpoint ini"}
[PENGGUNA_BY_ADMIN] GET /protected/pengguna -> 200 | {"success":true,"total":3,"data":[...]}
[BUKU_POST_ANGGOTA] POST /buku -> 403 | {"success":false,"message":"Anda tidak memiliki izin untuk endpoint ini"}
[BUKU_POST_PETUGAS] POST /buku -> 201 | {"success":true,"message":"Data buku berhasil ditambahkan","data":{"id":2,"judul":"Clean Code","penulis":"Robert Martin","tahun":2008,"stok":5}}
[BUKU_GET_ANGGOTA] GET /buku -> 200 | {"success":true,"total":1,"data":[...]}
[ANGGOTA_POST_PETUGAS] POST /anggota -> 201 | {"success":true,"message":"Anggota berhasil ditambahkan","data":{"id":2,"nama":"Nur Octaviani Tri Wulandari","nim":"240160221032","jurusan":"Sistem Informasi"}}
[ANGGOTA_GET_ANGGOTA] GET /anggota -> 403 | {"success":false,"message":"Anda tidak memiliki izin untuk endpoint ini"}
[ANGGOTA_DEL_PETUGAS] DELETE /anggota/2 -> 403 | {"success":false,"message":"Anda tidak memiliki izin untuk endpoint ini"}
[ANGGOTA_DEL_ADMIN] DELETE /anggota/2 -> 204 | (No Content)
```

---

## 6. Penggunaan AI sebagai Coding Assistant

AI membantu menyusun `token.service.ts`, `auth.middleware.ts`, dan skrip pengujian otorisasi. Seluruh skenario `401`, `403`, penolakan token yang dimodifikasi, dan akses role `admin`/`petugas`/`anggota` telah diverifikasi langsung melalui eksekusi program.
