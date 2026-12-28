# TUGAS PERTEMUAN 13 — TEST SUITE ENDPOINT UTAMA
## SISTEM INFORMASI AKADEMIK / MANAJEMEN DATA MAHASISWA

---

## 1. Identitas
- **Nama Mahasiswa:** Aldi Restu
- **Kelas:** SI-VA
- **Kelompok:** 7
- **Anggota Kelompok:**
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3. Khoirunnisa sholeha ( 240160221018 )
- **Studi Kasus:** Sistem Informasi Akademik / Manajemen Data Mahasiswa
- **Hubungan dengan P12:** Mengimpor langsung aplikasi (`app.ts`), `prisma` (`client.ts`), dan `AppError` dari `Pertemuan-12/Tugas-Ketahanan-Operasional/` **tanpa menduplikasi atau mengubah source code P12**.

---

## 2. Endpoint yang Diuji (5 Endpoint Utama + `/health`)

| Endpoint | Kasus Positif | Kasus Negatif |
|---|---|---|
| `GET /health` | `200` + header `X-Request-Id` UUID | - |
| `GET /api/mahasiswa` | `200` daftar kosong saat DB bersih | `401 UNAUTHORIZED` (tanpa token), `400 VALIDATION_ERROR` (`search > 100` karakter) |
| `POST /api/mahasiswa` | `201` buat mahasiswa (`ADMIN`) | `400 VALIDATION_ERROR` + `details`, `409 CONFLICT` (Prisma `P2002`), `403 FORBIDDEN` (`MAHASISWA`) |
| `GET /api/mahasiswa/:id` | `200` detail mahasiswa | `400 VALIDATION_ERROR` (`id="abc"` + `details`), `404 NOT_FOUND` (`id=999999`) |
| `PUT /api/mahasiswa/:id` | `200` update mahasiswa (`ADMIN`) | `404 NOT_FOUND` (Prisma `P2025`), `403 FORBIDDEN` (`MAHASISWA`) |
| `DELETE /api/mahasiswa/:id` | `200` hapus mahasiswa + verifikasi `GET` → `404` | `404 NOT_FOUND` (Prisma `P2025`), `403 FORBIDDEN` (`MAHASISWA`) |

Ditambah 2 unit test kontrak `AppError` (`tests/unit/error-contract.test.ts`).

---

## 3. Strategi Isolasi Database & Autentikasi

- **SQLite sementara:** `tests/helpers.ts` membuat folder & file SQLite sementara di `os.tmpdir()` (`siva-p13-test-*`), mengatur `DATABASE_URL` dan `NODE_ENV=test` **sebelum** melakukan dynamic `import()` ke `app.ts` dan `client.ts` P12, lalu menerapkan migration P12 dengan `npx prisma migrate deploy`.
- **Database dev P12 tetap utuh:** Terbukti dengan hash SHA-256 `Pertemuan-12/Tugas-Ketahanan-Operasional/prisma/dev.db` yang identik sebelum & sesudah pengujian (`05F0DA5C6C0F10DAC06683A5B158D95E9822871D38A59D9E7320E27BB0444A02`).
- **Auth & RBAC tanpa melemahkan middleware:** `daftarDanLogin` membuat fixture `ADMIN` dan `MAHASISWA` sekali di `before()` (4 request auth total, tetap di bawah batas `authLimiter` 10 request/15 menit), lalu `beforeEach()` membersihkan tabel `mahasiswa` agar setiap test terisolasi dan deterministik.
- **Port sementara:** `app.listen(0, "127.0.0.1")`, ditutup di `after()`, lalu file SQLite sementara dihapus.

---

## 4. Cara Menjalankan

```powershell
# Pastikan node_modules dan generated Prisma client sudah tersedia di P12
npm test
npm run typecheck
```

---

## 5. Hasil Pengujian Aktual & Determinisme

| Eksekusi | Tests | Suites | Pass | Fail | Duration | Exit Code |
|---|---:|---:|---:|---:|---:|---:|
| Run 1 | 19 | 7 | 19 | 0 | 3737.75 ms | `0` |
| Run 2 | 19 | 7 | 19 | 0 | 3770.03 ms | `0` |

`npm run typecheck`: **exit code `0` (0 error)**.

---

## 6. Keterbatasan & Penggunaan AI

- **Keterbatasan:** Skenario kegagalan DB `500` saat koneksi SQLite putus di tengah request tidak disimulasikan dengan mematikan DB; pengujian kegagalan `500 INTERNAL` sudah dicakup di `Pertemuan-12/Tugas-Ketahanan-Operasional/test.ts`.
- **Penggunaan AI:** AI digunakan sebagai *coding assistant* untuk merancang struktur test terisolasi, menyusun skenario positif/negatif sesuai kontrak P12, dan mendiagnosis isu `authLimiter` pada `beforeEach()` serta path import relatif. Seluruh hasil telah diverifikasi melalui eksekusi `npm test` (2x), `npm run typecheck`, dan perbandingan SHA-256 `dev.db`.
