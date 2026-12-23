# Pertemuan 10 — Tugas JWT dan Authorization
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

## Ringkasan Implementasi

Melanjutkan Pertemuan 9 (**Authentication & CRUD Sistem Informasi Absensi Organisasi**), modul ini berfokus secara khusus pada materi **Pertemuan 10 (JWT & Authorization / RBAC)** tanpa mencampurkan materi pertemuan selanjutnya:

- **JWT Access Token (`src/service/token.service.ts`):**
  - Menerbitkan token dengan algoritma `HS256` yang dikunci pada saat verifikasi (`algorithms: ["HS256"]`), sehingga token dengan `alg: none` selalu ditolak.
  - Klaim payload hanya berisi `sub` (ID pengguna), `role`, `iat`, dan `exp` (tanpa password atau data sensitif).
  - Masa berlaku diatur singkat (`JWT_EXPIRES_IN=15m`), dengan `JWT_SECRET` minimal 32 karakter dari environment (fail-closed saat startup jika kosong/lemah/placeholder).
- **Middleware Authentication & RBAC (`src/middleware/auth.middleware.ts`):**
  - `autentikasiWajib`: menolak request tanpa `Authorization: Bearer <token>`, skema selain `Bearer`, token rusak, maupun token kedaluwarsa dengan HTTP `401 Unauthorized`.
  - `periksaRole(...roles)`: menolak pengguna terautentikasi yang rolenya tidak berizin dengan HTTP `403 Forbidden`.
- **Anti Privilege Escalation:** `POST /auth/register` menolak pengiriman field `role` dengan `400 Bad Request` dan selalu menetapkan role bawaan `"anggota"`.
- **Role Sistem:** `admin`, `pengurus`, `staf`, dan `anggota`.

---

## Matriks Hak Akses Endpoint

| Method | Path | Akses | `401` / `403` |
|:--|:--|:--|:--|
| `GET` | `/`, `/api/health` | Publik | - |
| `POST` | `/auth/register` | Publik (role dipaksa `anggota`) | `400` jika kirim `role`, `409` duplikat |
| `POST` | `/auth/login` | Publik (mengembalikan JWT + profil publik) | `401` jika email/password salah |
| `GET` | `/auth/me` | Semua role login (`admin`, `pengurus`, `staf`, `anggota`) | `401` |
| `GET` | `/auth/pengurus` | Khusus `pengurus` | `401` / `403` |
| `GET` | `/auth/staf` | Khusus `staf` (Latihan Individu P10) | `401` / `403` |
| `GET` | `/pengguna` | `admin` | `401` / `403` |
| `PATCH` | `/pengguna/:id/role` | `admin` | `400` / `401` / `403` / `404` |
| `GET` | `/anggota`, `/anggota/:id` | Semua role login | `401` / `404` |
| `POST`, `PATCH` | `/anggota`, `/anggota/:id` | `admin`, `pengurus` | `400` / `401` / `403` / `404` / `409` |
| `DELETE` | `/anggota/:id` | `admin` | `401` / `403` / `404` / `409` |
| `GET` | `/absensi`, `/absensi/rekap`, `/absensi/:id` | Semua role login | `400` / `401` / `404` |
| `POST`, `PATCH` | `/absensi`, `/absensi/:id` | `admin`, `pengurus` | `400` / `401` / `403` / `404` / `409` |
| `DELETE` | `/absensi/:id` | `admin` | `401` / `403` / `404` |

---

## Konfigurasi Environment (`.env.example`)

| Variabel | Keterangan | Wajib |
|:--|:--|:-:|
| `DATABASE_URL` | Lokasi SQLite lokal (`file:./prisma/dev.db`) | Tidak (default `file:./prisma/dev.db`) |
| `PORT` | Port HTTP server (`3010`) | Tidak (default `3010`) |
| `HOST` | Host bind (`127.0.0.1`) | Tidak (default `127.0.0.1`) |
| `JWT_SECRET` | Secret HS256 acak minimal 32 karakter (bukan placeholder) | **Ya** |
| `JWT_EXPIRES_IN` | Durasi token (`15m`, `1h`, dll.) | Tidak (default `15m`) |

---

## Cara Menjalankan & Menguji

```powershell
npm install
Copy-Item .env.example .env
# Setel JWT_SECRET acak minimal 32 karakter di .env
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run typecheck
npm test
npm start
```

---

## Hasil Pengujian Aktual

Diverifikasi langsung pada direktori `Pertemuan-10/Tugas-jwt/`:

```text
> pertemuan-10-jwt-authorization-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-10-jwt-authorization-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 10 - Secret & Konfigurasi JWT
  ✔ menolak startup apabila JWT_SECRET kosong, < 32 karakter, atau masih placeholder (221.0547ms)
✔ Pertemuan 10 - Secret & Konfigurasi JWT (236.0478ms)
▶ Pertemuan 10 - Register, Login, dan Penerbitan JWT
  ✔ POST /auth/register selalu menetapkan role 'anggota' dan menolak field 'role' (400) (472.9078ms)
  ✔ POST /auth/login menerbitkan JWT HS256 dengan klaim sub, role, iat, exp tanpa passwordHash (434.9019ms)
✔ Pertemuan 10 - Register, Login, dan Penerbitan JWT (908.488ms)
▶ Pertemuan 10 - Middleware Authentication (401)
  ✔ menolak request tanpa token, skema bukan Bearer, token rusak, alg: none, dan token expired dengan 401 (425.1281ms)
✔ Pertemuan 10 - Middleware Authentication (401) (425.7639ms)
▶ Pertemuan 10 - Role-Based Access Control (403) & CRUD Terlindungi
  ✔ menerapkan RBAC untuk admin, pengurus, dan anggota pada /pengguna, /anggota, dan /absensi (955.7663ms)
  ✔ GET /auth/pengurus hanya mengizinkan role 'pengurus' (admin, staf, anggota ditolak 403; tanpa token 401) (2201.3594ms)
  ✔ GET /auth/staf hanya mengizinkan role 'staf' (401 tanpa/token rusak, 403 admin/pengurus/anggota, 200 staf + promosi tepercaya) (1052.9085ms)
✔ Pertemuan 10 - Role-Based Access Control (403) & CRUD Terlindungi (4210.9314ms)
ℹ tests 7
ℹ suites 4
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 12369.6471
```

- `npx prisma migrate deploy` (pada SQLite sementara): **PASS** (`20261220000000_init` applied).
- `npm run db:seed` (pada SQLite sementara): **PASS** (`Data awal berhasil disiapkan (idempotent)`).
