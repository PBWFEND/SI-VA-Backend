# Tugas Pertemuan 11 — Keamanan Backend dan API

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (`SI-VA`)  
**Studi Kasus:** Sistem Informasi Perpustakaan  
**Port Default:** `3011`

---

## 1. Deskripsi Singkat

Proyek ini melanjutkan hasil Pertemuan 10 dengan menambahkan lapisan pertahanan keamanan API: `helmet`, CORS selektif berbasis whitelist `CORS_ORIGIN`, `express-rate-limit` umum dan ketat (`429`), batas ukuran request body `100kb` (`413`), `X-Request-Id`, validasi ketat body/params/query (`minLength` judul, batas 32-bit integer), query terparameterisasi Prisma ORM, dan error handler tanpa kebocoran detail internal.

---

## 2. Konfigurasi Environment (`.env.example`)

| Variabel | Fungsi | Contoh / Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | Lokasi database SQLite Prisma | `file:./prisma/dev.db` |
| `PORT` | Port server | `3011` |
| `JWT_SECRET` | Secret HS256 minimal 32 byte | Diisi lokal |
| `JWT_EXPIRES_IN` | Masa berlaku JWT | `15m` |
| `CORS_ORIGIN` | Daftar origin diizinkan dipisah koma | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MS` | Jendela waktu rate limit (ms) | `15000` |
| `RATE_LIMIT_MAX` | Batas request umum per jendela | `100` |
| `RATE_LIMIT_WRITE_MAX` | Batas request pada `/auth` dan operasi tulis | `20` |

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

## 4. Security Checklist Ringkas

- `app.disable("x-powered-by")` & `helmet()` dipasang sebelum semua route.
- `cors()` hanya mengizinkan origin dalam `CORS_ORIGIN` (tidak memakai `origin: true` atau `*`).
- `express-rate-limit` aktif pada seluruh route (`pembatasiUmum`) serta lebih ketat (`pembatasiKetat`) pada `/auth` dan `POST/PATCH/DELETE` `/buku` dan `/anggota`.
- `express.json({ limit: "100kb" })` menolak payload berlebihan dengan `413`.
- Query `minStok` dan `judul` divalidasi oleh `validasiFilterBuku` sebelum controller/service.
- Seluruh operasi database memakai Prisma ORM terparameterisasi.
- Setiap request mendapat header `X-Request-Id` dan global error handler tidak mengirim stack trace ke client.

---

## 5. Hasil Pemeriksaan dan Pengujian Aktual

- `npx prisma migrate dev --name init`: **Berhasil** (`20261216125818_init`).
- `npx prisma generate`: **Berhasil** (Prisma Client 7.10.1).
- `npm run typecheck`: **Lulus (exit code 0)**.

```text
[HEALTH_HEADERS] GET /api/health -> 200 | {"success":true,"message":"API dan database terhubung"}
[HEADERS_ALLOWED_ORIGIN] {
  requestId: 'fe90e910-a44d-47a3-ba6c-bfff0a337560',
  nosniff: 'nosniff',
  frame: 'SAMEORIGIN',
  poweredBy: null,
  acao: 'http://localhost:5173'
}
[CORS_EVIL] GET /api/health -> 200 | {"success":true,"message":"API dan database terhubung"}
[HEADERS_EVIL_ORIGIN] { acao: null }
[BUKU_SHORT_JUDUL] POST /buku -> 400 | {"success":false,"message":"Data buku tidak valid","details":["Field 'judul' wajib berupa teks dengan panjang 3 sampai 100 karakter"]}
[BUKU_VALID] POST /buku -> 201 | {"success":true,"message":"Data buku berhasil ditambahkan","data":{"id":1,"judul":"Clean Code","penulis":"Robert Martin","tahun":2008,"stok":5}}
[BUKU_BAD_QUERY] GET /buku?minStok=abc -> 400 | {"success":false,"message":"Parameter query tidak valid","details":["Query 'minStok' harus berupa bilangan bulat non-negatif"]}
[BUKU_HUGE_QUERY] GET /buku?minStok=999999999999999999999999 -> 400 | {"success":false,"message":"Parameter query tidak valid","details":["Query 'minStok' harus berada antara 0 sampai 2147483647"]}
[BUKU_SQLI_QUERY] GET /buku?judul=%27%20OR%20%271%27%3D%271 -> 200 | {"success":true,"total":0,"data":[]}
[BUKU_VALID_FILTER] GET /buku?minStok=1&judul=Clean -> 200 | {"success":true,"total":1,"data":[{"id":1,"judul":"Clean Code","penulis":"Robert Martin","tahun":2008,"stok":5}]}
[BROKEN_JSON] POST /auth/login -> 400 | {"success":false,"message":"Format JSON tidak valid","requestId":"4ee576c7-3359-48d4-8b7d-e0816d410486"}
[TOO_LARGE_BODY] POST /auth/login -> 413 | {"success":false,"message":"Ukuran request body melebihi batas 100kb","requestId":"c2182792-6db4-450a-8158-6efc4d399226"}
[RATE_LIMIT_BURST_STATUSES] 401,401,401,401,401,401,401,401,401,401,401,401,401,401,401,401,429,429,429,429
```

---

## 6. Penggunaan AI sebagai Coding Assistant

AI membantu menyusun `security.middleware.ts`, `validation.middleware.ts`, dan skrip uji serangan/rate-limit. Semua klaim keamanan (`helmet`, CORS whitelist, validasi integer, proteksi SQLi Prisma, batas payload `100kb`, dan status `429`) telah dibuktikan langsung melalui eksekusi endpoint.
