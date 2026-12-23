# Aktivitas Kelompok — Pertemuan 11
## Security Checklist — Sistem Informasi Absensi Organisasi

**Mata Kuliah:** Pemrograman Berbasis Web Framework Backend  
**Domain Sistem Informasi:** Sistem Informasi Absensi Organisasi

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Security Checklist & Bukti Verifikasi

| No. | Kontrol Keamanan | Risiko yang Dicegah | Konfigurasi / Implementasi | Verifikasi (`curl`) |
|:-:|:--|:--|:--|:--|
| 1 | Input Validation (body, query, params) | Injection, data korup, crash | Pemeriksaan tipe `unknown`, allowlist field, panjang min/max, regex `YYYY-MM-DD` & NIM, status allowlist | `POST /absensi` dengan tanggal `"99-99-2026"` → `400` |
| 2 | Query Terparameterisasi | SQL Injection | Seluruh operasi database via Prisma Client (`findMany`, `findUnique`, `create`, `update`, `delete`) | `GET /absensi?kegiatan=' OR '1'='1` → `200` (list kosong/normal, bukan dump) |
| 3 | Authentication & RBAC | Broken Access Control | Middleware `autentikasiWajib` & `periksaRole` dari Pertemuan 10 | `POST /anggota` tanpa token → `401`; role `anggota` → `403` |
| 4 | Security Headers (`helmet`) | Clickjacking, MIME sniffing, XSS browser | `app.use(helmet())` dipasang paling awal + `app.disable("x-powered-by")` | `curl -i /api/health` → ada `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `CSP` |
| 5 | Selective CORS | Cross-origin abuse di browser | Whitelist dari `CORS_ORIGIN` (tanpa `*` atau `origin: true`) | `Origin: https://evil.test` → tidak ada header `Access-Control-Allow-Origin` |
| 6 | Rate Limiting | Brute force & resource exhaustion | `express-rate-limit` global (`RATE_LIMIT_MAX`) + batas ketat untuk `/auth/*` (`AUTH_RATE_LIMIT_MAX`) | Request berulang melampaui batas → `429 Too Many Requests` |
| 7 | Pembatasan Ukuran Body | Memory exhaustion / DoS payload besar | `express.json({ limit: "100kb" })` | Payload > 100 KB → `413 Payload Too Large` |
| 8 | Error Handling Aman | Information disclosure | Pesan error internal/SQL hanya ditulis ke log server; client menerima pesan umum + `requestId` | Body JSON rusak `{broken` → `400` tanpa stack trace |
| 9 | Secret Management | Kebocoran kredensial | `JWT_SECRET` & `DATABASE_URL` dibaca dari `.env`; `.env` di-ignore Git; `.env.example` tanpa nilai rahasia | `git status` & `git log -- .env` bersih |
| 10 | Correlation ID | Sulit menelusuri insiden | Middleware `X-Request-Id` (UUID) di setiap respons | `curl -i /api/health` → header `X-Request-Id` |

## Catatan Penting Kelompok

- `helmet` hanya memberi instruksi keamanan pada browser; ia tidak mencegah SQL injection atau broken access control.
- `cors` hanya membatasi pembacaan respons di browser; request dari `curl`/Postman tetap mencapai server sehingga autentikasi dan rate limiting tetap wajib.
