# Tugas Pertemuan 12 — Error Handling, Logging, dan Konfigurasi (Ketahanan Operasional)

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (`SI-VA`)  
**Studi Kasus:** Sistem Informasi Perpustakaan  
**Port Default:** `3012`

---

## 1. Deskripsi Singkat

Proyek ini melanjutkan hasil Pertemuan 11 dengan menambahkan lapisan **ketahanan operasional**:
- Kelas `AppError` (`src/errors/app-error.ts`) dengan `statusCode`, `code` stabil, `details`, dan `isOperational`.
- Error handler terpusat (`src/errors/error-handler.ts`) yang memetakan `AppError`, Prisma `P2002` (`409 CONFLICT`), Prisma `P2025` (`404 NOT_FOUND`), JSON rusak (`400 VALIDATION_ERROR`), dan payload > `100kb` (`413 PAYLOAD_TOO_LARGE`).
- Structured JSON logger (`src/logger/logger.ts`) dengan tingkat (`debug`, `info`, `warn`, `error`), aliran `stdout`/`stderr`, serta redaksi otomatis nilai sensitif (`password`, `token`, `secret`, dll.).
- Korelasi `X-Request-Id` dan pengukuran durasi request menggunakan `performance.now()` (`src/middleware/request-context.middleware.ts`).
- Validasi konfigurasi environment terpusat dan dibekukan dengan `Object.freeze()` (`src/config/env.ts`).
- *Graceful shutdown* (`SIGINT`/`SIGTERM` dengan timeout 10 detik) serta penanganan `unhandledRejection` dan `uncaughtException` (`server.ts`).

---

## 2. Cara Menjalankan

```bash
npm install
cp .env.example .env    # isi JWT_SECRET lokal minimal 32 byte
npx prisma migrate dev --name init
npx prisma generate
npm run typecheck
npm start
```

---

## 3. Bentuk Response Error Seragam

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Data buku dengan ID '999' tidak ditemukan",
  "requestId": "23469a91-15e5-449c-80d2-d914c0591bb8"
}
```

---

## 4. Hasil Pemeriksaan dan Pengujian Aktual

- `npx prisma migrate dev --name init`: **Berhasil** (`20261217065633_init`).
- `npx prisma generate`: **Berhasil** (Prisma Client 7.10.1).
- `npm run typecheck`: **Lulus (exit code 0)**.
- Uji startup konfigurasi tidak valid (`PORT=abc`): proses berhenti sebelum membuka port dengan exit code `1`.

```text
[ENV_INVALID_PORT] Konfigurasi PORT harus bilangan bulat positif (1-65535), diterima "abc"
{"waktu":"2026-12-17T06:57:17.479Z","tingkat":"warn","pesan":"uji redaksi warn","password":"[REDACTED]","token":"[REDACTED]","nim":"240160221032"}
{"waktu":"2026-12-17T06:57:17.492Z","tingkat":"debug","pesan":"pesan debug muncul","detail":"debug-ok"}
[HEALTH] GET /api/health -> 200 | headerReqId=ad8812cb-7937-4238-8b88-fcbe207afbc5 | {"success":true,"message":"API dan database terhubung","requestId":"ad8812cb-7937-4238-8b88-fcbe207afbc5"}
[REG_DUP_CONFLICT] POST /auth/register -> 409 | headerReqId=9eb543f9-70cb-4536-aa97-71f82fa2b0c1 | {"success":false,"code":"CONFLICT","message":"Data dengan nilai unik tersebut sudah terdaftar","requestId":"9eb543f9-70cb-4536-aa97-71f82fa2b0c1"}
[FORBIDDEN_403] POST /buku -> 403 | headerReqId=1e2e5204-c53e-422e-bd71-621a5f80120a | {"success":false,"code":"FORBIDDEN","message":"Anda tidak memiliki izin untuk endpoint ini","requestId":"1e2e5204-c53e-422e-bd71-621a5f80120a"}
[BUKU_404] GET /buku/999 -> 404 | headerReqId=23469a91-15e5-449c-80d2-d914c0591bb8 | {"success":false,"code":"NOT_FOUND","message":"Data buku dengan ID '999' tidak ditemukan","requestId":"23469a91-15e5-449c-80d2-d914c0591bb8"}
[BUKU_P2025_404] DELETE /buku/999 -> 404 | headerReqId=f1ece985-e04e-45cb-9348-6737c226a333 | {"success":false,"code":"NOT_FOUND","message":"Resource tidak ditemukan","requestId":"f1ece985-e04e-45cb-9348-6737c226a333"}
[ENDPOINT_404] GET /tidak-ada -> 404 | headerReqId=d7c15027-382c-48ec-8615-1293540fc70d | {"success":false,"code":"NOT_FOUND","message":"Endpoint GET /tidak-ada tidak ditemukan","requestId":"d7c15027-382c-48ec-8615-1293540fc70d"}
[BROKEN_JSON_400] POST /auth/login -> 400 | headerReqId=72f3a7ce-b86f-4eb9-a8c6-f0ac481bc801 | {"success":false,"code":"VALIDATION_ERROR","message":"Body JSON tidak valid","requestId":"72f3a7ce-b86f-4eb9-a8c6-f0ac481bc801"}
[PAYLOAD_413] POST /auth/login -> 413 | headerReqId=e13b0025-1d3c-4453-bbf0-a52e9c7cefd4 | {"success":false,"code":"PAYLOAD_TOO_LARGE","message":"Ukuran request body melebihi batas 100kb","requestId":"e13b0025-1d3c-4453-bbf0-a52e9c7cefd4"}
```

---

## 5. Penggunaan AI sebagai Coding Assistant

AI membantu menyusun struktur `env.ts`, `logger.ts`, `app-error.ts`, dan `error-handler.ts`. Seluruh perilaku pemetaan error Prisma, redaksi log, penolakan konfigurasi invalid, dan `X-Request-Id` diverifikasi langsung melalui eksekusi program.
