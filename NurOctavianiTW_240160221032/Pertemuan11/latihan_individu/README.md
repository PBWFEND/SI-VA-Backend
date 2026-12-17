# Latihan Individu — Pertemuan 11
## Rate Limit Ketat, Validasi `minLength`, Uji CORS Origin, dan Batasan Helmet

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Studi Kasus:** Sistem Informasi Perpustakaan

---

## 1. Penerapan Rate Limit Lebih Ketat pada Endpoint Tulis & Autentikasi

Selain pembatas umum (`pembatasiUmum`), middleware `pembatasiKetat` (`RATE_LIMIT_WRITE_MAX`) diterapkan pada route `/auth` (`POST /auth/register`, `POST /auth/login`) dan operasi tulis (`/buku` `POST/PATCH/DELETE`, `/anggota` `POST/PATCH/DELETE`) untuk menekan serangan *brute-force* password dan spam penulisan data. Saat batas terlampaui, server menolak dengan status `429 Too Many Requests` dan header `RateLimit` (`draft-7`).

---

## 2. Validasi Panjang Minimal (`minLength`) Judul Buku

Aturan `judul` diperketat menjadi panjang **3 sampai 100 karakter** setelah `trim()` pada operasi `POST /buku` dan `PATCH /buku/:id`. Masukan seperti `{"judul": "AB", ...}` ditolak dengan `400 Bad Request` sebelum menyentuh service maupun database.

---

## 3. Pengujian CORS `Origin` Terdaftar vs Tidak Terdaftar

- `Origin: http://localhost:5173` (terdaftar di `CORS_ORIGIN`): server mengembalikan header `Access-Control-Allow-Origin: http://localhost:5173`.
- `Origin: https://evil.test` (tidak terdaftar): server **tidak mengirim** header `Access-Control-Allow-Origin`, sehingga browser memblokir skrip dari domain tersebut membaca response.

---

## 4. Mengapa `helmet` Tidak Mencegah SQL Injection & Skenario di Luar Filter Input

1. **Mengapa `helmet` tidak mencegah SQL Injection:**
   `helmet` hanya menambahkan *HTTP response security headers* (seperti `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`) yang memberi instruksi keamanan kepada **browser** di sisi client. SQL Injection terjadi di **server** ketika input pengguna digabungkan ke dalam perintah SQL. Mitigasi yang tepat adalah query terparameterisasi melalui Prisma ORM (bukan `$queryRawUnsafe`) serta validasi tipe/rentang input.
2. **Satu skenario yang tidak dapat diselesaikan hanya dengan filter input:**
   *Brute-force password* atau *Broken Object-Level Authorization (BOLA)*. Misalnya, string password yang valid secara sintaks dapat dicoba ribuan kali per menit untuk menebak akun, atau pengguna `anggota` yang terautentikasi mengirim ID valid milik pengguna lain. Filter input tetap menganggap input tersebut valid secara format; mitigasinya memerlukan **rate limiting**, **authentication**, dan **authorization (RBAC / ownership check)** di server.

---

## 5. Ringkasan Hasil Pengujian Aktual (Port `3011`)

| Skenario | Status Aktual | Hasil Aktual |
| :--- | :---: | :--- |
| `GET /api/health` | `200` | Membawa `x-request-id`, `x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`, tanpa `x-powered-by` |
| `GET /api/health` dengan `Origin: http://localhost:5173` | `200` | Header `access-control-allow-origin: http://localhost:5173` ada |
| `GET /api/health` dengan `Origin: https://evil.test` | `200` | Header `access-control-allow-origin` **tidak dikirim** |
| `POST /buku` dengan `judul: "AB"` (< 3 karakter) | `400` | Ditolak validasi `minLength` (`3..100`) |
| `GET /buku?minStok=abc` | `400` | Ditolak middleware `validasiFilterBuku` |
| `GET /buku?judul=' OR '1'='1` | `200` | Aman oleh Prisma parameterized query (`total: 0`, tidak bocor semua buku) |
| `POST /auth/login` JSON rusak / > 100 KB | `400` / `413` | Dipetakan aman tanpa stack trace |
| Request berulang melewati `RATE_LIMIT_WRITE_MAX` | `429` | Mengembalikan JSON `429` dengan pesan `"Terlalu banyak permintaan, coba lagi nanti"` |
