# Tugas Keamanan API — Sistem Informasi Perpustakaan (Pertemuan 11)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)
- **Port Default:** `3011`

---

## 1. Lapisan Keamanan yang Diterapkan

Project ini melanjutkan project Pertemuan 10 (`tugas_jwt`) dengan menambahkan lapisan keamanan Pertemuan 11:

1. **Security Headers (`helmet`) & `X-Request-Id`:** dipasang paling awal di `app.ts` agar seluruh respons (termasuk `404` dan `500`) membawa header keamanan (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, dll.) serta `X-Request-Id` untuk pelacakan log tanpa membocorkan detail internal.
2. **CORS Selektif (`cors`):** hanya mengizinkan origin dari environment `CORS_ORIGIN` (tidak memakai `origin: true`).
3. **Rate Limiting (`express-rate-limit`):** `pembatasiRequest` untuk semua route (default `20` req / `15s` → `429`) dan `pembatasiAuth` lebih ketat khusus `/auth/*` (`10` req / `15s` → `429`).
4. **Input Validation & Batas Payload:**
   - `express.json({ limit: "100kb" })` menolak payload > 100 KB (`413`).
   - Middleware `validasiQueryBuku` memvalidasi `?judul` dan `?minStok` (`400` jika mengandung karakter kontrol, panjang > 100, non-angka, atau di luar rentang integer 32-bit).
   - Validasi body pada controller `buku`, `anggota`, dan `auth`.
5. **Pencegahan SQL Injection:** seluruh query database menggunakan API terparameterisasi Prisma ORM.
6. **Secret Management:** `JWT_SECRET`, `CORS_ORIGIN`, `RATE_LIMIT_*`, dan `DATABASE_URL` dibaca dari environment; `.env` dikecualikan lewat `.gitignore`.

---

## 2. Cara Menjalankan

```bash
npm install
cp .env.example .env
# Isi JWT_SECRET (minimal 32 byte acak) pada .env
npx prisma migrate dev --name init
npx prisma generate
npm start
```

---

## 3. Contoh Pengujian Keamanan

```bash
# Cek security headers & X-Request-Id
curl -i http://localhost:3011/health

# Cek validasi query gagal (400)
curl -i "http://localhost:3011/buku?minStok=abc"

# Cek CORS terdaftar vs tidak terdaftar
curl -i -H "Origin: http://localhost:5173" http://localhost:3011/health
curl -i -H "Origin: https://evil.test" http://localhost:3011/health

# Cek rate limiting (request berlebih menghasilkan 429)
for i in $(seq 1 25); do curl -s -o /dev/null -w "%{http_code} " http://localhost:3011/health; done
```
