# Latihan Individu — Pertemuan 12 (Error Handling, Logging, Konfigurasi)

- **Nama:** Alya Ayu Meysha
- **NIM:** `240160221003`
- **Kelas:** SI-VA

---

## Ringkasan Implementasi

Mengimplementasikan lapisan ketahanan operasional berdasarkan modul resmi Pertemuan 12 pada [`src/config/env.ts`](src/config/env.ts), [`src/logger/logger.ts`](src/logger/logger.ts), [`src/errors/app-error.ts`](src/errors/app-error.ts), [`src/errors/error-handler.ts`](src/errors/error-handler.ts), [`src/middleware/request-context.middleware.ts`](src/middleware/request-context.middleware.ts), [`src/middleware/not-found.middleware.ts`](src/middleware/not-found.middleware.ts), [`app.ts`](app.ts), dan [`server.ts`](server.ts).

---

## Jawaban Latihan Individu (Bagian 17 Modul)

### 1. Endpoint `GET /api/buku/:id` dengan `AppError` `NOT_FOUND`

- Endpoint dipasang di [`src/routes/buku.routes.ts`](src/routes/buku.routes.ts), membaca parameter `:id` melalui `bacaId()` pada [`src/controller/buku.controller.ts`](src/controller/buku.controller.ts), lalu memanggil `ambilBuku(id)` di [`src/service/buku.service.ts`](src/service/buku.service.ts).
- Apabila buku tidak ditemukan (`!buku`), `ambilBuku` melempar `notFoundError(\`Buku dengan id \${id} tidak ditemukan\`)` (`statusCode: 404`, `code: "NOT_FOUND"`), yang otomatis diteruskan Express 5 ke `errorHandler`.
- Pengujian validasi parameter (`GET /api/buku/abc`) mengembalikan HTTP `400` dengan `code: "VALIDATION_ERROR"`, route tidak dikenal (`GET /tidak-ada`) mengembalikan HTTP `404` dengan `code: "NOT_FOUND"`, dan pemetaan `PrismaClientKnownRequestError` (`P2025`) di `errorHandler` menghasilkan HTTP `404` `NOT_FOUND` serta `requestId` yang identik dengan header `X-Request-Id`.
- *(Catatan environment lokal Windows: modul SQLite native `better_sqlite3.node` tidak dapat dikompilasi ulang pada Node v24 tanpa Visual Studio C++ Build Tools sehingga eksekusi query runtime SQLite dilewati pada environment ini; validasi `NOT_FOUND` diuji lewat pemetaan `errorHandler` dan jalur route/404).*

### 2. Penambahan Kode Error Baru (`FORBIDDEN`) dan Pembuatnya

- Pada [`src/errors/app-error.ts`](src/errors/app-error.ts), tipe `KodeError` diperluas dengan `"FORBIDDEN"` dan ditambahkan fungsi pembantu `forbiddenError`:
  ```typescript
  export const forbiddenError = (pesan = "Akses tidak diizinkan"): AppError =>
    new AppError(pesan, 403, "FORBIDDEN");
  ```
- Pada [`src/errors/error-handler.ts`](src/errors/error-handler.ts), `dariAppError` memetakan `error.code === "FORBIDDEN"` ke status `403` dengan `code: "FORBIDDEN"`.
- Dibuktikan lewat endpoint `GET /api/buku/khusus`:
  - Tanpa header `x-role: staf` / `dosen` -> HTTP `403`, `{ "success": false, "code": "FORBIDDEN", "message": "Hanya peran dosen atau staf yang dapat mengakses endpoint khusus buku", "requestId": "..." }`.
  - Dengan header `x-role: staf` -> HTTP `200`, `{ "success": true, "message": "Akses khusus diberikan" }`.

### 3. Perbandingan `LOG_LEVEL=warn` vs `LOG_LEVEL=debug`

Bobot level pada [`src/logger/logger.ts`](src/logger/logger.ts): `debug` (10) `<` `info` (20) `<` `warn` (30) `<` `error` (40).

- Saat `LOG_LEVEL=warn`, log di bawah bobot 30 disaring oleh kondisi `if (bobot[tingkat] < bobot[konfigurasi.logLevel]) return`:
  - **Baris log yang hilang:** seluruh log tingkat `debug` dan `info` (termasuk `stdout` kosong / tidak ada baris `"request selesai"` atau `"pesan debug"` / `"pesan info"`).
  - **Baris log yang tetap muncul (di `stderr`):** hanya `warn` dan `error`.
- Saat `LOG_LEVEL=debug`, seluruh tingkat (`debug`, `info`, `warn`, `error`) muncul sesuai aliran masing-masing (`stdout` untuk `debug`/`info`, `stderr` untuk `warn`/`error`).

### 4. Redaksi Field Sensitif `password` pada Konteks Log

Saat memanggil `logger.warn("pesan warn", { password: "super-secret-password" })`, fungsi rekursif `redaksi()` memeriksa `KUNCI_SENSITIF` dan mengganti nilai field `password` menjadi `"[REDACTED]"`:

```json
{"waktu":"...","tingkat":"warn","pesan":"pesan warn","password":"[REDACTED]"}
```

Nilai asli `"super-secret-password"` tidak pernah tercatat di log.

### 5. Perbedaan Penanganan `uncaughtException` vs `unhandledRejection`

- **`uncaughtException` wajib menghentikan proses:** exception sinkron yang lolos hingga top-level menunjukkan kondisi runtime/memori atau invariant aplikasi bisa sudah rusak (*corrupted state*) dan tidak lagi dapat dijamin keamanannya. Melanjutkan proses berisiko melayani request dalam kondisi setengah gagal, sehingga [`server.ts`](server.ts) mencatat `pesan` + `stack`, menutup koneksi Prisma (`prisma.$disconnect()`), lalu keluar dengan kode `1` (`process.exit(1)`) agar *process manager* dapat menyalakan proses baru yang bersih.
- **`unhandledRejection` tidak selalu menghentikan proses:** satu operasi *Promise* asynchronous yang lupa ditangani dengan `await`/`catch` (misalnya gagal menulis log sekunder atau gagal satu request latar belakang) umumnya masih terisolasi dan belum tentu merusak keseluruhan state server, sehingga pada tahap ini cukup dicatat melalui `logger.error` agar penyebabnya dapat dilacak dan diperbaiki.

### 6. Contoh Nilai Environment Salah Saat Startup

Saat menjalankan proses dengan `PORT=abc`, modul [`src/config/env.ts`](src/config/env.ts) gagal saat inisialisasi sebelum `app.listen()` membuka port dan menampilkan pesan:

```text
Error: Konfigurasi PORT harus bilangan bulat positif, diterima "abc"
```

---

## Verifikasi yang Dijalankan

- `npx prisma validate`, `npx prisma generate`, `npx prisma migrate deploy`, `npx tsc --noEmit`: lulus (`exit code 0`).
- Uji unit & HTTP terotomasi: `PORT=abc` gagal saat start (`PASS`), `LOG_LEVEL=warn` vs `debug` + `[REDACTED]` (`PASS`), `GET /health` (`200`), `GET /api/buku/khusus` (`403 FORBIDDEN` dan `200`), `GET /api/buku/abc` (`400 VALIDATION_ERROR`), `GET /tidak-ada` (`404 NOT_FOUND`), broken JSON (`400`), body `> 100kb` (`413`), serta pemetaan mock Prisma `P2002` (`409`) & `P2025` (`404`) dan error tak dikenal (`500 INTERNAL`).
