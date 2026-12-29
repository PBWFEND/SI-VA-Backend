# TUGAS UTAMA — KETAHANAN OPERASIONAL BACKEND ABSENSI
## Pertemuan 12: Error Handling, Logging, Konfigurasi, dan Graceful Shutdown

- **Nama:** Della Kartika
- **NIM:** 240160221008
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Tanggal:** 30 November 2026

---

## 1. Tujuan Pengerjaan

Meningkatkan ketahanan operasional REST API Absensi (berbasis project Tugas 5 Pertemuan 7 dengan Express.js 5, TypeScript, Prisma ORM 7, dan SQLite) agar siap menghadapi kegagalan di lingkungan produksi tanpa mengubah fungsionalitas CRUD absensi yang sudah berjalan.

---

## 2. Fitur Ketahanan Operasional yang Diterapkan

1. **`AppError` Terstruktur (`src/errors/AppError.ts`)**
   Menyediakan kelas error operasional/internal dengan atribut `statusCode`, `code`, `message`, `details`, dan `isOperational`, serta helper statis: `validationError` (400), `badRequest` (400), `forbidden` (403), `notFound` (404), `conflict` (409), dan `internal` (500).
2. **Centralized Error Handler (`src/middleware/errorHandler.ts` & `src/middleware/notFoundHandler.ts`)**
   Menangani seluruh error aplikasi dari route, controller, service, syntax JSON body rusak, dan route 404 melalui satu middleware. Pada mode `production`, error non-operasional (500) tidak membocorkan stack trace maupun pesan error internal mentah ke client.
3. **Prisma Error Mapping (`src/errors/prismaErrorMapper.ts`)**
   Memetakan error Prisma agar tidak tampil mentah ke pengguna:
   - `P2002` → HTTP `409 CONFLICT`
   - `P2025` → HTTP `404 NOT_FOUND`
   - `P2003` → HTTP `400 VALIDATION_ERROR` (mempertahankan relasi anggota dari Tugas 5)
   - Error validasi/koneksi Prisma lainnya → dipetakan aman sesuai kategorinya.
4. **Structured Logging JSON (`src/logger/logger.ts`)**
   Menghasilkan log JSON satu baris per event dengan dukungan level `debug`, `info`, `warn`, `error` yang dikontrol melalui `LOG_LEVEL`, serta korelasi otomatis `requestId` menggunakan `AsyncLocalStorage`.
5. **Sensitive Data Redaction (`src/logger/redact.ts`)**
   Menyamarkan field `password`, `token`, `authorization`, `accessToken`, `refreshToken`, `secret`, `apiKey`, `cookie`, `database_url`, dan string `Bearer ...` secara rekursif menjadi `"[REDACTED]"`.
6. **Request Correlation ID & Duration (`src/middleware/requestLogger.ts`)**
   Membuat UUID v4 unik untuk setiap request, mengirimkannya pada header `X-Request-Id`, mencatat HTTP method, URL, status code, dan durasi eksekusi (`durationMs`).
7. **Validated Environment Configuration (`src/config/env.ts`)**
   Memvalidasi `NODE_ENV`, `PORT`, `DATABASE_URL`, `LOG_LEVEL`, `CORS_ORIGIN`, dan `SHUTDOWN_TIMEOUT_MS` saat startup. Aplikasi langsung berhenti dengan exit code `1` bila konfigurasi tidak valid tanpa membocorkan nilai aktual environment variable.
8. **Graceful Shutdown & Process Exception Handlers (`src/config/shutdown.ts` & `src/server.ts`)**
   Menangani sinyal `SIGINT` dan `SIGTERM` dengan menutup HTTP server (`server.close`), menunggu request aktif selesai dalam batas `SHUTDOWN_TIMEOUT_MS`, memutus koneksi Prisma (`prisma.$disconnect()`), serta menangani `uncaughtException` (shutdown terkendali `exit(1)`) dan `unhandledRejection` (logging terstruktur aman).

---

## 3. Penjelasan Integrasi pada Aplikasi Absensi

- Seluruh endpoint CRUD Tugas 5 (`/absensi`, `/absensi/:id`) tetap dipertahankan penuh bersama alias `/api/absensi` dan `/api/absensi/:id` untuk Latihan 1 serta `GET /health`.
- Controller (`src/controller/absensiController.ts`) memvalidasi input dan melempar `AppError.validationError`, serta mencatat aktivitas info/debug ke `logger`.
- Service (`src/service/absensiService.ts`) menggunakan Prisma client dari `src/config/client.ts` dan melempar `AppError.notFound` ketika `ambilAbsensiById` tidak menemukan data.
- Middleware `requestLogger` dipasang paling awal pada `src/app.ts`, sedangkan `notFoundHandler` dan `errorHandler` dipasang paling akhir.

---

## 4. Endpoint yang Diuji

- `GET /health`
- `GET /absensi` dan `GET /api/absensi`
- `GET /absensi/:id` dan `GET /api/absensi/:id`
- `POST /absensi` dan `POST /api/absensi`
- `PATCH /absensi/:id` dan `PATCH /api/absensi/:id`
- `DELETE /absensi/:id` dan `DELETE /api/absensi/:id`
- `GET /endpoint-tidak-ada` (verifikasi 404 terpusat)

---

## 5. Hasil Pengujian & Bukti Response API

Seluruh pengujian dijalankan dengan `npm run typecheck` (0 error TypeScript), `npm test` (**10/10 test case lulus** pada `tests/ketahanan.test.ts`), dan pengujian live HTTP terhadap `src/server.ts`:

### A. Bukti Response `GET /api/absensi/3` (Berhasil - 200 OK)
Header: `X-Request-Id: 6e0e2f0b-d239-48e6-a60d-881b2ceba4de`
```json
{
  "success": true,
  "message": "Detail absensi berhasil diambil",
  "data": {
    "id": 3,
    "anggotaId": 2,
    "tanggal": "2026-11-01T00:00:00.000Z",
    "waktuMasuk": "08:00",
    "status": "Hadir",
    "keterangan": "Hadir tepat waktu",
    "anggota": {
      "id": 2,
      "nim": "240160221022",
      "nama": "Marsya Nurdrianti",
      "prodi": "Sistem Informasi"
    }
  }
}
```

### B. Bukti Response `GET /api/absensi/999999` (NOT_FOUND - 404)
Header: `X-Request-Id: 0a02b6f4-def6-42e4-86d3-98e69832ac80`
```json
{
  "success": false,
  "message": "Data absensi tidak ditemukan",
  "code": "NOT_FOUND",
  "requestId": "0a02b6f4-def6-42e4-86d3-98e69832ac80",
  "details": {
    "id": 999999
  }
}
```

### C. Bukti Response `POST /absensi` Input Tidak Valid (VALIDATION_ERROR - 400)
Header: `X-Request-Id: 2d259de4-be2a-4ce7-b035-50d6fa80a420`
```json
{
  "success": false,
  "message": "Input absensi tidak valid",
  "code": "VALIDATION_ERROR",
  "requestId": "2d259de4-be2a-4ce7-b035-50d6fa80a420",
  "details": "Periksa anggotaId, tanggal, waktuMasuk, status, dan keterangan"
}
```

### D. Bukti Response Prisma `P2025` pada `PATCH /absensi/999999` (NOT_FOUND - 404)
Header: `X-Request-Id: 712eb5a9-8d7a-446d-9b66-2793ee06bae4`
```json
{
  "success": false,
  "message": "Data absensi tidak ditemukan",
  "code": "NOT_FOUND",
  "requestId": "712eb5a9-8d7a-446d-9b66-2793ee06bae4"
}
```

### E. Bukti Log JSON Terstruktur dengan Request ID & Duration
```json
{"timestamp":"2026-12-01T09:14:27.652Z","level":"debug","message":"Request masuk diterima","requestId":"6e0e2f0b-d239-48e6-a60d-881b2ceba4de","context":{"method":"GET","url":"/api/absensi/3"}}
{"timestamp":"2026-12-01T09:14:27.656Z","level":"debug","message":"Berhasil mengambil detail absensi","requestId":"6e0e2f0b-d239-48e6-a60d-881b2ceba4de","context":{"absensiId":3}}
{"timestamp":"2026-12-01T09:14:27.656Z","level":"info","message":"Request selesai diproses","requestId":"6e0e2f0b-d239-48e6-a60d-881b2ceba4de","context":{"method":"GET","url":"/api/absensi/3","statusCode":200,"durationMs":4.84}}
```

---

## 6. Cara Menjalankan & Pengujian

```bash
cd Della-Kartika-240160221008/Pertemuan-12/Tugas-Ketahanan-Operasional
npm install
npx prisma generate
npm run typecheck
npm test
npm start
```

Dokumen pendukung lainnya di dalam `Tugas-Ketahanan-Operasional/`:
- Ringkasan modul & struktur lengkap: [dokumentasi-pengujian/RINGKASAN-PERTEMUAN-12.md](dokumentasi-pengujian/RINGKASAN-PERTEMUAN-12.md)
- Panduan & koleksi Postman: [postman/README.md](postman/README.md) dan [postman/pertemuan-12-absensi-ketahanan.postman_collection.json](postman/pertemuan-12-absensi-ketahanan.postman_collection.json)

---

## 7. Kesimpulan

Seluruh aspek ketahanan operasional Pertemuan 12 telah berhasil diterapkan dan diuji langsung pada aplikasi backend Absensi Mahasiswa. Aplikasi kini memiliki penanganan kesalahan yang konsisten dan aman, log JSON terstruktur dengan correlation ID dan penyamaran data sensitif, validasi konfigurasi ketat saat startup, serta mekanisme graceful shutdown untuk menjaga integritas koneksi HTTP dan database SQLite.
