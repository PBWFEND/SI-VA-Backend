# Latihan Individu — Pertemuan 12
## Error Handling, Logging, dan Konfigurasi

**Nama Mahasiswa:** Khoirunnisa Sholeha  
**NIM:** 240160221018  
**Kelas:** SI-VA  
**Studi Kasus:** Sistem Informasi Absensi Organisasi

---

## 1. Tujuan Latihan

Membuktikan penanganan error operasional melalui `AppError` (`NOT_FOUND` dan `FORBIDDEN` via HTTP nyata), memverifikasi penyaringan tingkat log (`LOG_LEVEL=warn` vs `debug`), memastikan redaksi otomatis kunci sensitif (`password` → `[REDACTED]`) pada JSON log, memvalidasi kegagalan startup saat environment `PORT` tidak valid, serta memahami perbedaan `uncaughtException` dan `unhandledRejection`.

---

## 2. Ringkasan Instruksi Asli Dosen (`12-Pertemuan-12.md` Bagian 17)

1. Tambahkan endpoint `GET /:id` yang memakai `AppError` `NOT_FOUND` dan buktikan status `404`-nya.
2. Tambahkan kode error baru `FORBIDDEN` beserta factory-nya, lalu petakan pada error handler (`403`).
3. Uji `LOG_LEVEL=warn` dan catat baris log yang hilang dibandingkan `LOG_LEVEL=debug`.
4. Catat konteks log yang memuat field `password` dan pastikan nilainya tertulis `"[REDACTED]"`.
5. Jelaskan mengapa `uncaughtException` sebaiknya menghentikan proses, sedangkan `unhandledRejection` tidak selalu.
6. Tuliskan satu contoh nilai environment yang salah dan tunjukkan pesan startup aktualnya.
7. *(Pendukung)* Jawab Kuis Formatif Bagian 19.

---

## 3. Implementasi yang Dilakukan

- **Kelas `AppError` & Mapping (`app-error.ts`, `error-handler.ts`):** Menyediakan factory `notFoundError()` (`404 NOT_FOUND`) dan `forbiddenError()` (`403 FORBIDDEN`), serta meneruskannya melalui `errorHandler` dengan `requestId` konsisten.
- **Pengujian HTTP `404` & `403` (`tests/p12.test.ts`):**
  - `GET /anggota/AGT999` → HTTP `404`, `code: "NOT_FOUND"`.
  - `GET /pengguna` memakai token role `anggota` → HTTP `403`, `code: "FORBIDDEN"`, `requestId == X-Request-Id`.
- **Logger JSON & Redaksi (`src/logger/logger.ts`):** Fungsi `redaksi()` menyamarkan `password`, `passwordHash`, `authorization`, `token`, dll. menjadi `"[REDACTED]"`; `LOG_LEVEL` menyaring kejadian berbobot lebih rendah sebelum ditulis ke `stdout`/`stderr`.

---

## 4. Lokasi File Implementasi

- `AppError` & Factory: [app-error.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-12/Tugas-Ketahanan-Operasional/src/errors/app-error.ts)
- Error Handler Terpusat: [error-handler.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-12/Tugas-Ketahanan-Operasional/src/errors/error-handler.ts)
- Structured JSON Logger & Redaksi: [logger.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-12/Tugas-Ketahanan-Operasional/src/logger/logger.ts)
- Validasi Environment Fail-Fast: [env.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-12/Tugas-Ketahanan-Operasional/src/config/env.ts)
- Test Suite Otomatis: [p12.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-12/Tugas-Ketahanan-Operasional/tests/p12.test.ts)

---

## 5. Cara Menjalankan Pengujian

```powershell
cd D:\Khoirunnisa\SI-VA-Backend\KhoirunnisaSholeha_240160221018\Pertemuan-12\Tugas-Ketahanan-Operasional
npm run typecheck
npm test
```

---

## 6. Bukti Output Aktual

### A. Output `npm run typecheck` dan `npm test` (Termasuk HTTP `403 FORBIDDEN` & `404 NOT_FOUND`)

```text
> pertemuan-12-ketahanan-operasional-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-12-ketahanan-operasional-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 12 - Kelas AppError & Validasi Konfigurasi Environment
  ✔ AppError dan factory (termasuk forbiddenError) membawa statusCode, code, details, dan isOperational (243.834ms)
  ✔ bacaKonfigurasi mengumpulkan seluruh error env sekaligus dalam KonfigurasiError & Object.freeze (7.5377ms)
✔ Pertemuan 12 - Kelas AppError & Validasi Konfigurasi Environment (266.0026ms)
▶ Pertemuan 12 - Structured JSON Logger & Redaksi Informasi Sensitif
  ✔ redaksi menyamarkan field sensitif dan LOG_LEVEL=warn menyaring debug/info (6.312ms)
✔ Pertemuan 12 - Structured JSON Logger & Redaksi Informasi Sensitif (6.7366ms)
▶ Pertemuan 12 - Error Handler Terpusat, Pemetaan Prisma, & Korelasi X-Request-Id
  ✔ mengembalikan format error konsisten dengan code, requestId == X-Request-Id, dan pemetaan Prisma/body parser (1291.9977ms)
✔ Pertemuan 12 - Error Handler Terpusat, Pemetaan Prisma, & Korelasi X-Request-Id (1292.592ms)
ℹ tests 4
ℹ suites 3
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 4613.3063
```

### B. Output Log JSON: Redaksi `password` & Perbandingan `LOG_LEVEL=debug` vs `LOG_LEVEL=warn`

```text
=== WITH LOG_LEVEL=debug ===
{"waktu":"2026-12-21T14:10:12.525Z","tingkat":"debug","pesan":"detail query debug","step":1}
{"waktu":"2026-12-21T14:10:12.527Z","tingkat":"info","pesan":"uji redaksi","email":"khoirunnisa@organisasi.test","password":"[REDACTED]"}
{"waktu":"2026-12-21T14:10:12.527Z","tingkat":"warn","pesan":"penolakan operasional","code":"FORBIDDEN","requestId":"req-demo-123"}

=== WITH LOG_LEVEL=warn ===
{"waktu":"2026-12-21T14:10:12.528Z","tingkat":"warn","pesan":"penolakan operasional tetap tampil","password":"[REDACTED]","requestId":"req-demo-456"}
```

Terlihat bahwa saat `LOG_LEVEL=warn`, log bertingkat `debug` dan `info` tersaring (tidak muncul), sementara field `password` otomatis tertulis `"[REDACTED]"`.

### C. Output Subprocess Environment Tidak Valid (`PORT=abc`)

```text
{"waktu":"2026-12-21T14:10:15.462Z","tingkat":"error","pesan":"Konfigurasi environment tidak valid:\n- PORT harus berupa bilangan bulat positif, diterima \"abc\""}
invalid_port_exit=1
```

---

## 7. Penjelasan Hasil (`uncaughtException` vs `unhandledRejection`)

- **`uncaughtException`:** Menandakan terjadi exception sinkron/tak tertangkap yang membuat status internal memori dan stack Node.js tidak lagi dapat dipastikan konsisten. Oleh karena itu `server.ts` langsung memanggil `tutupDenganAman("uncaughtException", 1)` agar proses berhenti bersih dan dapat dimulai ulang oleh orchestrator.
- **`unhandledRejection`:** Berasal dari Promise asinkron yang tidak memiliki `.catch()`. Meskipun berbahaya bila diabaikan, konteks state global sering kali masih utuh, sehingga pada aplikasi ini dicatat melalui `logger.error("unhandledRejection terdeteksi", ...)` agar akar masalah terlihat segera pada log.

---

## 8. Kesimpulan

Seluruh 6 butir Latihan Individu Pertemuan 12 terbukti terimplementasi dan berjalan sesuai pengujian nyata (`4/4` test lulus, HTTP `403` & `404` terbukti, JSON `[REDACTED]` terbukti, `LOG_LEVEL=warn` vs `debug` terbukti, dan startup fail-fast `PORT=abc` exit `1` terbukti).  
**Status Latihan Individu Pertemuan 12:** **PASS**.

---

## Lampiran: Jawaban Kuis Formatif

1. **Express 5 async error:** Express 5 otomatis menangkap rejected Promise pada handler `async` dan meneruskannya ke error handler middleware.
2. **Operasional vs Pemrograman:** Error operasional (`4xx`) ditangani dengan pesan aman untuk client; error pemrograman (`5xx`) dicatat lengkap di log dan hanya mengembalikan pesan umum ke client.
3. **Status HTTP berbeda:** Client perlu membedakan permintaan salah (`4xx`) dari kegagalan internal server (`5xx`).
4. **Kode error vs pesan error:** `code` menjadi kontrak mesin yang stabil; `message` dapat disesuaikan untuk keterbacaan manusia.
5. **Log JSON per baris:** Mudah diindeks dan difilter oleh sistem pengumpul log.
6. **Validasi env saat start:** Mendeteksi kesalahan konfigurasi sebelum instance menerima trafik.
7. **Manfaat `X-Request-Id`:** Menghubungkan laporan error client langsung dengan log server terkait.
8. **Menutup koneksi DB saat shutdown:** Mencegah query terpotong dan kebocoran/kerusakan file SQLite.
