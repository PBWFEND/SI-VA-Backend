# Latihan Individu — Pertemuan 12 (Error Handling, Logging, dan Konfigurasi)

- **Nama**: Nabilla Natasya Putri
- **NIM**: 240160221029
- **Studi Kasus**: Sistem Informasi Absensi Organisasi/Mahasiswa

## Pembahasan 6 Soal Latihan Modul P12

1. **Endpoint `GET /absensi/:id` melempar `AppError` (`NOT_FOUND`)**
   - `absensiService.findById(id)` memeriksa hasil `prisma.absensi.findUnique({ where: { id } })`. Jika `null`, service langsung melempar `notFoundError("Data absensi dengan ID <id> tidak ditemukan")` dari `src/errors/app-error.ts`.
   - Express 5 menangkap rejection async dari controller dan meneruskannya ke `errorHandler`, menghasilkan status `404`, `code: "NOT_FOUND"`, `message`, dan `requestId`.

2. **Penambahan Kode Error `FORBIDDEN` (`403`)**
   - `KodeError` di `src/errors/app-error.ts` menyertakan `"FORBIDDEN"`, disertai factory `forbiddenError(message)` dengan status `403`.
   - Middleware `periksaRole` pada `src/middleware/auth.middleware.ts` memanggil `next(forbiddenError(...))` sehingga `errorHandler` menghasilkan format seragam dengan `code: "FORBIDDEN"`.

3. **Pengujian `LOG_LEVEL=warn` vs `LOG_LEVEL=debug`**
   - Logger pada `src/logger/logger.ts` memakai urutan prioritas `debug (10) < info (20) < warn (30) < error (40)`.
   - Saat `LOG_LEVEL=debug`, seluruh log (`debug`, `info`, `warn`, `error`) tercetak. Saat `LOG_LEVEL=warn`, log `debug` dan `info` disaring (tidak ditulis ke `stdout`), hanya `warn` dan `error` yang ditulis ke `stderr`.

4. **Redaksi Field Sensitif pada Konteks Log**
   - Menguji pemanggilan logger dengan `{ email: "nabilla@example.com", password: "RahasiaSuper123" }`.
   - Fungsi `redaksi()` mengenali kunci sensitif (`password`, `passwordhash`, `token`, `authorization`, `secret`, dll.) dan mengganti nilainya menjadi `"[REDACTED]"` sebelum serialisasi JSON.

5. **Mengapa `uncaughtException` Harus Mengakhiri Proses sedangkan `unhandledRejection` Tidak Selalu Langsung Mematikan (Secara Historis/Default vs Handler Eksplisit)**
   - Saat terjadi `uncaughtException`, eksekusi sinkron JavaScript terputus di tengah call stack yang tidak tertangkap `try/catch`; status memori internal aplikasi, lock, maupun state modul bisa berada dalam kondisi korup atau tidak konsisten, sehingga satu-satunya tindakan aman adalah mencatat log fatal lalu menghentikan proses (`process.exit(1)`) melalui graceful shutdown dan menyerahkan restart ke process manager.
   - Sementara pada `unhandledRejection`, kesalahan berasal dari `Promise` asinkron yang tidak memiliki `.catch()` atau `await` dalam `try/catch`; ia tidak selalu memutus call stack sinkron yang sedang berjalan di tempat lain, dan pada versi Node.js modern perilaku default `--unhandled-rejections=throw` menjadikannya fatal bila tidak ditangani. Dengan memasang listener `process.on("unhandledRejection", ...)`, aplikasi kita tetap dapat mencatat penyebabnya ke logger terstruktur lalu memicu `matikanRapi(..., 1)` secara terkontrol agar tidak ada operasi database yang menggantung.

6. **Contoh `env` Tidak Valid & Pesan Error Startup**
   - Jika `PORT=abc` diberikan saat startup, `muatKonfigurasi()` pada `src/config/env.ts` langsung melempar:
     `Error: Variabel lingkungan PORT tidak valid ("abc") — harus bilangan bulat positif (maks 65535)`
   - Aplikasi berhenti sebelum `app.listen()` berjalan (fail-fast).

## Cara Menjalankan Skrip Bukti Latihan
```bash
node --experimental-strip-types test-latihan-12.ts
```
