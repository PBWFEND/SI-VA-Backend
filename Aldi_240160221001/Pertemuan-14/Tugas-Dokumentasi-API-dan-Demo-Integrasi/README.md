# TUGAS PERTEMUAN 14 — DOKUMENTASI API OPENAPI 3.1 & DEMO INTEGRASI CLIENT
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

---

## 2. Arsitektur Integrasi (Single Source of Truth)
- Dokumen **OpenAPI 3.1.0** disimpan satu kali di [`../Aktifitas-Kelompok/dokumentasi/openapi.mahasiswa.json`](../Aktifitas-Kelompok/dokumentasi/openapi.mahasiswa.json) dan dibaca oleh `src/docs/openapi.ts`.
- `docs-app.ts` membungkus aplikasi Express P12 (`Pertemuan-12/Tugas-Ketahanan-Operasional/app.ts`) **tanpa mengubah atau menduplikasi source code P12**, lalu memasang:
  - `GET /openapi.json` (`Cache-Control: no-store`)
  - `GET /docs` (`Cache-Control: no-store`, penampil HTML sederhana dengan HTML escaping — **bukan Swagger UI resmi**).
- `client.ts` membaca `/openapi.json` langsung dari server, memetakan URL konkret ke template path OpenAPI (`{id}`), memeriksa HTTP status terhadap kontrak, dan memeriksa body JSON terhadap schema (`$ref`) sebelum menggunakan data.

## 3. Cara Menjalankan

```powershell
# 1. Jalankan test unit & integrasi (memakai SQLite sementara otomatis)
npm test

# 2. Jalankan typecheck TypeScript
npm run typecheck

# 3. Jalankan server demo (disarankan arahkan DATABASE_URL ke SQLite sementara)
$env:PORT = "3014"
npm start
# OpenAPI JSON : http://localhost:3014/openapi.json
# Docs HTML    : http://localhost:3014/docs

# 4. Pada terminal lain, jalankan client berbasis kontrak
npm run client
```

## 4. Hasil Pengujian Aktual
- `npm test`: **`8 tests, 2 suites, 8 pass, 0 fail`** (exit code `0`).
- `npm run typecheck`: **0 error** (exit code `0`).
- `npm run client` terhadap server P14 dengan SQLite sementara: **exit code `0`**, seluruh **8 langkah** lulus:
  ```text
  1. Kontrak: OpenAPI 3.1.0, 7 path
  2. Kesehatan (/health): status 200
  3. Login JWT (/auth/login): status 200, skema ResponsLogin valid
  4. Tambah mahasiswa (POST /api/mahasiswa): status 201
  5. Daftar mahasiswa (GET /api/mahasiswa): status 200, skema valid
  6. Detail mahasiswa (GET /api/mahasiswa/1): status 200, skema valid
  7. Data tidak ada (GET /api/mahasiswa/999999): status 404, skema error valid
  8. Cleanup hapus (DELETE /api/mahasiswa/1): status 200
  ```
- **Isolasi DB:** hash SHA-256 `Pertemuan-12/Tugas-Ketahanan-Operasional/prisma/dev.db` tidak berubah (`05F0DA5C6C0F10DAC06683A5B158D95E9822871D38A59D9E7320E27BB0444A02`).

## 5. Keterbatasan Pemeriksa Skema
`src/docs/skema.ts` **bukan validator JSON Schema/OpenAPI penuh**. Modul ini memeriksa subset `type`, `required`, `properties`, `items`, `enum`, `minimum`, `maximum`, `minLength`, `maxLength`, dan `$ref` ke `#/components/schemas/*`. Keyword seperti `oneOf`, `allOf`, `pattern`, dan `format` belum diperiksa otomatis.

## 6. Penggunaan AI sebagai Coding Assistant
AI digunakan untuk menyusun wrapper dokumentasi, client berbasis kontrak, dan test integrasi P14. Seluruh perilaku telah diverifikasi melalui eksekusi `npm test`, `npm run typecheck`, demo `npm run client`, dan perbandingan SHA-256 `dev.db`.
