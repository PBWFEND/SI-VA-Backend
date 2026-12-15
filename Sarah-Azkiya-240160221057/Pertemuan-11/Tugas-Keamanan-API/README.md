# Tugas Keamanan API — Sistem Informasi Perpustakaan (Pertemuan 11)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Kelas:** SI-VA
- **Kelompok:** 6 (Raihan Anugrah Pratama, Yosep Adipura Herdi, Sarah Azkiya)
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Lapisan Keamanan yang Diterapkan (§22)

1. **Security Header (`helmet`) & `X-Request-Id`:** Dipasang paling awal di [`app.ts`](./app.ts) sehingga response `200`, `404`, hingga `500` tetap membawa security headers dan menonaktifkan `X-Powered-By`.
2. **CORS Selektif:** Konfigurasi whitelist melalui `CORS_ORIGIN` di [`.env.example`](./.env.example). Request dari origin yang tidak terdaftar tidak diberi `Access-Control-Allow-Origin`.
3. **Rate Limiting (`express-rate-limit`):** Pembatas global (`RATE_LIMIT_MAX=20` per `15000ms`) dan pembatas lebih ketat pada `/api/auth` (`AUTH_RATE_LIMIT_MAX=10`), menghasilkan HTTP `429` dengan header `RateLimit` standar `draft-7`.
4. **Batas Ukuran Body:** `express.json({ limit: "100kb" })` menolak payload raksasa dengan HTTP `413`.
5. **Input Validation Ketat:** Validasi parameter (`id`), query (`penulis`, `judul`, `tahun`, `minStok` dengan pemeriksaan `typeof`, regex angka, `Number.isSafeInteger`, batas `2_147_483_647`), dan body (`judul` 2–100 karakter, `penulis` 1–80 karakter, `tahun` 1000–2100, `stok >= 0`).
6. **Query Terparameterisasi (Prisma ORM):** Seluruh query di [`src/service/buku.service.ts`](./src/service/buku.service.ts) dan [`src/service/auth.service.ts`](./src/service/auth.service.ts) memakai Prisma ORM tanpa `$queryRawUnsafe`.
7. **Autentikasi & Otorisasi + Secret Management:** JWT (`JWT_SECRET` minimal 32 karakter dari environment) serta password hashing `scrypt`; file `.env`, `node_modules/`, dan `prisma/dev.db` diabaikan Git.
8. **Error Handler Aman:** Tidak pernah mengirim stack trace atau pesan error internal database ke client.

---

## Cara Menjalankan & Pengujian

```powershell
Copy-Item .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm test
npm start
```

---

## Hasil Pengujian Aktual

- **`npm run typecheck` (`tsc --noEmit`):** Lulus (`0` error).
- **`npm test` (`node --experimental-strip-types --test tests/keamanan.test.ts`):** **8/8 test lulus (0 gagal)**:
  - Security headers (`nosniff`, `x-frame-options`, no `x-powered-by`, `x-request-id`) pada `/health` & `404`.
  - CORS whitelist mengizinkan `http://localhost:5173` dan menolak `https://evil.test`.
  - Query validation (`minStok=abc` & overflow integer → `400`).
  - Pencegahan SQL Injection (`?judul=' OR '1'='1` → `200`, `[]`).
  - Penolakan JSON rusak (`400`), payload > 100 KB (`413`), dan input buku invalid (`400`).
  - RBAC penulisan buku (tanpa token `401`, mahasiswa `403`, staf `201`).
  - Rate limit (`429 Too Many Requests`).
