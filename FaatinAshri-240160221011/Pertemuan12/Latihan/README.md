# Pertemuan 12 — Error Handling, Logging, dan Konfigurasi

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

## Prasyarat dan Menjalankan

- Node.js 22.12+; Node.js 24 LTS direkomendasikan.
- npm.

Jalankan perintah berikut:

```bash
npm install
npx prisma migrate dev --name init
npx prisma generate
npm start
```

Konfigurasi `.env`:

```dotenv
NODE_ENV=development
PORT=3012
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=info
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
```

Server berjalan di `http://localhost:3012`.

## Endpoint

| Method | Endpoint | Sukses | Kondisi gagal |
|:-------|:---------|:------:|:-------------|
| GET | `/health` | 200 | — |
| GET | `/api/buku` | 200 | 400 query tidak valid |
| GET | `/api/buku/:id` | 200 | 400 ID tidak valid; 404 tidak ditemukan |
| POST | `/api/buku` | 201 | 400 body tidak valid; 409 duplikat; 413 body terlalu besar |

## Ketahanan Operasional

| Komponen | Implementasi | Tujuan |
|:---------|:-------------|:--------|
| Kelas error | `AppError` dan fungsi pembuat | Membawa status, kode, dan detail yang aman |
| Error handler | `src/errors/error-handler.ts` | Memetakan kegagalan menjadi response seragam |
| Pemetaan Prisma | Kode `P2002` dan `P2025` | Mengubah bentrok data dan record hilang menjadi 409/404 |
| Logging | `src/logger/logger.ts` | Baris JSON dengan waktu, tingkat, konteks, dan redaksi |
| Korelasi request | `X-Request-Id` dan durasi | Menghubungkan log dengan satu permintaan |
| Konfigurasi | `src/config/env.ts` | Validasi saat start |
| Penghentian | `SIGINT`/`SIGTERM` dan batas waktu | Menutup koneksi secara terkendali |
| Kegagalan proses | `unhandledRejection`, `uncaughtException` | Mencatat penyebab kegagalan |

### 1. Endpoint GET /api/buku/:id dengan AppError NOT_FOUND

Endpoint `GET /api/buku/:id` sudah tersedia pada route dan controller. Service menggunakan fungsi `notFoundError()` ketika buku dengan ID yang diminta tidak ditemukan.

Pengujian:

```bash
curl -i http://localhost:3012/api/buku/999
```

Hasil pengujian:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Buku dengan id 999 tidak ditemukan",
  "requestId": "08983005-7bcb-4155-9b89-71fbc052440d"
}
```

Status HTTP yang dihasilkan adalah **404 Not Found**. Dengan demikian, endpoint berhasil mengembalikan kode `NOT_FOUND` ketika data buku tidak ditemukan.

### 2. Menambahkan kode error FORBIDDEN

Kode error baru `FORBIDDEN` sudah ditambahkan pada `src/errors/app-error.ts`.

```typescript
export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "INTERNAL";
```

Fungsi pembuat error:

```typescript
export const forbiddenError = (
  pesan = "Anda tidak memiliki izin untuk melakukan tindakan ini"
): AppError =>
  new AppError(pesan, 403, "FORBIDDEN");
```

Pada `src/errors/error-handler.ts`, kode `FORBIDDEN` dipetakan secara eksplisit:

```typescript
if (error.code === "FORBIDDEN") {
  return {
    statusCode: 403,
    code: "FORBIDDEN",
    message: error.message
  };
}
```

Dengan demikian, error `FORBIDDEN` menghasilkan status HTTP **403 Forbidden**.

### 3. Pengujian LOG_LEVEL=warn

Pengujian dilakukan menggunakan dua level logging:

```bash
LOG_LEVEL=debug node --experimental-strip-types scripts/uji-logger.ts
```

Hasil `LOG_LEVEL=debug`:

```text
debug: baris debug untuk pengujian
info: baris info untuk pengujian
warn: baris warn untuk pengujian
error: baris error untuk pengujian
info: uji redaksi field sensitif
```

Kemudian menjalankan:

```bash
LOG_LEVEL=warn node --experimental-strip-types scripts/uji-logger.ts
```

Hasil `LOG_LEVEL=warn`:

```text
warn: baris warn untuk pengujian
error: baris error untuk pengujian
```

**Analisis:**

Ketika menggunakan `LOG_LEVEL=warn`, baris log dengan tingkat `debug` dan `info` tidak ditampilkan. Hanya log `warn` dan `error` yang muncul karena level `warn` menyaring log dengan tingkat yang lebih rendah.

### 4. Pengujian redaksi field password

Pengujian dilakukan melalui script `scripts/uji-logger.ts` dengan konteks log berisi data dummy:

```typescript
logger.info("uji redaksi field sensitif", {
  username: "contoh-user",
  password: "password-dummy-123",
});
```

Hasil pengujian:

```json
{
  "tingkat": "info",
  "pesan": "uji redaksi field sensitif",
  "username": "contoh-user",
  "password": "[REDACTED]"
}
```

Hasil menunjukkan bahwa nilai pada field `password` otomatis diganti menjadi `[REDACTED]`, sehingga informasi sensitif tidak ditampilkan secara langsung pada log.

### 5. Perbedaan uncaughtException dan unhandledRejection

`uncaughtException` merupakan exception yang tidak tertangani. Kondisi ini dapat membuat keadaan internal aplikasi tidak konsisten sehingga proses sebaiknya dihentikan setelah mencatat error dan menutup koneksi yang diperlukan.

Sementara itu, `unhandledRejection` merupakan Promise yang ditolak tanpa penanganan. Kejadian ini tidak selalu berarti seluruh proses mengalami kerusakan. Karena itu, kegagalan dapat dicatat dan proses tidak harus selalu dihentikan, selama kondisi aplikasi masih aman untuk dilanjutkan.

Pada project ini:
- `unhandledRejection` dicatat menggunakan logger.
- `uncaughtException` dicatat, koneksi Prisma diputus, kemudian proses dihentikan dengan `process.exit(1)`.

### 6. Pengujian konfigurasi environment yang salah

Contoh konfigurasi yang salah adalah memberikan nilai teks pada variabel `PORT`, padahal variabel tersebut harus berupa bilangan bulat positif.

Perintah pengujian:

```bash
PORT=abc npm start
```

Hasil pengujian:

```text
Error: Konfigurasi PORT harus bilangan bulat positif, diterima "abc"
```

Proses berhenti saat startup karena validasi konfigurasi mendeteksi nilai `PORT` yang tidak sesuai. Hal ini mencegah server berjalan dengan konfigurasi yang tidak valid.

## Contoh Pengujian Endpoint Lain

Memeriksa health:

```bash
curl -i http://localhost:3012/health
```

Menambahkan buku:

```bash
curl -i -X POST http://localhost:3012/api/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"Clean Code","penulis":"Robert Martin","stok":5}'
```

Menguji data duplikat:

```bash
curl -i -X POST http://localhost:3012/api/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"Clean Code","penulis":"Robert Martin","stok":5}'
```

Menguji body tidak valid:

```bash
curl -i -X POST http://localhost:3012/api/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"","penulis":"X","stok":-1}'
```

Menguji query tidak valid:

```bash
curl -i "http://localhost:3012/api/buku?minStok=abc"
```

Menguji route tidak ditemukan:

```bash
curl -i http://localhost:3012/tidak-ada
```

Menguji JSON rusak:

```bash
curl -i -X POST http://localhost:3012/api/buku \
  -H "Content-Type: application/json" \
  -d '{broken'
```

Penghentian terkendali dapat diuji dengan menekan `Ctrl+C` pada terminal server. Server mencatat sinyal `SIGINT`, menutup koneksi, lalu berhenti.

## Konfigurasi

| Variabel | Wajib | Bawaan | Aturan |
|:---------|:-----:|:-------|:-------|
| `NODE_ENV` | Tidak | `development` | `development`, `test`, `production` |
| `PORT` | Tidak | `3012` | Bilangan bulat positif |
| `DATABASE_URL` | Tidak | `file:./prisma/dev.db` | Tidak boleh kosong |
| `LOG_LEVEL` | Tidak | `info` | `debug`, `info`, `warn`, `error` |
| `CORS_ORIGIN` | Tidak | `http://localhost:5173` | Daftar origin dipisah koma |
