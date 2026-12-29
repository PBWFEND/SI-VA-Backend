# LATIHAN INDIVIDU — PERTEMUAN 12
## Error Handling, Logging, dan Konfigurasi

### Identitas Mahasiswa
- **Nama:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Materi:** Error Handling, Logging, dan Konfigurasi
- **Folder:** `Marsya-Nurdrianti-240160221022/pertemuan-12/latihan-individu/`

---

## 1. Tujuan dan Hubungan dengan Mini Project Absensi

Latihan ini mengimplementasikan dan menguji enam butir materi resmi Pertemuan 12 (error handling terpusat, `NOT_FOUND`, `FORBIDDEN`, hierarki `LOG_LEVEL`, redaksi data sensitif, perbedaan `uncaughtException` & `unhandledRejection`, serta validasi environment saat startup).

> **Catatan Domain:** Contoh pada modul dosen menggunakan domain buku (`GET /api/buku/:id`). Agar tidak merusak atau mengganti domain aplikasi utama Marsya (**Sistem Informasi Absensi Mahasiswa** di `pertemuan-12/tugas/`), latihan ini dibuat sebagai **contoh terisolasi berbasis Node.js built-in** (tanpa dependency eksternal) di folder `pertemuan-12/latihan-individu/`. Penerapan ketahanan operasional pada domain absensi tetap berada di `pertemuan-12/tugas/`.

---

## 2. Implementasi dan File yang Diubah/Ditambahkan

| File | Peran |
|---|---|
| `package.json` | Script `start` dan `test` menggunakan `node --experimental-strip-types` (Node.js >= 22, tanpa paket eksternal) |
| `src/errors/app-error.ts` | `AppError`, tipe `KodeError` (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`), serta helper `validationError`, `unauthorizedError`, `forbiddenError`, `notFoundError`, `conflictError` |
| `src/logger.ts` | Logger JSON terstruktur dengan hierarki `LOG_LEVEL` (`debug < info < warn < error < silent`) dan redaksi rekursif untuk field sensitif (`password`, `token`, `authorization`, `cookie`, `secret`, `apiKey` → `[REDACTED]`) |
| `src/config.ts` | Validasi `PORT` (bilangan bulat `1–65535`) dan `LOG_LEVEL` dengan pesan error jelas sebelum server dibuka |
| `src/server.ts` | Server HTTP terisolasi dengan `GET /api/buku/:id`, `GET /api/admin`, `GET /health`, header `X-Request-Id`, `durationMs`, error handler terpusat, serta handler `SIGINT`, `SIGTERM`, `uncaughtException`, dan `unhandledRejection` |
| `test-latihan-12.ts` | Suite pengujian otomatis untuk butir 1, 2, 3, 4, dan 6 |
| `README.md` | Dokumentasi tujuan, implementasi, perintah, hasil pengujian aktual, dan kesimpulan |

---

## 3. Penjelasan `uncaughtException` dan `unhandledRejection` (Butir 5)

| Kejadian | Penyebab | Perlakuan |
|---|---|---|
| `uncaughtException` | Exception sinkron tidak tertangani hingga mencapai event loop. | Catat log error, lakukan cleanup/shutdown terkendali, lalu hentikan proses karena state internal aplikasi mungkin tidak konsisten. |
| `unhandledRejection` | Promise ditolak tanpa handler `.catch()` atau `try/catch`. | Catat log error dan evaluasi penyebabnya. Pada proses produksi/fatal, lakukan shutdown terkendali agar aplikasi tidak berjalan dalam kondisi tidak menentu. |

Pada `src/server.ts`, kedua event tersebut dicatat melalui `logger.error` lalu memicu `shutdown(...)` agar server HTTP ditutup dengan rapi.

---

## 4. Perintah Menjalankan

Dari folder `Marsya-Nurdrianti-240160221022/pertemuan-12/latihan-individu`:

```powershell
# Menjalankan seluruh pengujian otomatis
npm test
# atau langsung:
node --experimental-strip-types --test test-latihan-12.ts

# Menjalankan server latihan secara manual (default port 3012)
npm start

# Uji environment salah
$env:PORT="abc"
node --experimental-strip-types src/server.ts
```

---

## 5. Hasil Pengujian Aktual

Perintah yang dijalankan pada `2026-12-29` dengan Node.js `v24.15.0`:

```text
node --experimental-strip-types --test test-latihan-12.ts
```

Ringkasan output aktual:

```text
✔ 1a. GET /api/buku/1 mengembalikan 200 dengan detail buku dan X-Request-Id (28.3344ms)
✔ 1b. GET /api/buku/abc mengembalikan 400 VALIDATION_ERROR (3.9035ms)
✔ 1c. GET /api/buku/999999 mengembalikan 404 NOT_FOUND via AppError (2.3974ms)
✔ 2. forbiddenError dan GET /api/admin menolak role MAHASISWA dengan 403 FORBIDDEN (5.7767ms)
✔ 3. LOG_LEVEL=debug menampilkan debug/info/warn/error; LOG_LEVEL=warn hanya warn/error (0.4062ms)
✔ 4. Logger menyamarkan password, token, authorization menjadi [REDACTED] (0.2014ms)
✔ 6. PORT=abc gagal saat validasi konfigurasi startup dengan pesan jelas (529.8838ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 889.9594
```

| No. | Butir Latihan | Hasil Aktual | Status |
|---|---|---|---|
| 1 | `GET /api/buku/:id` + `AppError NOT_FOUND` | `200`, `400 VALIDATION_ERROR`, dan `404 NOT_FOUND` terverifikasi dengan `X-Request-Id` | **PASS** |
| 2 | Kode error `FORBIDDEN` + fungsi `forbiddenError()` | `401` tanpa token, `403 FORBIDDEN` untuk `token-mahasiswa-latihan`, `200` untuk `token-admin-latihan` | **PASS** |
| 3 | Perbandingan `LOG_LEVEL=debug` vs `warn` | `debug` mengeluarkan 4 level; `warn` hanya mengeluarkan `warn` & `error` (2 baris) | **PASS** |
| 4 | Redaksi `password` → `[REDACTED]` | `password`, `token`, dan `headers.authorization` disamarkan menjadi `[REDACTED]` | **PASS** |
| 5 | `uncaughtException` & `unhandledRejection` | Didokumentasikan secara konsep dan dipasang handler-nya di `src/server.ts` | **PASS** |
| 6 | Environment salah (`PORT=abc`) | Subprocess `src/server.ts` keluar dengan exit code non-0 dan pesan validasi `PORT` | **PASS** |

**Keterbatasan:** graceful shutdown (`SIGINT`/`SIGTERM`) sudah diimplementasikan di `src/server.ts`, namun belum diuji melalui pengiriman sinyal OS otomatis dalam script Windows PowerShell ini.

---

## 6. Kesimpulan

Seluruh enam butir latihan individu Pertemuan 12 telah tersedia dalam bentuk implementasi yang dapat dijalankan secara terisolasi tanpa mengganggu domain Sistem Informasi Absensi Mahasiswa pada `pertemuan-12/tugas/`. Pengujian otomatis `test-latihan-12.ts` lulus **7/7** pada Node.js `v24.15.0`.
