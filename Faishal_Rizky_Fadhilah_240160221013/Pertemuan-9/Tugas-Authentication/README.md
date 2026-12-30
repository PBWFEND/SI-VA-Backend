# Tugas Authentication — Pertemuan 9

Ringkasan dokumentasi **Tugas Authentication (Pertemuan 9)** yang diintegrasikan langsung pada mini project UTS Pertemuan 8 (tidak membuat project Express baru dan tidak menyalin source code).

---

## 1. Identitas Mahasiswa
- **Nama:** Faishal Rizky Fadhilah
- **NIM:** `240160221013`
- **Kelas:** SI-VA
- **Branch:** `240160221013`

## 2. Tujuan Tugas
Menambahkan fitur **authentication** (`POST /auth/register` dan `POST /auth/login`) dengan *password hashing* aman, *unique constraint* pada `email` dan `nim`, validasi input ketat, serta response tanpa field sensitif pada mini project REST API Mahasiswa.

## 3. Ringkasan Pengembangan P8 Menjadi P9
- Fondasi mini project UTS Pertemuan 8 (Express 5, TypeScript native, Prisma v7, SQLite, arsitektur berlapis) tetap dipertahankan.
- Seluruh endpoint CRUD `/mahasiswa` dan `/api/health` dari P8 tetap berfungsi tanpa perubahan perilaku.
- Fitur P9 ditambahkan dalam lapisan baru `auth.service.ts`, `auth.controller.ts`, dan `auth.routes.ts` serta model Prisma `Pengguna`.
- Tidak menambahkan JWT, *refresh token*, *role*, atau *authorization middleware* (cakupan Pertemuan 10).

## 4. Struktur Implementasi
Folder `Pertemuan-9/Tugas-Authentication/` kini memuat **salinan identik (terverifikasi SHA-256)** file implementasi Authentication dari mini project UTS P8 serta test suite yang dapat dijalankan langsung, tanpa menduplikasi `node_modules/`, `generated/`, `.env`, maupun `prisma/dev.db`:

```text
Pertemuan-9/Tugas-Authentication/
├── README.md
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│       └── 20261230053936_add_pengguna/
│           └── migration.sql
├── src/
│   ├── controller/auth.controller.ts
│   ├── routes/auth.routes.ts
│   └── service/auth.service.ts
└── tests/
    └── auth.test.ts
```

Lokasi project terintegrasi (runtime Express, `node_modules`, SQLite `dev.db`, dan CRUD Mahasiswa P8): [`../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/README.md)

| File | Peran P9 | Status vs Mini Project P8 |
| :--- | :--- | :---: |
| `prisma/schema.prisma` | Menambahkan model `Pengguna` (model `Mahasiswa` utuh). | Identik (SHA-256) |
| `prisma/migrations/20261230053936_add_pengguna/migration.sql` | Migration SQL tabel `pengguna` + unique index `email` dan `nim`. | Identik (SHA-256) |
| `src/service/auth.service.ts` | Hashing `scrypt` + salt, verifikasi `timingSafeEqual`, `buatAkun`, `autentikasi`. | Identik (SHA-256) |
| `src/controller/auth.controller.ts` | Validasi request body register/login dan penyusunan response aman. | Identik (SHA-256) |
| `src/routes/auth.routes.ts` | Pendaftaran `POST /register` dan `POST /login`. | Identik (SHA-256) |
| `tests/auth.test.ts` | Test suite otomatis permanen berbasis `node:test` + `node:assert/strict` (mengimpor langsung project UTS P8). | Dapat dijalankan langsung dari folder ini |

## 5. Model `Pengguna`
- `id`: `Int @id @default(autoincrement())`
- `nama`: `String`
- `email`: `String @unique`
- `nim`: `String @unique`
- `passwordHash`: `String`
- `createdAt`: `DateTime @default(now())`
- Dipetakan ke tabel `pengguna` (`@@map("pengguna")`).

## 6. Migration
- Migration P8 (`20261031090506_init_mahasiswa`) dipertahankan utuh.
- Migration P9 baru: `20261230053936_add_pengguna` (membuat tabel `pengguna`, `pengguna_email_key`, dan `pengguna_nim_key`).

## 7. Proses Register (`POST /auth/register`)
1. Validasi body JSON, `nama`, `email`, `nim` (tepat 12 digit angka), dan `password` (≥ 8 karakter).
2. Normalisasi `nama.trim()`, `email.trim().toLowerCase()`, dan `nim.trim()`.
3. Hashing password dengan `randomBytes(16)` + `scrypt` (64 byte).
4. Simpan melalui Prisma dan kembalikan profil publik (`201 Created`) tanpa `password`/`passwordHash`.
5. Duplikasi `email` atau `nim` (`P2002`) ditangani sebagai `ConflictError` → `409 Conflict`.

## 8. Proses Login (`POST /auth/login`)
1. Validasi body JSON, format `email`, dan `password` non-kosong (tanpa aturan minimal 8 karakter).
2. Cari pengguna berdasarkan `email` yang sudah dinormalisasi.
3. Verifikasi `password` terhadap `passwordHash` memakai `scrypt` + `timingSafeEqual`.
4. Gagal → `401 Unauthorized` dengan pesan identik `"Email atau password tidak sesuai"`.
5. Berhasil → `200 OK` dengan profil publik tanpa `password`, `passwordHash`, atau token JWT.

## 9. Password Hashing (`node:crypto`)
- Salt acak 16 byte dibuat per akun (`randomBytes(16)`).
- Derived key 64 byte diturunkan secara asynchronous (`scrypt`).
- Format tersimpan di database: `scrypt$<salt-hex>$<derived-key-hex>`.
- Perbandingan menggunakan `timingSafeEqual` setelah pengecekan format dan panjang buffer.

## 10. Daftar Endpoint dan Method
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Registrasi akun pengguna baru |
| `POST` | `/auth/login` | Verifikasi kredensial pengguna |

*(Endpoint P8 `/`, `/api/health`, dan `/mahasiswa` tetap tersedia — lihat README project UTS).*

## 11. Validasi Input
- Body wajib berupa objek JSON (bukan `null`/array).
- `nama`: string non-kosong (register).
- `email`: string berformat email valid (register & login).
- `nim`: string tepat 12 digit angka `/^\d{12}$/` (register).
- `password`: string minimal 8 karakter (register), string non-kosong (login).

## 12. HTTP Status yang Digunakan
| Status | Kondisi |
| :---: | :--- |
| `200` | Login berhasil |
| `201` | Akun baru berhasil dibuat |
| `400` | Input tidak valid atau JSON malformed |
| `401` | Email tidak ditemukan atau password salah (pesan generik) |
| `409` | Email atau NIM sudah terdaftar (`P2002`) |
| `500` | Kesalahan server tak terduga (tanpa kebocoran detail internal) |

## 13. Contoh Request dan Response Aman

### Register (`POST /auth/register`)
```json
{
  "nama": "Faishal Rizky Fadhilah",
  "email": "faishal@example.com",
  "nim": "240160221013",
  "password": "ContohPassword123"
}
```
*Response `201 Created`:*
```json
{
  "success": true,
  "message": "Akun berhasil dibuat",
  "data": {
    "id": 1,
    "nama": "Faishal Rizky Fadhilah",
    "email": "faishal@example.com",
    "nim": "240160221013",
    "createdAt": "2026-12-30T06:52:47.000Z"
  }
}
```

### Login (`POST /auth/login`)
```json
{
  "email": "faishal@example.com",
  "password": "ContohPassword123"
}
```
*Response `200 OK`:*
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Faishal Rizky Fadhilah",
    "email": "faishal@example.com",
    "nim": "240160221013",
    "createdAt": "2026-12-30T06:52:47.000Z"
  }
}
```

## 14. Bukti Hasil Pengujian
Dijalankan dengan `node --test --experimental-strip-types tests/auth.test.ts`:
- **Hasil:** `tests 14 | suites 4 | pass 14 | fail 0`.
- **Cakupan:** hashing `scrypt` & salt acak, verifikasi benar/salah/rusak, register valid (`201`), email duplikat (`409`), NIM duplikat (`409`), NIM tidak valid (`400`), input/tipe salah (`400`), login valid (`200`), password salah termasuk < 8 karakter (`401`), email tidak terdaftar (`401` identik), response bebas `password`/`passwordHash`/`token`, serta regresi `GET /api/health` dan CRUD `/mahasiswa`.

## 15. Cara Menjalankan Project
```bash
cd Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah
npm install
npm start
```

## 16. Cara Menjalankan Migration
```bash
npx prisma migrate dev
npx prisma generate
```

## 17. Cara Menjalankan Pengujian
Langsung dari folder `Pertemuan-9/Tugas-Authentication/`:
```bash
cd Pertemuan-9/Tugas-Authentication
node --test --experimental-strip-types tests/auth.test.ts
```

Atau dari folder mini project UTS P8 (termasuk TypeScript check):
```bash
cd Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah
npx tsc --noEmit
node --test --experimental-strip-types tests/auth.test.ts
```

## 18. Tautan ke Mini Project UTS P8
Dokumentasi lengkap project utama (termasuk CRUD Mahasiswa P8 dan Authentication P9):  
[`../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/README.md`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/README.md)

## 19. Kesimpulan
Fitur Authentication Pertemuan 9 berhasil diintegrasikan pada mini project UTS Pertemuan 8 dengan arsitektur berlapis yang konsisten, hashing password aman (`randomBytes`, `scrypt`, `timingSafeEqual`), unique constraint pada `email` dan `nim`, response aman tanpa field sensitif, serta pengujian otomatis `14/14 PASS`.
