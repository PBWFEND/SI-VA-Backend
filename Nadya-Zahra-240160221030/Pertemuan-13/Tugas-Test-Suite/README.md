# Pertemuan 13 — Tugas Test Suite Endpoint Utama
## Testing REST API Sistem Informasi Absensi Organisasi

**Nama:** Nadya Zahra Aulia  
**NIM:** 240160221030  
**Kelas:** SI-VA

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Ringkasan Test Suite (Cakupan Pertemuan 13)

Menggunakan test runner bawaan Node.js (`node:test` dan `node:assert/strict`) dengan **database SQLite sementara terisolasi** (`os.tmpdir()`) yang di-reset sebelum setiap test (`beforeEach`) agar deterministik dan dapat diulang berkali-kali dengan hasil identik:

- **Unit Tests:**
  - `tests/unit/validation.test.ts` — `validasiRegister`, `validasiLogin`, `validasiAnggota` (termasuk panjang >100 char), `validasiAbsensi` (termasuk >120 char, tanggal kalender tak valid `2026-02-30`, & filter allowlist).
  - `tests/unit/security.test.ts` — hashing `scrypt` + salt unik, validasi env fail-fast, penyamaran `DATABASE_URL`, JWT valid/tampered/expired/`alg: none`, dan redaksi kunci sensitif logger.
- **Integration Tests (`tests/integration/api.test.ts`):** server terikat ke `127.0.0.1` port `0` (`tests/helpers.ts`), menguji status HTTP, kontrak `code`, `details`, serta korelasi `X-Request-Id` == `requestId`:

| Endpoint | Kasus Positif | Kasus Negatif |
|:--|:--|:--|
| `POST /auth/register` | `201 Created` profil publik tanpa hash | `400 VALIDATION_ERROR` (kirim `role`), `409 CONFLICT` (duplikat email/NIM) |
| `POST /auth/login` | `200 OK` token JWT | `400 VALIDATION_ERROR` (JSON rusak / body kosong), `401 UNAUTHORIZED` identik (password salah / email tak terdaftar) |
| `GET /auth/me` & `PATCH /pengguna/:id/role` | `200 OK` profil / promosi role `admin` | `401 UNAUTHORIZED` (tanpa token / token rusak / expired HTTP), `403 FORBIDDEN` (non-admin) |
| `/anggota` (`GET`, `POST`, `PATCH`, `DELETE`) | `201`/`200`/`204` CRUD penuh | `400 VALIDATION_ERROR`, `403 FORBIDDEN` (anggota), `404 NOT_FOUND`, `409 CONFLICT` (duplikat / hapus berelasi) |
| `/absensi` & `/absensi/rekap` | `201`/`200`/`204` + hitung rekap | `400 VALIDATION_ERROR`, `404 NOT_FOUND` (`id_anggota` atau `id_absensi` tak ada), `429 TOO_MANY_REQUESTS` |

- **Koleksi Postman:** tersedia di `postman/absensi-organisasi-uas.postman_collection.json` dan `postman/absensi-organisasi-uas.postman_environment.json`.

---

## Cara Menjalankan Pengujian

```powershell
npm ci
npx prisma generate
npm run typecheck
npm test
```

Untuk verifikasi migrasi & seed terisolasi:

```powershell
npx prisma migrate deploy
npm run db:seed
```

---

## Hasil Pengujian Aktual (2x Eksekusi Beruntun — Deterministik)

Diverifikasi langsung pada direktori `Pertemuan-13/Tugas-Test-Suite/`:

```text
> pertemuan-13-test-suite-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-13-test-suite-absensi@1.0.0 test
> node --experimental-strip-types --test tests/unit/*.test.ts tests/integration/*.test.ts

▶ Pertemuan 13 - Test Suite Integrasi REST API
  ✔ GET /api/health mengembalikan 200, security headers, CORS selektif, dan X-Request-Id cocok (415.1403ms)
  ✔ POST /auth/register & /auth/login: positif (201/200) + negatif (400 role, 409 duplikat, 401 identik) (555.3728ms)
  ✔ Autentikasi & RBAC: menolak tanpa token (401), token rusak/expired HTTP (401), dan role tak berhak (403) (289.8128ms)
  ✔ CRUD Anggota, Absensi, Rekap, & Role Pengguna: kasus positif dan negatif lengkap (400/404/409) (1021.7698ms)
  ✔ menangani JSON rusak (400), body > 100kb (413), route asing (404), dan rate limiting (429) (81.1684ms)
✔ Pertemuan 13 - Test Suite Integrasi REST API (2486.7172ms)
▶ password hashing scrypt
  ✔ menghasilkan hash bersalt unik dan memverifikasi password benar/salah (487.1787ms)
✔ password hashing scrypt (489.5963ms)
▶ konfigurasi environment & penyamaran URL
  ✔ melaporkan seluruh masalah sekaligus pada konfigurasi tidak valid (1.7612ms)
  ✔ menyamarkan kredensial pada DATABASE_URL (1.5961ms)
✔ konfigurasi environment & penyamaran URL (3.8909ms)
▶ token JWT
  ✔ menerbitkan dan memverifikasi access token serta menolak token rusak/expired/alg none (11.1507ms)
✔ token JWT (11.5107ms)
▶ redaksi logger
  ✔ menyamarkan kunci sensitif secara rekursif (13.7116ms)
✔ redaksi logger (14.08ms)
▶ validasiRegister
  ✔ menerima data registrasi valid dan menormalisasi email lowercase (7.8829ms)
  ✔ menolak field role pada registrasi publik (1.6715ms)
  ✔ menolak password kurang dari 8 karakter dan NIM non-angka (1.5024ms)
✔ validasiRegister (14.6023ms)
▶ validasiLogin
  ✔ menerima email dan password valid (0.7416ms)
  ✔ menolak body bukan objek JSON (0.3918ms)
✔ validasiLogin (1.5714ms)
▶ validasiAnggota
  ✔ menerima pembuatan anggota valid (0.7171ms)
  ✔ menolak upaya mengubah id_anggota saat PATCH (0.5731ms)
  ✔ menolak nama anggota lebih dari batas maksimal 100 karakter (101 karakter) (0.4678ms)
✔ validasiAnggota (2.216ms)
▶ validasiAbsensi
  ✔ menerima tanggal kalender valid dan status allowlist (2.8955ms)
  ✔ menolak kegiatan lebih dari batas maksimal 120 karakter (121 karakter) (0.7163ms)
  ✔ menolak tanggal kalender tidak nyata seperti 2026-02-30 (0.3948ms)
  ✔ menolak filter status di luar allowlist dan PATCH kosong (0.9342ms)
✔ validasiAbsensi (5.3503ms)
ℹ tests 22
ℹ suites 9
ℹ pass 22
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 6291.3971
```

- **Run ke-2 `npm test`:** `22 tests, 9 suites, 22 pass, 0 fail` (`duration_ms 5493.2159`) — konsisten dan deterministik.
- `npx prisma migrate deploy` & `npm run db:seed`: **PASS**.
