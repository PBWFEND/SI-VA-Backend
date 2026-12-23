# Pertemuan 11 — Tugas Keamanan Backend dan API
## REST API Sistem Informasi Absensi Organisasi

**Nama:** Nadya Zahra Aulia  
**NIM:** 240160221030  
**Kelas:** SI-VA

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Lapisan Keamanan yang Diterapkan (Cakupan Pertemuan 11)

Melanjutkan Pertemuan 9–10 (**Authentication `scrypt`, JWT, dan RBAC**), modul ini menambahkan kontrol keamanan API tanpa mencampurkan materi pertemuan selanjutnya:

- **Input Validation (`src/validation/*.validation.ts`):** Pemeriksaan tipe `unknown`, allowlist field, panjang min/max, format ID (`/^[A-Za-z0-9_-]{3,30}$/`), tanggal kalender valid `YYYY-MM-DD`, NIM angka 8–20 digit, serta status allowlist (`Hadir`, `Izin`, `Sakit`).
- **Query Terparameterisasi (`src/service/*.service.ts`):** Seluruh query database memakai Prisma Client (`findMany`, `findUnique`, `create`, `update`, `delete`) tanpa penggabungan string SQL.
- **Security Headers (`helmet` di `src/middleware/security.middleware.ts`):** Dipasang paling awal sebelum route agar respons `404` & `500` tetap membawa `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, dan `X-Powered-By` dinonaktifkan.
- **Selective CORS:** Whitelist origin dari `CORS_ORIGIN` (menolak wildcard `*` atau `origin: true`); origin asing tidak mendapat header `Access-Control-Allow-Origin`.
- **Rate Limiting (`express-rate-limit`):** Global limiter (`RATE_LIMIT_MAX`) serta auth limiter lebih ketat (`AUTH_RATE_LIMIT_MAX`) pada `/auth/login` dan `/auth/register` mengembalikan `429 Too Many Requests`.
- **Batas Ukuran Body & Korelasi:** `express.json({ limit: "100kb" })` menolak payload > 100 KB dengan `413`; `X-Request-Id` UUID ditambahkan paling awal.
- **Secret Management:** `JWT_SECRET` dan `DATABASE_URL` hanya dibaca dari environment; `.env` diabaikan Git.

---

## Konfigurasi Environment (`.env.example`)

| Variabel | Default | Keterangan |
|:--|:--|:--|
| `NODE_ENV` | `development` | Mode lingkungan (`development`/`test`/`production`) |
| `PORT` | `3011` | Port HTTP server |
| `HOST` | `127.0.0.1` | Alamat bind server |
| `DATABASE_URL` | `file:./prisma/dev.db` | Lokasi database SQLite |
| `JWT_SECRET` | *(Wajib min 32 karakter)* | Secret penandatanganan JWT |
| `JWT_EXPIRES_IN` | `15m` | Masa berlaku access token |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Daftar origin diizinkan |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Jendela waktu global rate limit (ms) |
| `RATE_LIMIT_MAX` | `100` | Batas request global |
| `AUTH_RATE_LIMIT_WINDOW_MS` | `60000` | Jendela waktu auth rate limit (ms) |
| `AUTH_RATE_LIMIT_MAX` | `10` | Batas request `/auth/register` & `/auth/login` |
| `WRITE_RATE_LIMIT_WINDOW_MS` | `60000` | Jendela waktu business write rate limit (ms) |
| `WRITE_RATE_LIMIT_MAX` | `15` | Batas request penulisan `POST /absensi` |

---

## Cara Menjalankan & Menguji

```powershell
npm ci
Copy-Item .env.example .env
# Isi JWT_SECRET acak minimal 32 karakter di .env
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run typecheck
npm test
npm start
```

---

## Hasil Pengujian Aktual

Diverifikasi langsung pada direktori `Pertemuan-11/Tugas-Keamanan-Api/`:

```text
> pertemuan-11-keamanan-api-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-11-keamanan-api-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 11 - Security Headers, CORS Selektif, & X-Request-Id
  ✔ memasang security headers helmet, Permissions-Policy, X-Request-Id, dan mematikan X-Powered-By (417.7841ms)
  ✔ mengizinkan origin terdaftar pada CORS_ORIGIN dan menolak origin asing (37.1719ms)
✔ Pertemuan 11 - Security Headers, CORS Selektif, & X-Request-Id (472.7288ms)
▶ Pertemuan 11 - Input Validation, Body Limit (413), & Query Terparameterisasi
  ✔ menolak JSON rusak (400), payload > 100kb (413), dan input/query SQLi aman melalui Prisma ORM (574.1307ms)
✔ Pertemuan 11 - Input Validation, Body Limit (413), & Query Terparameterisasi (575.1181ms)
▶ Pertemuan 11 - Rate Limiting (429 Too Many Requests)
  ✔ mengembalikan HTTP 429 pada endpoint /auth/login ketika melampaui AUTH_RATE_LIMIT_MAX serta pada global limiter (93.1658ms)
  ✔ mengembalikan HTTP 429 pada POST /absensi ketika melampaui batas ketat WRITE_RATE_LIMIT_MAX tanpa mengganggu GET/global (334.1154ms)
✔ Pertemuan 11 - Rate Limiting (429 Too Many Requests) (427.9185ms)
ℹ tests 5
ℹ suites 3
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 4366.1789
```

- `npx prisma migrate deploy` (pada SQLite sementara): **PASS** (`20261220000000_init` applied).
- `npm run db:seed` (pada SQLite sementara): **PASS** (`Data awal berhasil disiapkan (idempotent)`).
