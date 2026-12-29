# Tugas Ketahanan Operasional — SI-VA

**Nama:** Marsya Nurdrianti  
**NIM:** 240160221022  
**Project:** Sistem Informasi Absensi Mahasiswa

## Lapisan ketahanan yang diterapkan

1. `AppError` (`src/errors.ts`) menjadi bentuk error aplikasi dengan `statusCode`, `code`, `message`, dan opsional `details`. Kode utama: `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `DATABASE_ERROR`, dan `INTERNAL_ERROR`.
2. `notFound` dan `errorHandler` (`src/middleware.ts`) dipasang setelah seluruh route. Error JSON tidak valid, error aplikasi, dan error tak terduga diproses terpusat. Detail internal tidak dikirim ke client.
3. Pemetaan Prisma: `P2002` → 409 `CONFLICT`; `P2025` → 404 `NOT_FOUND`; `P2003` → 400 `VALIDATION_ERROR`; kode Prisma lain yang dikenali → 500 `DATABASE_ERROR`.
4. Logger JSON terstruktur (`src/logger.ts`) mencatat timestamp, level, event, request ID, status, dan durasi. Field yang mengandung password, token, authorization, cookie, secret, atau API key disamarkan menjadi `[REDACTED]`.
5. Middleware request (`src/middleware.ts`) menetapkan `X-Request-Id` dan mencatat durasi request dalam milidetik. Request ID dari client diterima hanya jika formatnya aman; selain itu dibuat UUID baru.
6. Konfigurasi (`src/config.ts`) memvalidasi `PORT` (1–65535), `DATABASE_URL` (SQLite `file:`), dan `LOG_LEVEL` (`info`, `warn`, `error`, `silent`).
7. Server (`src/server.ts`) menangani `SIGINT` dan `SIGTERM`, menutup HTTP server, memutus Prisma, dan memiliki batas waktu shutdown 10 detik. Kegagalan proses fatal dicatat dan memicu penghentian terkendali.

## Menjalankan project

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma generate
npm run dev
```

Jalankan pada terminal terpisah. `prisma/migrations/` harus ikut commit; `.env`, `node_modules/`, file database lokal, dan client hasil generate tidak boleh di-commit.

## Uji jalur sukses dan kegagalan

Contoh jalur sukses:

```bash
curl -i http://localhost:3000/api/health
curl -i http://localhost:3000/api/absensi
```

Contoh jalur kegagalan:

```bash
curl -i http://localhost:3000/api/absensi/999999
curl -i http://localhost:3000/rute-tidak-ada
curl -i -H 'Content-Type: application/json' -d '{invalid' http://localhost:3000/api/absensi
```

Pastikan respons kegagalan memiliki `success: false`, `code`, `message`, dan `requestId`; header `X-Request-Id` juga harus ada. Catat hasil nyata dari terminal dan log server di bawah ini sebelum membuat Pull Request.

| Skenario | Status yang diharapkan | Kode | Bukti log |
|---|---:|---|---|
| `GET /api/health` saat DB aktif | 200 | — | `http.request`, status 200 |
| `GET /api/absensi/999999` | 404 | `NOT_FOUND` | `http.error` bila error dilempar ke handler; request tetap tercatat |
| Endpoint tidak terdaftar | 404 | `NOT_FOUND` | `http.error` dan `http.request` |
| JSON tidak valid | 400 | `VALIDATION_ERROR` | `http.error` dan `http.request` |
| Duplikasi constraint Prisma (jika constraint tersedia) | 409 | `CONFLICT` | `http.error` dengan `prismaCode: P2002` |

**Catatan:** tabel di atas berisi ekspektasi pengujian, bukan klaim bahwa pengujian sudah dijalankan. Isi bukti log dan status aktual setelah menjalankan project pada komputer sendiri. Pada controller, validasi input yang dilakukan langsung menghasilkan `VALIDATION_ERROR`; error yang dilempar service diteruskan ke error handler terpusat.

## Uji redaksi logger

Pemanggilan logger internal yang membawa `password`, `token`, atau `authorization` seharusnya menampilkan `[REDACTED]`, bukan nilai aslinya. Jangan pernah mencatat seluruh header, body, atau objek user secara mentah.

## Uji environment dan shutdown

- Ubah `PORT=abc`, lalu jalankan server: proses harus gagal saat validasi konfigurasi dengan pesan yang jelas.
- Set `LOG_LEVEL=warn`: log event info tidak ditampilkan; warning dan error tetap ditampilkan.
- Jalankan server lalu tekan `Ctrl+C`: log `server.shutdown.started` dan `server.shutdown.completed` diharapkan muncul.

## Checklist sebelum push

- [ ] `npm install` berhasil.
- [ ] `npx prisma migrate dev` berhasil.
- [ ] `npx prisma generate` berhasil.
- [ ] Jalur sukses dan kegagalan diuji dan hasil aktual dicatat.
- [ ] `node_modules/`, `.env`, `prisma/dev.db`, dan `generated/` tidak ikut commit.
- [ ] `prisma/migrations/` tetap ikut commit.
- [ ] Commit dan push ke branch NIM, lalu buat Pull Request.
