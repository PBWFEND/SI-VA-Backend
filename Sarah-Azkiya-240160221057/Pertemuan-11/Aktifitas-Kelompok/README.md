# Aktivitas Kelompok — Security Checklist Sistem Informasi Perpustakaan (Pertemuan 11)

## Identitas Kelompok 6
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA)
- **Studi Kasus:** Sistem Informasi Perpustakaan
- **Anggota Kelompok:**
  1. Raihan Anugrah Pratama — 240160221036
  2. Yosep Adipura Herdi — 240160221048
  3. Sarah Azkiya — 240160221057

---

## 1. Identifikasi Risiko Keamanan API

| No. | Ancaman / Risiko | Dampak pada Sistem Perpustakaan | Strategi Mitigasi |
| :-: | :--- | :--- | :--- |
| 1 | **SQL Injection** (mis. `?judul=' OR '1'='1`) | Kebocoran seluruh katalog buku atau manipulasi query SQLite | Menggunakan query terparameterisasi melalui Prisma ORM (`prisma.buku.findMany({ where: ... })`) serta menolak `$queryRawUnsafe`. |
| 2 | **Invalid Input & Type Confusion** (query array/object, `minStok=abc`, overflow 32-bit integer) | `NaN` lolos ke query database, error runtime, atau crash server | Validasi ketat dengan pemeriksaan `typeof`, regex pola bilangan, `Number.isSafeInteger`, batas panjang string, dan rentang nilai di middleware/controller (`400 Bad Request`). |
| 3 | **Broken Access Control (Unauthorized Write)** | Siapa pun dapat menambah, mengubah, atau menghapus data buku | Memasang middleware `autentikasiWajib` (verifikasi JWT `401`) dan `periksaRole` (otorisasi role `staf`/`dosen` → `403`). |
| 4 | **Resource Exhaustion / DoS / Brute Force** | Client mengirim ribuan request berulang atau payload raksasa hingga memori/CPU habis | Memasang `express-rate-limit` (`429 Too Many Requests`) dengan batas lebih ketat pada endpoint `/api/auth`, serta batas ukuran JSON `100kb` (`413 Payload Too Large`). |
| 5 | **Browser-Side Attacks (MIME Sniffing, Clickjacking)** | Halaman respons dibungkus iframe berbahaya atau ditafsirkan salah oleh browser | Memasang `helmet()` di urutan middleware paling awal dan menonaktifkan header `X-Powered-By`. |
| 6 | **Cross-Origin Abuse** | Situs eksternal berbahaya membaca response API menggunakan sesi browser | Memasang `cors()` selektif menggunakan daftar whitelist `CORS_ORIGIN` dari environment variable (bukan `origin: true`). |
| 7 | **Error Disclosure & Secret Exposure** | Pesan error internal Prisma/SQLite atau `JWT_SECRET` bocor ke client maupun Git | Error handler terpusat mengembalikan pesan umum untuk `500`, membaca secret dari `.env`, serta mengabaikan `.env` dan `*.db` di `.gitignore`. |

---

## 2. Konfigurasi Keamanan Aktual

Implementasi berada pada `../Tugas-Keamanan-API/`:
- **Urutan Middleware (`app.ts`):** `beriRequestId` → `securityHeaders` (`helmet()`) → `corsTerbatas` (`CORS_ORIGIN`) → `pembatasiRequest` (`express-rate-limit`) → `express.json({ limit: "100kb" })` → Routes → `404 Handler` → `Error Handler`.
- **Variabel Lingkungan (`.env.example`):**
  - `PORT=3011`
  - `DATABASE_URL="file:./prisma/dev.db"`
  - `CORS_ORIGIN="http://localhost:5173,http://localhost:3000"`
  - `RATE_LIMIT_WINDOW_MS=15000`
  - `RATE_LIMIT_MAX=20`
  - `AUTH_RATE_LIMIT_MAX=10`
  - `JWT_SECRET` (wajib >= 32 karakter)

---

## 3. Security Checklist & Perintah Pembuktian (`curl`)

- [x] **Security Header (`helmet` terpasang paling awal & `X-Powered-By` nonaktif)**
  ```bash
  curl -i http://localhost:3011/health
  curl -i http://localhost:3011/endpoint-tidak-ada
  ```
  *Bukti penolakan / verifikasi:* Response `200` dan `404` tetap memuat `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `X-Request-Id`, dan tidak memuat `X-Powered-By`.

- [x] **CORS Whitelist (`CORS_ORIGIN` selektif)**
  ```bash
  curl -i -H "Origin: http://localhost:5173" http://localhost:3011/health
  curl -i -H "Origin: https://evil.test" http://localhost:3011/health
  ```
  *Bukti penolakan / verifikasi:* Origin `http://localhost:5173` menerima `Access-Control-Allow-Origin: http://localhost:5173`, sedangkan `https://evil.test` tidak menerima header tersebut.

- [x] **Validasi Query & Pencegahan SQL Injection**
  ```bash
  curl -i "http://localhost:3011/api/buku?minStok=abc"
  curl -i "http://localhost:3011/api/buku?minStok=999999999999999999999"
  curl -i "http://localhost:3011/api/buku?judul=%27%20OR%20%271%27%3D%271"
  ```
  *Bukti penolakan / verifikasi:* `minStok` invalid/overflow ditolak dengan `400 Bad Request`; payload SQLi diperlakukan sebagai string parameter literal (`200 OK`, `data: []`).

- [x] **Validasi Body, JSON Rusak, & Batas Ukuran Body (`100kb`)**
  ```bash
  curl -i -X POST http://localhost:3011/api/buku -H "Authorization: Bearer <TOKEN_STAF>" -H "Content-Type: application/json" -d "{broken"
  curl -i -X POST http://localhost:3011/api/buku -H "Authorization: Bearer <TOKEN_STAF>" -H "Content-Type: application/json" -d "{\"judul\":\"A\",\"penulis\":\"\",\"tahun\":900,\"stok\":-1}"
  ```
  *Bukti penolakan / verifikasi:* JSON rusak → `400`; input tidak valid → `400` dengan `details`; payload > 100 KB → `413 Payload Too Large`.

- [x] **Autentikasi & Otorisasi RBAC**
  ```bash
  curl -i -X POST http://localhost:3011/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert Martin\",\"tahun\":2008,\"stok\":5}"
  curl -i -X POST http://localhost:3011/api/buku -H "Authorization: Bearer <TOKEN_MAHASISWA>" -H "Content-Type: application/json" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert Martin\",\"tahun\":2008,\"stok\":5}"
  ```
  *Bukti penolakan / verifikasi:* Tanpa token → `401`; token `mahasiswa` → `403`.

- [x] **Rate Limiting (`429 Too Many Requests`)**
  ```bash
  for ($i=1; $i -le 25; $i++) { curl.exe -s -o NUL -w "%{http_code} " http://localhost:3011/health }
  ```
  *Bukti penolakan / verifikasi:* Request ke-21 dst. dalam jendela 15 detik ditolak dengan `429`.

---

## 4. Kesimpulan
Dengan mengombinasikan validasi input server-side, query terparameterisasi Prisma ORM, `helmet`, `cors` berbasis whitelist, `express-rate-limit`, batas ukuran body `100kb`, error handler terpusat, serta autentikasi JWT + RBAC, API Sistem Informasi Perpustakaan memiliki pertahanan berlapis terhadap risiko keamanan dasar pada Pertemuan 11.
