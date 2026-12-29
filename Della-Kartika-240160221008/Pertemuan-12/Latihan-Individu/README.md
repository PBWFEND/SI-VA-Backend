# LATIHAN INDIVIDU — PERTEMUAN 12
## Error Handling, Structured Logging, Redaction, dan Konfigurasi

- **Nama:** Della Kartika
- **NIM:** 240160221008
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Tanggal:** 30 November 2026

Semua implementasi latihan terintegrasi langsung pada project backend utama di folder [`Tugas-Ketahanan-Operasional/`](../Tugas-Ketahanan-Operasional/) (`Tugas-Ketahanan-Operasional/src/` dan `Tugas-Ketahanan-Operasional/tests/ketahanan.test.ts`).

---

## Latihan 1 – Error `NOT_FOUND`

### Implementasi
- Menambahkan prefix route `/api/absensi` pada [src/app.ts](../Tugas-Ketahanan-Operasional/src/app.ts) sehingga endpoint `GET /api/absensi/:id` aktif berdampingan dengan route asli `/absensi/:id`.
- Pada [src/service/absensiService.ts](../Tugas-Ketahanan-Operasional/src/service/absensiService.ts), fungsi `ambilAbsensiById(id)` melempar `AppError.notFound("Data absensi tidak ditemukan", { id })` jika record tidak ditemukan di SQLite.
- Error diteruskan ke centralized error handler ([src/middleware/errorHandler.ts](../Tugas-Ketahanan-Operasional/src/middleware/errorHandler.ts)) yang menghasilkan HTTP `404` dengan payload JSON konsisten.

### Pengujian & Hasil Aktual
Diuji pada server aktif (`GET /api/absensi/999999`) serta pada test case #2 di `tests/ketahanan.test.ts`:
- **Status HTTP:** `404 Not Found`
- **Header:** `X-Request-Id: 0a02b6f4-def6-42e4-86d3-98e69832ac80`
- **Response Body:**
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
- **Penjelasan:** Menggunakan `AppError.notFound` menjaga controller dan service tetap fokus pada logika bisnis, sementara seluruh format respons error dan logging ditangani terpusat.

---

## Latihan 2 – Error `FORBIDDEN`

### Implementasi
- Pada [src/errors/AppError.ts](../Tugas-Ketahanan-Operasional/src/errors/AppError.ts), tersedia kode error `"FORBIDDEN"` dan helper statis `AppError.forbidden(message, details)` dengan `statusCode = 403` dan `isOperational = true`.
- Pada [src/middleware/errorHandler.ts](../Tugas-Ketahanan-Operasional/src/middleware/errorHandler.ts), error `AppError` dipetakan langsung sesuai `statusCode` (`403`) dan `code` (`"FORBIDDEN"`).

### Pengujian & Hasil Aktual
Karena project absensi Tugas 5 belum memiliki fitur autentikasi/peran pengguna, pengujian dilakukan secara terkontrol melalui Express integration test (test case #4 pada `tests/ketahanan.test.ts`) yang melempar `AppError.forbidden("Akses ditolak: Anda tidak memiliki izin")`:
- **Status HTTP:** `403 Forbidden`
- **Response Body:**
```json
{
  "success": false,
  "message": "Akses ditolak: Anda tidak memiliki izin",
  "code": "FORBIDDEN",
  "requestId": "<uuid>"
}
```
- **Penjelasan:** Centralized error handler mengenali `AppError.forbidden` sebagai error operasional client dan mengembalikan HTTP `403` tanpa memodifikasi alur fitur CRUD absensi yang sudah berjalan.

---

## Latihan 3 – Pengujian `LOG_LEVEL` (`warn` vs `debug`)

### Implementasi
- [src/logger/logger.ts](../Tugas-Ketahanan-Operasional/src/logger/logger.ts) mengimplementasikan bobot level: `debug (10) < info (20) < warn (30) < error (40)` berdasarkan nilai `LOG_LEVEL` dari konfigurasi tervalidasi (`Tugas-Ketahanan-Operasional/src/config/env.ts`).

### Pengujian & Hasil Aktual
Diuji langsung menjalankan `src/server.ts` dengan endpoint yang sama (`/health`, `/absensi`, `/api/absensi/999999`, `/absensi` input tidak valid):

1. **`LOG_LEVEL=debug`** menghasilkan **18 baris log JSON** (mencakup log startup `info`, log masuk `debug`, log service `debug`, log selesai `info`, dan log error operasional `warn`), contoh:
```json
{"timestamp":"2026-12-01T09:14:27.575Z","level":"debug","message":"Request masuk diterima","requestId":"cc3eee1e-d836-4709-a7f7-8605af8c8140","context":{"method":"GET","url":"/health"}}
{"timestamp":"2026-12-01T09:14:27.578Z","level":"info","message":"Request selesai diproses","requestId":"cc3eee1e-d836-4709-a7f7-8605af8c8140","context":{"method":"GET","url":"/health","statusCode":200,"durationMs":3.19}}
```

2. **`LOG_LEVEL=warn`** hanya menghasilkan **4 baris log JSON** (**14 baris berlevel `debug` dan `info` disaring/hilang** dibandingkan mode `debug`, hanya `warn` dan `error` yang keluar):
```json
{"timestamp":"2026-12-01T09:14:56.276Z","level":"warn","message":"Data absensi tidak ditemukan","requestId":"6aadda45-43c6-4536-98a4-20c92d32840f","context":{"method":"GET","url":"/api/absensi/999999","statusCode":404,"code":"NOT_FOUND","isOperational":true,"details":{"id":999999}}}
{"timestamp":"2026-12-01T09:14:56.277Z","level":"warn","message":"Request selesai dengan kesalahan client","requestId":"6aadda45-43c6-4536-98a4-20c92d32840f","context":{"method":"GET","url":"/api/absensi/999999","statusCode":404,"durationMs":5.21}}
```

- **Penjelasan:** Mode `debug` sangat berguna saat pengembangan/investigasi karena merekam jejak eksekusi lengkap, sedangkan mode `warn` mengurangi kebisingan (*noise*) di produksi dan memfokuskan log pada anomali atau error.

---

## Latihan 4 – Redaction Password

### Implementasi
- [src/logger/redact.ts](../Tugas-Ketahanan-Operasional/src/logger/redact.ts) menyaring objek context secara rekursif melalui `redactSensitiveData()` sebelum diserialisasi oleh `logger.ts`.
- Field sensitif seperti `password`, `token`, `authorization`, `accessToken`, `refreshToken`, maupun string `Bearer <token>` diganti nilainya menjadi `"[REDACTED]"`.

### Pengujian & Hasil Aktual
Diuji pada test case #8 di `tests/ketahanan.test.ts` dengan payload yang memuat `password: "PasswordSuperRahasia!2026"`, `token`, `accessToken`, `refreshToken`, dan `headers.Authorization`:
- **Hasil:** Tidak ada satu pun nilai rahasia asli yang muncul pada output log JSON. Seluruh properti sensitif tampil sebagai `"[REDACTED]"`, sementara field non-sensitif (`username: "della_kartika"`) tetap terbaca normal.
- **Penjelasan:** Redaction otomatis di lapisan logger mencegah kebocoran kredensial apabila pengembang tidak sengaja mencatat object request atau payload ke log.

---

## Latihan 5 – `uncaughtException` dan `unhandledRejection`

### Penjelasan Konseptual
1. **Mengapa `uncaughtException` harus menghentikan proses:**
   `uncaughtException` terjadi saat exception sinkron tidak tertangkap hingga ke event loop Node.js. Kondisi ini menandakan status memori, struktur data, atau resource internal aplikasi berpotensi sudah rusak/tidak konsisten (*corrupted state*). Melanjutkan proses dapat menimbulkan bug acak, kebocoran memori, atau kerusakan data, sehingga proses wajib ditutup secara terkendali (*graceful/controlled shutdown*) lalu direstart oleh process manager.
2. **Mengapa `unhandledRejection` tidak selalu diperlakukan sama:**
   `unhandledRejection` berasal dari `Promise` asinkron yang ditolak tanpa `.catch()` atau `try/catch`. Sering kali kegagalan terjadi secara terisolasi pada satu operasi I/O/request tertentu tanpa merusak state sinkron seluruh proses. Oleh karena itu, penanganannya dapat dicatat lengkap terlebih dahulu untuk perbaikan atau diputuskan kebijakan shutdown sesuai tingkat kekritisan sistem.
3. **Penanganan yang aman pada project (`src/config/shutdown.ts` & `src/server.ts`):**
   - `uncaughtException`: mencatat error fatal dalam format JSON terstruktur, menghentikan server menerima koneksi baru, memutuskan koneksi Prisma, lalu keluar dengan `exit(1)` (dilengkapi timeout paksa agar tidak menggantung).
   - `unhandledRejection`: mencatat reason rejection beserta konteks ter-redact pada level `error` agar terekam di sistem monitoring tanpa langsung mematikan request aktif lainnya secara mendadak.

### Pengujian & Hasil Aktual
Diuji pada test case #9 di `tests/ketahanan.test.ts`: `handleUncaughtException` menutup server, memanggil `disconnectDb()`, dan keluar dengan kode `1`; sedangkan `handleUnhandledRejection` mencatat log level `error` secara aman.

---

## Latihan 6 – Validasi Environment

### Implementasi
- [src/config/env.ts](../Tugas-Ketahanan-Operasional/src/config/env.ts) memvalidasi `NODE_ENV`, `PORT`, `DATABASE_URL`, `LOG_LEVEL`, `CORS_ORIGIN`, dan `SHUTDOWN_TIMEOUT_MS` sebelum server dijalankan.
- Pesan error hanya menyebutkan nama variabel dan aturan yang dilanggar, tanpa menampilkan nilai aktual dari environment variable (menjaga kerahasiaan kredensial/URL).

### Pengujian & Hasil Aktual
Diuji dengan menjalankan child process `node --experimental-strip-types src/server.ts` menggunakan konfigurasi tidak valid (`NODE_ENV=invalid_mode`, `PORT=99999`, `DATABASE_URL=invalid-db-url`, `LOG_LEVEL=trace`) pada test case #10:
- **Exit Code:** `1` (aplikasi gagal startup dan tidak membuka port HTTP)
- **Stdout:** Kosong (server tidak pernah mencetak pesan berjalan)
- **Stderr (JSON terstruktur verbatim tanpa nilai rahasia):**
```json
{"timestamp":"2026-12-29T03:49:34.127Z","level":"error","message":"Aplikasi gagal dijalankan karena konfigurasi environment tidak valid","context":{"errors":["NODE_ENV harus salah satu dari: development, production, test","PORT harus berupa bilangan bulat antara 1 sampai 65535","DATABASE_URL wajib diisi dan harus diawali \"file:\", \"libsql:\", \"http://\", atau \"https://\"","LOG_LEVEL harus salah satu dari: debug, info, warn, error"]}}
```
