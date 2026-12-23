# Pertemuan 14 — Tugas Dokumentasi API dan Demo Integrasi
## OpenAPI 3.1 & Contract-Based Client — Sistem Informasi Absensi Organisasi

**Nama:** Nadya Zahra Aulia  
**NIM:** 240160221030  
**Kelas:** SI-VA

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Ringkasan Implementasi (Cakupan Pertemuan 14)

Melanjutkan Pertemuan 9–13, modul ini menyediakan kontrak **OpenAPI 3.1.0** dan integrasi **client berbasis kontrak** tanpa mencampurkan materi finalisasi deployment Pertemuan 15:

- **Dokumen OpenAPI 3.1.0 (`src/docs/openapi.ts`):** Mencakup `info`, `servers` (`http://127.0.0.1:3014`), `tags`, `components.securitySchemes` (`BearerAuth`), `components.schemas`, `components.responses`, parameter path/query, seluruh kemungkinan status respons (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `429` pada seluruh endpoint sesuai global/auth limiter, serta `503`), dan `ResponsError` dengan `code`, `details`, serta `requestId`.
- **Pemeriksa Skema (`src/docs/skema.ts`):** Memvalidasi `type`, `enum`, `required`, `properties`, `items`, batas panjang/nilai, dan resolusi `$ref` secara rekursif pada unit test maupun integration test.
- **Endpoint Dokumentasi (`src/routes/docs.routes.ts`):**
  - `GET /openapi.json` — mengembalikan dokumen OpenAPI 3.1 JSON (`Cache-Control: no-store`).
  - `GET /docs` — penampil dokumentasi HTML offline-safe dengan escape HTML aman (`src/docs/halaman.ts`).
- **Contract-Based Client (`client.ts`):** Membaca dokumen OpenAPI, memetakan URL konkret ke template path (`/anggota/{id}`), mengirim 7 request nyata (`/api/health`, `/openapi.json`, `/anggota` tanpa token → `401`, `/auth/register`, `/auth/login`, `/anggota` dengan Bearer JWT, `/absensi/rekap`), serta memeriksa status code dan skema JSON sebelum menggunakan data.

---

## Cara Menjalankan Server, Dokumentasi, dan Client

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

Buka dokumentasi pada browser:
- Swagger/HTML Docs: `http://127.0.0.1:3014/docs`
- OpenAPI JSON Spec: `http://127.0.0.1:3014/openapi.json`

Pada terminal lain (saat server berjalan):

```powershell
$env:API_BASE_URL="http://127.0.0.1:3014"
npm run client
```

---

## Hasil Pengujian Aktual

Diverifikasi langsung pada direktori `Pertemuan-14/Tugas-Dokumentasi-Api/`:

```text
> pertemuan-14-dokumentasi-api-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-14-dokumentasi-api-absensi@1.0.0 test
> node --experimental-strip-types --test tests/unit/*.test.ts tests/integration/*.test.ts

ℹ tests 21
ℹ suites 10
ℹ pass 21
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 7060.6138
```

**Verifikasi Dokumentasi & Contract Client Live (`PORT=3014`):**

```text
GET /docs status=200 ct=text/html; charset=utf-8

> pertemuan-14-dokumentasi-api-absensi@1.0.0 client
> node --experimental-strip-types client.ts

[client] OK GET /api/health -> 200
[client] OK GET /openapi.json -> OpenAPI 3.1.0
[client] OK GET /anggota tanpa token -> 401
[client] OK POST /auth/register -> 201
[client] OK POST /auth/login -> 200
[client] OK GET /anggota (dengan token) -> 200
[client] OK GET /absensi/rekap (dengan token) -> 200
```
