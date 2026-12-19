# Pertemuan 12 — Ketahanan Operasional

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## 1. Tujuan

Tugas ini bertujuan menerapkan konsep ketahanan operasional (*operational resilience*) pada mini project backend Sistem Informasi Perpustakaan.

Penerapan meliputi:
- AppError yang konsisten.
- Error handler terpusat.
- Pemetaan error database Prisma.
- Structured logger dan redaksi data sensitif.
- Request ID dan pencatatan durasi request.
- Validasi konfigurasi environment.
- Graceful shutdown.

## 2. Persiapan Project

Project latihan menggunakan folder `Pertemuan12/Latihan`.

Perintah persiapan:

```bash
npm install
npx prisma migrate dev --name init
npx prisma generate
```

Konfigurasi `.env`:

```env
NODE_ENV=development
PORT=3012
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=info
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
```

Server dijalankan menggunakan:

```bash
npm start
```

Server berjalan pada port `3012`.

## 3. Penerapan Ketahanan Operasional

### A. AppError dan Error Handler Terpusat

Aplikasi menggunakan `AppError` untuk menyeragamkan kesalahan. Error handler terpusat mengubah kesalahan menjadi respons HTTP dengan status, kode, dan pesan yang konsisten.

Kode error yang digunakan:
- `VALIDATION_ERROR`
- `NOT_FOUND`
- `CONFLICT`
- `FORBIDDEN`
- `INTERNAL`

Error yang tidak dikenal menghasilkan status HTTP 500 dengan pesan umum agar detail internal tidak bocor kepada client.

### B. Pemetaan Error Database

Error Prisma dipetakan berdasarkan kode:
- `P2002` menjadi HTTP 409 dengan kode `CONFLICT`.
- `P2025` menjadi HTTP 404 dengan kode `NOT_FOUND`.
- Error database yang tidak dikenali menjadi HTTP 500 dengan kode `INTERNAL`.

Pengujian data duplikat berhasil menghasilkan HTTP 409.

### C. Structured Logger dan Redaksi Data Sensitif

Logger menghasilkan log dalam format JSON yang berisi waktu, tingkat log, pesan, dan konteks tambahan.

Field sensitif seperti `password` disamarkan menjadi `[REDACTED]`.

Pengujian redaksi menghasilkan:

```json
{
  "tingkat": "info",
  "pesan": "uji redaksi field sensitif",
  "username": "contoh-user",
  "password": "[REDACTED]"
}
```

### D. Request ID dan Durasi Request

Middleware request context membuat ID unik untuk setiap request dan mengirimkannya melalui header `X-Request-Id`.

Middleware juga mencatat:
- Request ID.
- HTTP method.
- Path.
- Status HTTP.
- Durasi request dalam milidetik.

Contoh log aktual:

```json
{
  "tingkat": "info",
  "pesan": "request selesai",
  "requestId": "458a205b-6ff2-4607-9979-a1ab73d20f70",
  "method": "GET",
  "path": "/api/buku/999",
  "status": 404,
  "durasiMs": 3.11
}
```

### E. Validasi Environment

Konfigurasi aplikasi divalidasi sebelum server berjalan.

Pengujian menggunakan nilai PORT yang tidak valid:

```bash
PORT=abc npm start
```

Hasil yang diperoleh:

```text
Error: Konfigurasi PORT harus bilangan bulat positif, diterima "abc"
```

Dengan demikian, aplikasi menolak konfigurasi PORT yang tidak sesuai.

### F. Graceful Shutdown

Aplikasi menangani sinyal `SIGINT` dan `SIGTERM`.

Ketika menerima sinyal penghentian, aplikasi:
1. Berhenti menerima request baru.
2. Menunggu request yang sedang berjalan selesai.
3. Menutup koneksi database Prisma.
4. Menghentikan proses server dengan bersih.

Pengujian menggunakan sinyal `SIGTERM` menghasilkan log aktual:

```json
{"tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM"}
{"tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}
```

### G. Penanganan Uncaught Exception dan Unhandled Rejection

Aplikasi membedakan dua kondisi:
- `uncaughtException`: dicatat dan proses dihentikan setelah koneksi Prisma ditutup karena kondisi proses dianggap tidak aman untuk dilanjutkan.
- `unhandledRejection`: dicatat sebagai error, tetapi tidak selalu langsung menghentikan proses karena satu Promise yang gagal belum tentu membuat seluruh proses tidak dapat dipulihkan.

## 4. Hasil Pengujian API

Pengujian dilakukan menggunakan perintah `curl` terhadap server lokal.

| No. | Skenario | Method dan Endpoint | Status HTTP | Hasil |
|---|---|---|---:|---|
| 1 | Melihat daftar buku | GET `/api/buku` | 200 | Berhasil |
| 2 | Menambahkan buku | POST `/api/buku` | 201 | Berhasil |
| 3 | Melihat detail buku | GET `/api/buku/1` | 200 | Berhasil |
| 4 | Stok negatif | POST `/api/buku` | 400 | `VALIDATION_ERROR` |
| 5 | JSON tidak valid | POST `/api/buku` | 400 | `VALIDATION_ERROR` |
| 6 | Buku tidak ditemukan | GET `/api/buku/999` | 404 | `NOT_FOUND` |
| 7 | Data duplikat | POST `/api/buku` | 409 | `CONFLICT` |
| 8 | Health check | GET `/health` | 200 | `up` |

### Contoh Pengujian Data Duplikat

Perintah:

```bash
curl -i -X POST http://localhost:3012/api/buku \
-H "Content-Type: application/json" \
-d '{"judul":"Pemrograman Backend","penulis":"Faatin","stok":5}'
```

Hasil aktual:

```json
{
  "success": false,
  "code": "CONFLICT",
  "message": "Data dengan nilai unik tersebut sudah ada",
  "requestId": "fd5c9831-b88e-47c3-ac5d-dfad900a8b3d"
}
```

### Contoh Pengujian Buku Tidak Ditemukan

Perintah:

```bash
curl -i http://localhost:3012/api/buku/999
```

Hasil aktual:
- HTTP 404 Not Found.
- Kode `NOT_FOUND`.
- Pesan `Buku dengan id 999 tidak ditemukan`.

### Pengujian Ketahanan API

Pengujian dilakukan menggunakan file `test.ts` dengan perintah:

```bash
node --experimental-strip-types test.ts
```

Hasil pengujian:

| No. | Skenario Pengujian | Hasil | Status |
|---|---|---|---|
| 1 | Health check | HTTP 200 | LULUS |
| 2 | Daftar buku | HTTP 200 | LULUS |
| 3 | Tambah buku | HTTP 201 | LULUS |
| 4 | Detail buku | HTTP 200 | LULUS |
| 5 | Validasi stok negatif | HTTP 400 | LULUS |
| 6 | Buku tidak ditemukan | HTTP 404 | LULUS |
| 7 | Data duplikat | HTTP 409 | LULUS |
| 8 | JSON tidak valid | HTTP 400 | LULUS |

**Kesimpulan:** Seluruh 8 skenario pengujian berhasil dijalankan. API dapat menangani permintaan valid maupun kondisi kesalahan sesuai status HTTP yang diharapkan.

## 5. Pengujian Level Logger

Pengujian dilakukan menggunakan script `scripts/uji-logger.ts`.

Ketika menggunakan:

```bash
LOG_LEVEL=debug node --experimental-strip-types scripts/uji-logger.ts
```

Log yang muncul meliputi:
- `debug`
- `info`
- `warn`
- `error`

Ketika menggunakan:

```bash
LOG_LEVEL=warn node --experimental-strip-types scripts/uji-logger.ts
```

Hanya log `warn` dan `error` yang muncul. Log `debug` dan `info` tidak ditampilkan karena level logger diatur ke `warn`.

## 6. Kesimpulan

Berdasarkan implementasi dan pengujian, mini project telah menerapkan beberapa lapisan ketahanan operasional. Error aplikasi dan database ditangani secara terpusat, data sensitif disamarkan pada log, setiap request memiliki ID unik, durasi request tercatat, konfigurasi environment divalidasi, dan server dapat dihentikan secara bertahap. Hasil pengujian menunjukkan jalur sukses dan kegagalan API memberikan status HTTP serta kode error yang sesuai. Pengujian graceful shutdown juga menunjukkan server berhasil berhenti dengan bersih.
