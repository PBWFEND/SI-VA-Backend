# TUGAS INDIVIDU PERTEMUAN 12
## Error Handling, Logging, dan Konfigurasi

**Nama:** Winda Nurhidayah  
**Kelas:** SI-VA  
**Mata Kuliah:** Pemrograman Backend 

## 1. Pengujian GET `/api/buku/:id` dengan NOT_FOUND

Pengujian dilakukan untuk memastikan sistem dapat menangani data buku yang tidak ditemukan menggunakan `AppError` dengan kode error `NOT_FOUND`.

Apabila pengguna meminta data buku berdasarkan ID yang tidak tersedia, sistem akan mengembalikan respons error.

Contoh hasil respons:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Buku tidak ditemukan"
}
```

Pengujian ini memastikan bahwa kesalahan ketika data buku tidak ditemukan dapat ditangani melalui sistem error handling terpusat.

## 2. Menambahkan Error FORBIDDEN

Pada pengujian ini ditambahkan kode error `FORBIDDEN` untuk menangani pengguna yang tidak memiliki hak akses terhadap suatu resource.

Pengujian dilakukan dengan mengakses endpoint `/admin` menggunakan akun dengan role mahasiswa.

**Hasil pengujian:**

- Pengguna berhasil melakukan registrasi.
- Pengguna berhasil melakukan login.
- Akun memiliki role `mahasiswa`.
- Ketika mengakses `/admin`, sistem menolak akses karena pengguna tidak memiliki hak sebagai admin.

Contoh hasil respons:

```json
{
  "success": false,
  "code": "FORBIDDEN",
  "message": "Kamu tidak memiliki hak akses",
  "requestId": "d1f034cb-86da-4e7f-b423-b184ee246ac3"
}
```

Pengujian membuktikan bahwa sistem berhasil membatasi akses berdasarkan role pengguna.

## 3. Pengujian LOG_LEVEL

Pengujian dilakukan untuk mengetahui perbedaan keluaran log ketika konfigurasi `LOG_LEVEL` diatur menjadi `warn` dan `debug`.

### a. Pengujian LOG_LEVEL=warn

Konfigurasi:

```env
LOG_LEVEL=warn
```

Request yang digunakan:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/health" -Method GET
```

Hasil respons:

```text
success status
------- ------
True    OK
```

Pada pengaturan `warn`, request berhasil diproses dengan status 200 OK, tetapi log dengan tingkat `info` tidak ditampilkan pada terminal.

### b. Pengujian LOG_LEVEL=debug

Konfigurasi:

```env
LOG_LEVEL=debug
```

Request yang digunakan:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/health" -Method GET
```

Hasil respons:

```text
success status
------- ------
True    OK
```

Hasil log pada terminal:

```json
{
  "waktu": "2026-12-16T13:39:06.443Z",
  "tingkat": "info",
  "pesan": "request selesai",
  "requestId": "d2e7b207-801f-441d-bf22-0141517c5206",
  "method": "GET",
  "path": "/health",
  "status": 200,
  "durasiMs": 16.17
}
```

Dari hasil pengujian, konfigurasi `warn` hanya menampilkan log dengan tingkat `warn` dan `error`, sedangkan konfigurasi `debug` memungkinkan log dengan tingkat `debug`, `info`, `warn`, dan `error` ditampilkan.

## 4. Pengujian Redaksi Password pada Log

Pengujian dilakukan untuk memastikan informasi sensitif seperti password tidak ditampilkan secara langsung dalam log aplikasi.

Pengujian menggunakan file `uji-logger.ts` dengan kode berikut:

```typescript
import { logger } from "./logger.ts";

logger.info("Pengujian penyamaran password", {
  email: "uji@example.com",
  password: "password-rahasia-contoh",
});
```

Perintah untuk menjalankan pengujian:

```powershell
node --experimental-strip-types src/logger/uji-logger.ts
```

Hasil pengujian:

```json
{
  "waktu": "2026-12-16T13:45:10.596Z",
  "tingkat": "info",
  "pesan": "Pengujian penyamaran password",
  "email": "uji@example.com",
  "password": "[REDACTED]"
}
```

Hasil tersebut menunjukkan bahwa sistem berhasil menyamarkan nilai password menjadi `[REDACTED]`, sehingga informasi sensitif tidak ditampilkan secara langsung pada log.

## 5. Perbedaan uncaughtException dan unhandledRejection

**Uncaught Exception**

`uncaughtException` merupakan kondisi ketika terjadi kesalahan atau exception dalam program yang tidak ditangani menggunakan mekanisme penanganan error. Kondisi ini dapat menyebabkan aplikasi berhenti secara tidak normal.

**Unhandled Rejection**

`unhandledRejection` merupakan kondisi ketika sebuah Promise mengalami penolakan (rejected), tetapi tidak ditangani menggunakan `.catch()` atau mekanisme penanganan error pada proses asynchronous.

**Perbedaan:**

`uncaughtException` berkaitan dengan kesalahan program yang tidak tertangani, sedangkan `unhandledRejection` berkaitan secara khusus dengan Promise yang ditolak tanpa penanganan.

Pada aplikasi ini, keduanya ditangani menggunakan `process.on()` untuk mencatat kesalahan melalui logger. Penanganan `uncaughtException` juga melakukan pemutusan koneksi database sebelum aplikasi dihentikan.

## 6. Penguj