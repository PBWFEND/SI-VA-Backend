# Aktivitas Kelompok — Pertemuan 11: Security Checklist REST API Sistem Informasi Absensi

**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Domain Studi Kasus:** Sistem Informasi Absensi Organisasi/Mahasiswa  

## Anggota Kelompok 1

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Security Checklist Sistem Informasi Absensi

| No | Item Keamanan | Risiko yang Dicegah | Konfigurasi / Implementasi yang Dipakai | Perintah `curl` Pembuktian Aturan |
|:-:|:---|:---|:---|:---|
| 1 | **Input Validation (Body, Query, Param)** | Injection ringan, type confusion, integer overflow, payload terlalu panjang/pendek | `validasiQueryAbsensi` di `validation.middleware.ts`, validasi `typeof`, panjang `nim` (`8–15`), `nama` (`2–100`), `keterangan` (maks `255`), `password` (`8–128`), penolakan field tidak dikenal, & `validasiId` (`<= 2_147_483_647`) | `curl -i "http://localhost:3011/absensi?status=Bolos"` $\rightarrow$ `400`<br>`curl -i http://localhost:3011/absensi/999999999999` $\rightarrow$ `400` |
| 2 | **Query Terparameterisasi (Anti-SQLi)** | SQL Injection pada parameter pencarian `nim`, `status`, dan `tanggal` | Seluruh kueri menggunakan Prisma ORM (`findMany`, `findUnique`, `create`, `update`, `delete`) tanpa `$queryRawUnsafe` | `curl -i "http://localhost:3011/absensi?nim=' OR '1'='1" -H "Authorization: Bearer <TOKEN>"` $\rightarrow$ hanya mencari literal atau ditolak validasi, tidak mengeksekusi SQL |
| 3 | **Authentication & Authorization (JWT + RBAC)** | Broken Access Control (endpoint sensitif diakses anonim atau oleh role tidak berhak) | `autentikasiWajib` (`401`) dan `periksaRole(...)` (`403`) pada `/protected/*` dan `/absensi/*` | `curl -i http://localhost:3011/absensi` $\rightarrow$ `401`<br>`curl -i -X DELETE http://localhost:3011/absensi/1 -H "Authorization: Bearer <TOKEN_MAHASISWA>"` $\rightarrow$ `403` |
| 4 | **Security Header (`helmet`)** | Clickjacking (`X-Frame-Options`), MIME sniffing (`X-Content-Type-Options`), informasi stack server (`X-Powered-By`) | `app.disable("x-powered-by")` dan `app.use(securityHeaders)` (`helmet()`) dipasang di awal rantai middleware sebelum route dan 404/error handler | `curl -i http://localhost:3011/api/health` $\rightarrow$ respons memuat `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, dan tidak ada `X-Powered-By` |
| 5 | **CORS Selektif** | Pembacaan respons lintas situs (*cross-origin*) oleh origin tidak tepercaya di browser | `corsTerbatas` membaca whitelist `CORS_ORIGIN` dari `.env`; tidak memakai `origin: true` | `curl -i -H "Origin: https://evil.test" http://localhost:3011/api/health` $\rightarrow$ respons **tidak** mengirim `Access-Control-Allow-Origin` |
| 6 | **Rate Limiting (Global & Auth)** | Brute force login/register, DoS lapisan aplikasi (*resource exhaustion*) | `pembatasiRequest` global (`RATE_LIMIT_WINDOW_MS=15000`, `RATE_LIMIT_MAX=20`) & `pembatasiAuth` khusus `/auth` (`AUTH_RATE_LIMIT_WINDOW_MS=60000`, `AUTH_RATE_LIMIT_MAX=10`) dengan `standardHeaders: "draft-7"` | `for i in $(seq 1 25); do curl -s -o /dev/null -w "%{http_code} " http://localhost:3011/api/health; done` $\rightarrow$ muncul status `429` |
| 7 | **Batas Ukuran Request Body** | Memory exhaustion akibat payload JSON berukuran raksasa | `express.json({ limit: "100kb" })` dan penanganan `entity.too.large` $\rightarrow$ `413 Payload Too Large` | Kirim JSON $>100\text{ KB}$ ke `POST /auth/login` $\rightarrow$ respons `413` |
| 8 | **Error Handling tanpa Kebocoran + `X-Request-Id`** | Information / error disclosure (kebocoran nama kolom SQLite, path file, atau stack trace) | `beriRequestId` menempelkan UUID di `X-Request-Id`; error handler hanya mencetak `[requestId]` di log server dan mengirim pesan generik ke client | `curl -i -X POST http://localhost:3011/auth/login -H "Content-Type: application/json" -d '{broken'` $\rightarrow$ `400` dengan pesan JSON aman & header `X-Request-Id` |
| 9 | **Secret Management** | Kebocoran `JWT_SECRET` atau konfigurasi ke GitHub | `JWT_SECRET` wajib $\ge 32$ byte dari `.env`, `.env` diabaikan pada `.gitignore`, template aman di `.env.example` | `git status` memastikan `.env` & `prisma/dev.db` tidak terlacak Git |

---

## Ringkasan Evaluasi Silang & Batasan

1. **Mengapa `helmet` dan `cors` bukan pengganti validasi atau authorization:** `helmet` dan `cors` bekerja di level header HTTP/browser. Permintaan dari `curl` atau script otomatis tidak diblokir oleh `cors`, dan `helmet` tidak memeriksa payload SQL/bisnis. Karena itu validasi input, Prisma parameterized query, JWT, RBAC, dan rate limiting tetap wajib berjalan bersama.
2. **Penanganan Brute-Force di `/auth`:** Rate limiter yang lebih ketat dipasang khusus pada `/auth` karena endpoint login dan register menjadi target utama percobaan tebak password otomatis.

