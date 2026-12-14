# Tugas Pertemuan 14 — Dokumentasi API OpenAPI 3.1.0 dan Integrasi Client

- **Mahasiswa**: Nabilla Natasya Putri (`240160221029`)
- **Studi Kasus**: Sistem Informasi Absensi Organisasi/Mahasiswa
- **URL Dokumentasi Interaktif**: `http://localhost:3014/docs`
- **URL Spesifikasi OpenAPI JSON**: `http://localhost:3014/openapi.json`

## Komponen yang Diimplementasikan
1. **Spesifikasi OpenAPI 3.1.0 (`src/docs/openapi.ts`)**
   - Mendokumentasikan seluruh endpoint `/api/health`, `/auth/*`, `/protected/*`, dan `/absensi/*`.
   - Memanfaatkan `components.schemas`, `components.responses`, `components.securitySchemes` (`BearerAuth`), dan header `X-Request-Id` melalui `$ref`.
2. **Penampil Dokumentasi & Router (`src/docs/halaman.ts`, `src/routes/docs.routes.ts`)**
   - Menyajikan `GET /openapi.json` dan `GET /docs` dengan header `Cache-Control: no-store`.
3. **Pemeriksa Skema & Client Integrasi (`src/docs/skema.ts`, `client.ts`)**
   - `cocokSkema()` memvalidasi tipe, pola regex, enum, panjang min/maks, format, dan properti wajib.
   - `client.ts` (`npm run client`) mengambil `/openapi.json`, menjalankan alur penuh (`/api/health` -> `/auth/register` -> `/auth/login` -> `/protected/me` -> `POST /absensi` -> `GET /absensi?status=hadir` -> `GET /absensi/{id}` -> uji `404`), serta memverifikasi status, skema JSON, dan korelasi `X-Request-Id`.
4. **Unit & Integration Test (`tests/unit/dokumen.test.ts`, `tests/integration/integrasi.test.ts`)**
   - Memverifikasi validitas seluruh `example` skema serta kesesuaian respons server nyata terhadap kontrak OpenAPI.

## Cara Menjalankan
```bash
npm install
copy .env.example .env
# Isi JWT_SECRET minimal 32 karakter pada .env
npx prisma migrate deploy
npx prisma generate
npm run typecheck
npm test
```

Untuk mencoba `client.ts` terhadap server berjalan:
```bash
# Terminal 1
npm start

# Terminal 2
npm run client
```
