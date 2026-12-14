# Tugas Keamanan API (Pertemuan 11) — REST API Sistem Informasi Absensi

Pengembangan akhir fase keamanan di atas fondasi Pertemuan 8, 9, dan 10 pada layanan **Sistem Informasi Absensi Organisasi/Mahasiswa** dengan penerapan **input validation ketat, query terparameterisasi (Prisma ORM), security headers (`helmet`), CORS selektif (`cors`), rate limiting (`express-rate-limit`), pembatasan ukuran body (`100kb`), `X-Request-Id`, dan error handler tanpa kebocoran informasi internal**.

---

## 1. Identitas Mahasiswa

* **Nama:** Nabilla Natasya Putri
* **NIM:** 240160221029
* **Program Studi:** Sistem Informasi
* **Kelas:** SI-VA
* **Mata Kuliah:** Pemrograman Berbasis Web Back End (Pertemuan 11)
* **Direktori Proyek:** `240160221029-NabillaNatasya/Pertemuan-11/tugas-keamanan/`

---

## 2. Teknologi dan Pustaka Keamanan

* **Runtime & Stack:** Node.js 22, TypeScript, Express.js 5, Prisma ORM 7, SQLite (`better-sqlite3`), `jsonwebtoken`.
* **Pustaka Keamanan Baru:**
  * `helmet` (`^8.1.0`) — memasang security headers HTTP (`X-Content-Type-Options`, `X-Frame-Options`, `CSP`, `Strict-Transport-Security`, `Referrer-Policy`).
  * `cors` (`^2.8.5`, `@types/cors`) — mengizinkan akses lintas-origin hanya dari whitelist `CORS_ORIGIN`.
  * `express-rate-limit` (`^8.2.1`) — membatasi permintaan global dan memberi batas lebih ketat pada `/auth`.

---

## 3. Konfigurasi Environment & Menjalankan Aplikasi

1. Masuk ke folder proyek:
   ```powershell
   cd D:\SI-VA-Backend\240160221029-NabillaNatasya\Pertemuan-11\tugas-keamanan
   ```
2. Install dependensi dan salin `.env`:
   ```powershell
   npm install
   Copy-Item .env.example .env
   ```
3. Isi `JWT_SECRET` di `.env` menggunakan string acak minimal 32 byte:
   ```bash
   node --input-type=module -e 'import { randomBytes } from "node:crypto"; console.log(randomBytes(32).toString("hex"));'
   ```
   Variabel pada `.env.example`:
   ```env
   DATABASE_URL="file:./prisma/dev.db"
   PORT=3011
   JWT_SECRET=""
   JWT_EXPIRES_IN="15m"
   CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
   RATE_LIMIT_WINDOW_MS=15000
   RATE_LIMIT_MAX=20
   AUTH_RATE_LIMIT_WINDOW_MS=60000
   AUTH_RATE_LIMIT_MAX=10
   ```
4. Terapkan migrasi dan generate Prisma Client:
   ```powershell
   npx prisma migrate deploy
   npx prisma generate
   ```
5. Jalankan server (`http://localhost:3011`):
   ```powershell
   npm start
   ```

---

## 4. Arsitektur Urutan Middleware Keamanan (`app.ts`)

1. `app.disable("x-powered-by")` — menyembunyikan identitas Express.
2. `beriRequestId` — menempelkan UUID ke `request.requestId` & header `X-Request-Id`.
3. `securityHeaders` (`helmet()`) — dipasang sebelum seluruh route agar error `404`/`500` juga membawa security headers.
4. `corsTerbatas` — memeriksa header `Origin` terhadap `CORS_ORIGIN`.
5. `pembatasiRequest` — rate limit global (`429` jika melebihi batas).
6. `express.json({ limit: "100kb" })` — mencegah payload JSON raksasa (`413`).
7. Routes: `/` & `/api/health` (publik), `/auth` (dilindungi `pembatasiAuth`), `/protected` (JWT + RBAC), `/absensi` (JWT + `validasiQueryAbsensi` + RBAC).
8. Handler `404` & Global Error Handler terpusat (tidak membocorkan detail SQL/stack trace ke client).

---

## 5. Security Checklist Proyek

- [x] Semua endpoint `POST` / `PATCH` / `PUT` memvalidasi tipe, format, panjang min/maks, serta menolak field asing (anti mass-assignment).
- [x] Query string (`GET /absensi`) dan parameter `:id` (`<= 2_147_483_647`) divalidasi sebelum masuk ke query Prisma.
- [x] Seluruh query database menggunakan API terparameterisasi Prisma ORM (tidak ada `$queryRawUnsafe`).
- [x] Endpoint sensitif dilindungi `autentikasiWajib` (`401`) dan `periksaRole` (`403`) dari Pertemuan 10.
- [x] `helmet` dan `X-Request-Id` dipasang paling awal sebelum route.
- [x] CORS memakai daftar origin whitelist dari `CORS_ORIGIN`, bukan `origin: true`.
- [x] Rate limiting aktif secara global dan lebih ketat pada `/auth`.
- [x] Ukuran body JSON dibatasi maksimal `100kb` (`413`).
- [x] Error handler mengirim pesan aman tanpa membocorkan informasi internal.
- [x] Secret (`JWT_SECRET`, `DATABASE_URL`) berada di `.env` dan diabaikan `.gitignore`.

---

## 6. Hasil Pengujian Keamanan Terintegrasi (`npx tsc --noEmit` & `npm test`)

* **TypeScript Type Check (`npx tsc --noEmit`):** **0 error** (Lulus).
* **Automated Test Suite (`npm test` / `test-security.ts`):** **15 / 15 skenario PASS**.

| No | Skenario Pengujian | Endpoint | Ekspektasi | Aktual | Hasil |
|:-:|:---|:---|---:|---:|:---:|
| 1 | Security headers Helmet & `X-Request-Id` aktif, tanpa `X-Powered-By` | `GET /api/health` | `200 + headers` | `200` | PASS |
| 2 | CORS origin terdaftar (`http://localhost:5173`) menerima ACAO | `GET /api/health` | `http://localhost:5173` | `http://localhost:5173` | PASS |
| 3 | CORS origin tidak terdaftar (`https://evil.test`) tidak menerima ACAO | `GET /api/health` | `none` | `none` | PASS |
| 4 | Field asing (mass assignment) ditolak | `POST /absensi` | `400` | `400` | PASS |
| 5 | Validasi panjang minimal nama (`< 2` karakter) ditolak | `POST /absensi` | `400` | `400` | PASS |
| 6 | Validasi query `status=Bolos` ditolak | `GET /absensi?status=Bolos` | `400` | `400` | PASS |
| 7 | Simulasi SQLi (`nim=' OR '1'='1`) aman via Prisma terparameterisasi | `GET /absensi?nim=...` | `200 (total=0)` | `200 (total=0)` | PASS |
| 8 | Parameter `:id` melebihi rentang integer 32-bit (`999999999999`) ditolak | `GET /absensi/999999999999` | `400` | `400` | PASS |
| 9 | Malformed JSON ditolak tanpa stack trace internal | `POST /auth/login` | `400` | `400` | PASS |
| 10 | Body melebihi `100kb` ditolak | `POST /auth/login` | `413` | `413` | PASS |
| 11–13 | Regresi CRUD Absensi & RBAC (`POST` 201, `DELETE` 403 mhs / 204 admin) | `/absensi` | `201/403/204` | `201/403/204` | PASS |
| 14 | Rate limiting ketat `/auth` menolak percobaan ke-4 | `POST /auth/login` (4x) | `[401,401,401,429]` | `[401,401,401,429]` | PASS |
| 15 | Rate limiting global menolak burst request berlebih | `GET /api/health` | Memuat `429` | `[200...,429,429]` | PASS |

---

## 7. Panduan Pengambilan Bukti Screenshot Manual

Jalankan `npm start`, lalu ambil tangkapan layar terminal untuk perintah `curl` berikut:
1. Header keamanan & `X-Request-Id`: `curl -i http://localhost:3011/api/health`
2. CORS origin terdaftar vs ditolak:
   ```bash
   curl -i -H "Origin: http://localhost:5173" http://localhost:3011/api/health
   curl -i -H "Origin: https://evil.test" http://localhost:3011/api/health
   ```
3. Rate limiting `429`:
   ```bash
   for i in $(seq 1 25); do curl -s -o /dev/null -w "%{http_code} " http://localhost:3011/api/health; done
   ```
4. Penolakan validasi input (`400`) & JSON rusak (`400`).

