# Tugas JWT dan Authorization — Pertemuan 10

**Mahasiswa:** Faishal Rizky Fadhilah (`240160221013`) — Kelas SI-VA

Implementasi **JWT HS256 Authentication** (via `node:crypto`, tanpa secret hardcoded) dan **Role-Based Access Control (RBAC)** dengan 3 role: `user`, `staf`, dan `admin`.

## Struktur File
- `src/service/token.service.ts` — pembuatan & verifikasi JWT HS256 (`timingSafeEqual`, cek `exp`).
- `src/service/auth.service.ts` — register & login dengan `scrypt` + salt acak.
- `src/middleware/auth.middleware.ts` — `requireAuth` (`401`) & `requireRole` (`403`).
- `app.ts` / `server.ts` — endpoint `/auth/register`, `/auth/login`, `/api/profile`, `/api/staf/dashboard`, `/api/admin/panel`.
- `tests/jwt-auth.test.ts` — automated test suite (`node:test`).
- `.env.example`, `.gitignore`, `tsconfig.json`, `package.json`.

## Menjalankan Test
```powershell
$env:NODE_PATH=(Resolve-Path "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules").Path
node --test --experimental-strip-types tests/jwt-auth.test.ts
```
