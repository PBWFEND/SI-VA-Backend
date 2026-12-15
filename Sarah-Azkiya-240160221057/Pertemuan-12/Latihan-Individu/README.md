# Latihan Individu — Error Handling, Logging, dan Konfigurasi (Pertemuan 12)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Penyelesaian 6 Poin Latihan (§17)

1. **Endpoint `GET /api/buku/:id` memakai `AppError` `NOT_FOUND`:**
   Diimplementasikan di [`../Tugas-Ketahanan-Operasional/src/service/buku.service.ts`](../Tugas-Ketahanan-Operasional/src/service/buku.service.ts). Meminta `GET /api/buku/999999` menghasilkan HTTP `404` dengan `"code": "NOT_FOUND"`.
2. **Penambahan kode error `FORBIDDEN` dan pemetaan pada error handler:**
   Didefinisikan pada `KodeError` dan helper `forbiddenError` di [`app-error.ts`](../Tugas-Ketahanan-Operasional/src/errors/app-error.ts), serta dipetakan melalui `petakanError` di [`error-handler.ts`](../Tugas-Ketahanan-Operasional/src/errors/error-handler.ts) menjadi status `403`.
3. **Perbedaan `LOG_LEVEL=warn` dan `LOG_LEVEL=debug`:**
   Berdasarkan bobot level (`debug: 10`, `info: 20`, `warn: 30`, `error: 40`), saat `LOG_LEVEL=warn`, seluruh baris log dengan tingkat `debug` dan `info` (termasuk log akses normal `request selesai`) disaring dan tidak ditulis ke `stdout`; hanya `warn` (`4xx`) dan `error` (`5xx`) yang ditulis ke `stderr`.
4. **Redaksi konteks log berisi field `password`:**
   Fungsi `redaksi()` di [`logger.ts`](../Tugas-Ketahanan-Operasional/src/logger/logger.ts) mengganti setiap nilai pada kunci sensitif (`password`, `passwordHash`, `token`, `authorization`, `jwtSecret`, `secret`, `cookie`) menjadi `"[REDACTED]"` secara rekursif sebelum diserialisasi ke JSON.
5. **Mengapa `uncaughtException` sebaiknya menghentikan proses, sedangkan `unhandledRejection` tidak selalu:**
   `uncaughtException` menandakan kondisi eksekusi sinkron/event-loop sudah mengalami exception yang tidak tertangani di titik tak terduga sehingga *state* aplikasi, memori, atau resource bisa berada dalam keadaan korup/tidak konsisten — melanjutkan proses sangat berisiko sehingga wajib dicatat, koneksi ditutup, dan proses dihentikan (`process.exit(1)`) agar orchestrator me-restart instance bersih. Sebaliknya, `unhandledRejection` terjadi pada *Promise* asinkron yang tidak memiliki `.catch()`, yang sering terisolasi pada satu request tertentu tanpa merusak *state* global proses; namun tetap wajib dicatat (`logger.error`) untuk ditelusuri dan diperbaiki.
6. **Contoh nilai environment salah saat startup (`PORT=abc`):**
   Saat dijalankan dengan `PORT=abc`, modul konfigurasi melempar error sebelum port dibuka:
   ```text
   Error: Konfigurasi PORT harus bilangan bulat positif 1-65535, diterima "abc"
   ```
   Proses langsung berhenti dengan exit code `1`.

---

## Hasil Eksekusi Aktual (`node --experimental-strip-types latihan-p12.ts`)

```text
[PASS] 1. GET /api/buku/999999 mengembalikan status 404 & code NOT_FOUND
[PASS] 2. AppError FORBIDDEN dipetakan ke status 403 & code FORBIDDEN
[PASS] 3. LOG_LEVEL=warn menyembunyikan log 'debug' dan 'info' (hanya warn & error)
[PASS] 4. Field password dalam konteks log ter-redaksi menjadi [REDACTED]
[PASS] 6. Nilai environment invalid tertangkap saat startup: Konfigurasi PORT harus bilangan bulat positif 1-65535, diterima "abc"
```
