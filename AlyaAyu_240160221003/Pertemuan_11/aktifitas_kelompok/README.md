# Aktivitas Kelompok — Pertemuan 11
## Security Checklist API Sistem Informasi Perpustakaan

**Kelompok:** 2

### Anggota Kelompok

1. Muhammad Zaky
2. Alya Ayu Meysha
3. Sandika Yusuf Permana
4. Imam Abdillah Aulia

---

## Security Checklist Domain Sistem Informasi Perpustakaan

| No | Item Security Checklist | Risiko yang Dicegah | Konfigurasi / Implementasi | Perintah `curl` Pembuktian Penolakan |
|---|---|---|---|---|
| 1 | Validasi body pada seluruh endpoint tulis (`POST`/`PATCH`) | Data korup, integer overflow, tipe tidak valid, XSS/injection input mentah | Validasi tipe (`typeof`), rentang integer (`Number.isSafeInteger`), panjang string, dan tolak field tak dikenal (`400 Bad Request`) | `curl -i -X POST http://localhost:3011/buku -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN_STAF>" -d '{"judul":"","penulis":"X","tahun":999,"stok":-1}'` → `400` |
| 2 | Validasi query parameter sebelum operasi DB | Error runtime `NaN`, control character injection, integer overflow `minStok` | Middleware `validasiQueryBuku` (cek `typeof === "string"`, regex `/^\d+$/`, rentang 32-bit int `<= 2147483647`) | `curl -i "http://localhost:3011/buku?minStok=abc"` → `400`; `curl -i "http://localhost:3011/buku?minStok=9999999999999999"` → `400` |
| 3 | Query terparameterisasi melalui Prisma ORM | SQL Injection (mis. `?judul=' OR '1'='1`) | Menggunakan `prisma.buku.findMany({ where: { judul: { contains: ... } } })`, tanpa `$queryRawUnsafe` | `curl -i "http://localhost:3011/buku?judul='%20OR%20'1'='1"` → diperlakukan sebagai string literal, tidak membocorkan query SQL |
| 4 | Authentication & Role Authorization | Broken Access Control (akses tanpa login / eskalasi hak akses) | Middleware `autentikasiWajib` (`401`) dan `periksaRole("dosen", "staf")` (`403`) | Tanpa token: `curl -i -X POST http://localhost:3011/buku` → `401`; Role `mahasiswa`: `curl -i -H "Authorization: Bearer <TOKEN_MHS>" -X POST http://localhost:3011/buku` → `403` |
| 5 | Security Headers (`helmet`) & nonaktif `X-Powered-By` | MIME sniffing, clickjacking, information disclosure | `app.disable("x-powered-by")` dan `app.use(helmet())` sebelum seluruh route | `curl -i http://localhost:3011/health` → menampilkan `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, tanpa `X-Powered-By` |
| 6 | CORS Selektif berbasis Environment | Cross-origin abuse oleh situs tak dikenal | `cors({ origin: ... })` membaca whitelist dari `CORS_ORIGIN` (tidak memakai `origin: true`) | `curl -i -H "Origin: https://evil.test" http://localhost:3011/health` → tidak mengirim header `Access-Control-Allow-Origin` |
| 7 | Rate Limiting & Batas Ukuran Body | Brute-force login, DoS / resource exhaustion | `express-rate-limit` global + limiter lebih ketat pada `/auth/*` (`429`) dan `express.json({ limit: "100kb" })` (`413`) | `for i in $(seq 1 25); do curl -s -o /dev/null -w "%{http_code} " http://localhost:3011/health; done` → menghasilkan `429` |
| 8 | Error Handler Aman & `X-Request-Id` | Error disclosure (bocornya stack trace/detail DB ke client) | `beriRequestId` (`X-Request-Id`) + error handler terpusat mencatat detail di log server dan mengirim pesan umum `500` | `curl -i -X POST http://localhost:3011/auth/login -H "Content-Type: application/json" -d '{broken'` → `400` tanpa stack trace |
| 9 | Secret Management | Kredensial/secret bocor lewat source code atau Git | `JWT_SECRET`, `CORS_ORIGIN`, `DATABASE_URL` dibaca dari `process.env`; `.env`, `node_modules/`, `prisma/dev.db` di `.gitignore` | Pemeriksaan kode & `git status` memastikan tidak ada secret hard-coded atau `.env` ter-track |
