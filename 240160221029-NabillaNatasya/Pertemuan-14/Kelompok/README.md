# Aktivitas Kelompok — Pertemuan 14 (Dokumentasi API dan Integrasi Client)

**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Domain Studi Kasus:** Sistem Informasi Absensi Organisasi/Mahasiswa  

## Anggota Kelompok 1

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Ringkasan Kontrak API OpenAPI 3.1.0 Kelompok 1

Spesifikasi mesin lengkap disajikan pada `GET /openapi.json` (`src/docs/openapi.ts`) dan penampil interaktif pada `GET /docs` (`src/docs/halaman.ts`).

| Endpoint | Method | Autentikasi & Role | Skema Request (`$ref`) | Status Sukses & Skema (`$ref`) | Status Error Terdokumentasi |
|----------|--------|--------------------|------------------------|--------------------------------|-----------------------------|
| `/api/health` | `GET` | Publik | — | `200` (`ResponsSehat`) | `500` (`InternalError`) |
| `/auth/register` | `POST` | Publik | `RegisterInput` | `201` (`ResponsRegister`) | `400`, `409`, `429`, `500` |
| `/auth/login` | `POST` | Publik | `LoginInput` | `200` (`ResponsLogin`) | `400`, `401`, `429`, `500` |
| `/protected/me` | `GET` | `BearerAuth` (Semua role) | — | `200` (`ResponsProfil`) | `401`, `404`, `500` |
| `/protected/staf` | `GET` | `BearerAuth` (`staf`/`pengurus`/`admin`/`dosen`) | — | `200` (`ResponsRingkasanStaf`) | `401`, `403`, `500` |
| `/protected/pengguna` | `GET` | `BearerAuth` (`admin`/`dosen`) | — | `200` (`ResponsDaftarPengguna`) | `401`, `403`, `500` |
| `/absensi` | `GET` | `BearerAuth` | Query `status`, `nim`, `tanggal` | `200` (`ResponsDaftarAbsensi`) | `400`, `401`, `429`, `500` |
| `/absensi` | `POST` | `BearerAuth` | `AbsensiBaru` | `201` (`ResponsAbsensi`) | `400`, `401`, `429`, `500` |
| `/absensi/{id}` | `GET` | `BearerAuth` | Path `id` | `200` (`ResponsAbsensi`) | `400`, `401`, `404`, `500` |
| `/absensi/{id}` | `PATCH`, `PUT` | `BearerAuth` (`staf`/`pengurus`/`admin`/`dosen`) | `AbsensiUpdate` | `200` (`ResponsAbsensi`) | `400`, `401`, `403`, `404`, `500` |
| `/absensi/{id}` | `DELETE` | `BearerAuth` (`admin`/`dosen`) | Path `id` | `204` (tanpa body) | `400`, `401`, `403`, `404`, `500` |

## Catatan Review Lintas Kelompok & Sinkronisasi Kontrak
1. Seluruh skema error menggunakan `components.schemas.ResponsError` via `$ref` dan `components.responses.*`, dengan field wajib `success: false`, `code`, `message`, dan `requestId` serta header `X-Request-Id`.
2. Skema `AbsensiBaru`, `AbsensiUpdate`, `RegisterInput`, dan `LoginInput` menetapkan `additionalProperties: false` sehingga selaras dengan aturan anti *mass-assignment* pada controller.
3. Endpoint `POST /absensi` dan `/auth/*` mendokumentasikan status `429` (`TooManyRequests`) sesuai middleware `express-rate-limit` yang aktif di server.
4. Untuk mencegah *contract drift* antara dokumentasi dan kode runtime, test suite otomatis menjalankan `cocokSkema()` terhadap seluruh `example` skema dan terhadap respons HTTP nyata melalui `client.ts`.
