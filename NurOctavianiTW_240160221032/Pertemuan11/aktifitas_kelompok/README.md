# Aktivitas Kelompok — Pertemuan 11
## Security Checklist REST API Sistem Informasi Perpustakaan

**Kelompok 3:**
1. Nur Octaviani
2. Muhammad Khotim
3. Winda

---

## 1. Tujuan

Menyusun *Security Checklist* untuk **Sistem Informasi Perpustakaan** lengkap dengan risiko yang dicegah, konfigurasi yang diterapkan pada kode, serta perintah `curl` untuk membuktikan penolakan terhadap pelanggaran aturan.

---

## 2. Security Checklist Sistem Informasi Perpustakaan

| No | Item Keamanan | Risiko yang Dicegah | Konfigurasi yang Dipakai | Perintah `curl` Pembuktian |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Validasi Input Body & Query** | Input di luar tipe/rentang, `NaN` lolos ke service, crash query integer | `validasiFilterBuku` (`/^\d+$/`, maks `2147483647`), `judul` 3–100 karakter, `stok` `0..2147483647` | `curl -i "http://localhost:3011/buku?minStok=abc" -H "Authorization: Bearer $TOKEN"` -> `400` |
| 2 | **Query Terparameterisasi (Prisma ORM)** | SQL Injection pada pencarian `judul` atau parameter ID | `prisma.buku.findMany({ where: { judul: { contains: judul } } })` tanpa `$queryRawUnsafe` | `curl -i "http://localhost:3011/buku?judul=' OR '1'='1" -H "Authorization: Bearer $TOKEN"` -> `200` (data kosong / tidak bocor seluruh tabel) |
| 3 | **Authentication & Authorization** | Broken Access Control (endpoint sensitif terbuka bagi publik/role rendah) | `autentikasiWajib` (`401`) + `periksaRole` (`403`) pada `/buku`, `/anggota`, `/protected/*` | `curl -i -X POST http://localhost:3011/buku -H "Authorization: Bearer $TOKEN_ANGGOTA" ...` -> `403` |
| 4 | **Security Headers (`helmet`)** | Clickjacking, MIME-sniffing, kebocoran header `X-Powered-By` | `app.disable("x-powered-by")` dan `app.use(helmet())` sebelum route | `curl -i http://localhost:3011/api/health` -> membawa `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, tanpa `X-Powered-By` |
| 5 | **CORS Whitelist** | Penyalahgunaan pembacaan response dari origin web tidak tepercaya | `cors({ origin: ... })` membaca whitelist `CORS_ORIGIN` dari `.env` (tanpa `origin: true` / `*`) | `curl -i -H "Origin: https://evil.test" http://localhost:3011/api/health` -> tidak mengembalikan header `Access-Control-Allow-Origin` |
| 6 | **Rate Limiting** | Brute-force login & resource exhaustion (DoS request berulang) | `express-rate-limit` umum (`RATE_LIMIT_MAX`) dan ketat (`RATE_LIMIT_WRITE_MAX`) pada `/auth` & endpoint tulis | `for i in $(seq 1 25); do curl -s -o /dev/null -w "%{http_code} " http://localhost:3011/api/health; done` -> `429` setelah batas terlampaui |
| 7 | **Batas Ukuran Body (`100kb`)** | Memori habis akibat payload JSON raksasa | `express.json({ limit: "100kb" })` | Kirim JSON > 100 KB ke `POST /auth/login` -> `413 Payload Too Large` |
| 8 | **Error Handler Aman & `X-Request-Id`** | Error disclosure (stack trace / skema DB bocor ke client) | `beriRequestId` di awal & global error handler mengirim pesan umum dengan `requestId` | `curl -i -X POST http://localhost:3011/auth/login -H "Content-Type: application/json" -d '{broken'` -> `400` dengan `X-Request-Id` |
| 9 | **Secret Management** | Kredensial `JWT_SECRET` dan `.env` bocor ke repository Git | `.env` diabaikan `.gitignore`, `.env.example` bebas nilai rahasia, `JWT_SECRET` wajib min. 32 byte | `git log --oneline -- .env` (kosong) dan startup ditolak bila `JWT_SECRET` kosong |
