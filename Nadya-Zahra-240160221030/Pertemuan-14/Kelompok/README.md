# Aktivitas Kelompok — Pertemuan 14
## Kontrak API OpenAPI 3.1 dan Integrasi Client

**Mata Kuliah:** Pemrograman Berbasis Web Framework Backend  
**Domain Sistem Informasi:** Sistem Informasi Absensi Organisasi

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Ringkasan Kontrak API

Kontrak API disusun dalam format **OpenAPI 3.1.0** (`src/docs/openapi.ts`) sebagai **satu sumber kebenaran (*single source of truth*)** yang digunakan oleh:

1. Endpoint `GET /openapi.json` (header `Cache-Control: no-store`).
2. Penampil dokumentasi HTML pada `GET /docs` (escape HTML aman, tanpa CDN eksternal).
3. Client integrasi berbasis kontrak (`client.ts`).
4. Test unit & integrasi yang memvalidasi contoh skema dan kesesuaian respons nyata.

## Komponen Utama Dokumen

- `info`: judul `REST API Sistem Informasi Absensi Organisasi`, versi `1.0.0`, deskripsi.
- `servers`: base URL server sesuai environment (`http://localhost:3014` pada Pertemuan 14).
- `tags`: `Kesehatan`, `Autentikasi`, `Pengguna`, `Anggota`, `Absensi`, `Dokumentasi`.
- `components.securitySchemes`: `BearerAuth` (`http`, scheme `bearer`, `bearerFormat: JWT`).
- `components.schemas`: `PenggunaPublik`, `RegisterRequest`, `LoginRequest`, `LoginResponse`, `Anggota`, `AnggotaBaru`, `AnggotaUpdate`, `Absensi`, `AbsensiBaru`, `AbsensiUpdate`, `ResponsError`, dan pembungkus respons.
- `components.headers`: `X-Request-Id`.

## Hasil Tinjauan Antar-Anggota Kelompok

1. Parameter query (`status`, `kegiatan`) didokumentasikan bertipe `string` sesuai protokol HTTP.
2. Seluruh error memakai skema `ResponsError` dengan enum `code` stabil dan `requestId` UUID.
3. Client memetakan URL konkret (misalnya `/anggota/AGT001`) ke template OpenAPI (`/anggota/{id}`) dan membuang query string sebelum mencocokkan kontrak.
