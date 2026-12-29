# PANDUAN PENGUJIAN POSTMAN & PENGUJIAN TERKONTROL — PERTEMUAN 12

Koleksi Postman tersedia pada file:
`postman/pertemuan-12-absensi-ketahanan.postman_collection.json`

Gunakan `baseUrl = http://localhost:3012` (atau sesuai `PORT` pada `.env`). Pastikan server dijalankan terlebih dahulu dengan `npm start`.

## Cakupan 13 Skenario Pengujian Pertemuan 12

| No | Skenario | Metode Pengujian | Keterangan & Status |
|---:|---|---|---|
| 1 | Request berhasil (`GET /health`, `GET /absensi`, `GET /api/absensi/:id`, `POST`, `PATCH`, `DELETE`) | Postman + `npm test` (#1) | **Terverifikasi** (`200`, `201`, `204`) |
| 2 | Data absensi tidak ditemukan (`GET /api/absensi/999999`) | Postman + `npm test` (#2) | **Terverifikasi** (`404 NOT_FOUND`) |
| 3 | Data atau input tidak valid (`GET /api/absensi/abc`, body/JSON tidak valid) | Postman + `npm test` (#3) | **Terverifikasi** (`400 VALIDATION_ERROR`) |
| 4 | Error `FORBIDDEN` (`403 FORBIDDEN`) | Pengujian terkontrol `npm test` (#4) | **Terverifikasi** (project absensi Tugas 5 tidak memiliki modul auth/role, sehingga diuji dengan Express test app yang memanggil `AppError.forbidden` + `errorHandler` asli) |
| 5 | Prisma `P2002` (`409 CONFLICT`) | Pengujian terkontrol `npm test` (#5) | **Terverifikasi** (constraint `@unique` pada skema hanya ada di `Anggota.nim` sedangkan Tugas 5 hanya mengekspos endpoint `/absensi`, sehingga `P2002` dipicu nyata di SQLite pada `tests/ketahanan.test.ts` lalu dibersihkan kembali) |
| 6 | Prisma `P2025` (`404 NOT_FOUND`) | Postman (`PATCH`/`DELETE /absensi/999999`) + `npm test` (#5) | **Terverifikasi** (`404 NOT_FOUND`) |
| 7 | Request ID muncul pada response header (`X-Request-Id`) | Postman + `npm test` (#1, #2, #7) | **Terverifikasi** (UUID v4 di setiap respons dan cocok dengan `requestId` di body/log) |
| 8 | Log mencatat durasi request (`durationMs`) | Server stdout JSON log + `npm test` (#7) | **Terverifikasi** (`durationMs` bertipe angka dalam milidetik) |
| 9 | Password disamarkan pada log (`[REDACTED]`) | Pengujian terkontrol `npm test` (#8) | **Terverifikasi** (`password`, `token`, `authorization`, `accessToken`, `refreshToken` menjadi `"[REDACTED]"`) |
| 10 | `LOG_LEVEL=warn` | Live server probe + `npm test` (#7) | **Terverifikasi** (log `debug` & `info` disaring, hanya `warn` & `error` yang keluar) |
| 11 | `LOG_LEVEL=debug` | Live server probe + `npm test` (#7) | **Terverifikasi** (seluruh level `debug`, `info`, `warn`, `error` tampil) |
| 12 | Environment tidak valid (`PORT`, `DATABASE_URL`, `LOG_LEVEL`, `NODE_ENV`) | Pengujian terkontrol child process `npm test` (#10) | **Terverifikasi** (startup gagal dengan exit code `1` tanpa membocorkan nilai rahasia) |
| 13 | Graceful shutdown (`SIGINT` / `SIGTERM`) & `uncaughtException` | Pengujian terkontrol lifecycle `npm test` (#9) | **Terverifikasi** (`server.close()` + `prisma.$disconnect()` + timeout paksa) |
