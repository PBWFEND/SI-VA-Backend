# Aktivitas Kelompok — Kontrak OpenAPI 3.1 Sistem Informasi Perpustakaan (Pertemuan 14)

## Identitas Kelompok 6
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA)
- **Studi Kasus:** Sistem Informasi Perpustakaan
- **Anggota Kelompok:**
  1. Raihan Anugrah Pratama — 240160221036
  2. Yosep Adipura Herdi — 240160221048
  3. Sarah Azkiya — 240160221057

---

## Pemetaan Kontrak OpenAPI 3.1 (§18)

Dokumen spesifikasi resmi berada di [`../Tugas-Dokumentasi-API/src/docs/openapi.ts`](../Tugas-Dokumentasi-API/src/docs/openapi.ts) dan disajikan langsung melalui endpoint `GET /openapi.json` (`Cache-Control: no-store`) serta penampil HTML `GET /docs`.

### 1. Daftar `paths`, Parameter, dan Status Response

| Path | Method | Parameter / RequestBody | Status Sukses | Status Error | Skema Rujukan (`$ref`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | — | `200` | `500` | `#/components/schemas/ResponsHealth` |
| `/api/auth/register` | `POST` | `RegisterInput` (`nama`, `nim`, `email`, `password`) | `201` | `400`, `409` | `#/components/schemas/ResponsPengguna` |
| `/api/auth/login` | `POST` | `LoginInput` (`email`, `password`) | `200` | `400`, `401` | `#/components/schemas/ResponsLogin` |
| `/api/buku` | `GET` | Query opsional `judul` (string), `minStok` (`^\d+$`) | `200` | `400` | `#/components/schemas/ResponsDaftarBuku` |
| `/api/buku` | `POST` | Header `Bearer`, Body `BukuBaru` | `201` | `400`, `401`, `403`, `409` | `#/components/schemas/ResponsBuku` |
| `/api/buku/{id}` | `GET` | Path `id` (`^\d+$`, required) | `200` | `400`, `404` | `#/components/schemas/ResponsBuku` |
| `/api/buku/{id}` | `DELETE` | Header `Bearer` (`staf`), Path `id` (`^\d+$`) | `204` | `400`, `401`, `403`, `404` | Header `X-Request-Id` / `ResponsError` |
| `/api/anggota` | `GET` | Header `Bearer` | `200` | `401` | `#/components/schemas/ResponsDaftarAnggota` |
| `/api/anggota` | `POST` | Header `Bearer` (`staf`), Body `AnggotaBaru` | `201` | `400`, `401`, `403`, `409` | `#/components/schemas/ResponsAnggota` |

### 2. Komponen & Bentuk Error Terstandar (`ResponsError`)
Seluruh status error (`400`, `401`, `403`, `404`, `409`, `500`) merujuk `#/components/schemas/ResponsError`:
- `success`: `boolean` (`false`)
- `code`: `enum ["VALIDATION_ERROR", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "CONFLICT", "INTERNAL"]`
- `message`: `string`
- `details`: `string[]` *(opsional, untuk kesalahan validasi)*
- `requestId`: `string` (format `uuid`, identik dengan header `X-Request-Id`)
