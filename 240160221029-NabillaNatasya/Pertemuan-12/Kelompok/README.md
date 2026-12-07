# Aktivitas Kelompok — Pertemuan 12 (Error Handling, Logging, dan Konfigurasi)

**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Domain Studi Kasus:** Sistem Informasi Absensi Organisasi/Mahasiswa  

## Anggota Kelompok 1

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Peta Kegagalan Endpoint Sistem Absensi

Setiap endpoint dirancang agar membedakan **kesalahan operasional** (input client salah, token tidak sah, role tidak diizinkan, data tidak ditemukan, konflik data unik) dari **kesalahan pemrograman / internal server** (`500 INTERNAL`), selalu membawa header & field `requestId` untuk korelasi log, serta **tidak pernah membocorkan stack trace maupun data sensitif (`password`, `token`, `secret`)**.

| No | Endpoint & Method | Skenario Kegagalan | HTTP Status | `code` Error | Kategori | Isi Log Server (JSON) |
|----|-------------------|--------------------|-------------|--------------|----------|------------------------|
| 1 | `POST /auth/register` | Body bukan JSON valid / format email/password salah / client mengirim `role` | `400` | `VALIDATION_ERROR` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `path`, `statusCode: 400`, `code: "VALIDATION_ERROR"` |
| 2 | `POST /auth/register` | Email atau NIM sudah terdaftar (Prisma `P2002`) | `409` | `CONFLICT` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "CONFLICT"` (tanpa menyimpan `password` asli) |
| 3 | `POST /auth/login` | Email tidak ditemukan atau password salah | `401` | `UNAUTHORIZED` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "UNAUTHORIZED"`, field `password` bila masuk konteks otomatis menjadi `"[REDACTED]"` |
| 4 | `GET /protected/pengguna` | Token valid milik role `mahasiswa`, bukan `admin`/`dosen` | `403` | `FORBIDDEN` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "FORBIDDEN"` |
| 5 | `GET /absensi` | Header `Authorization: Bearer ...` tidak ada / kedaluwarsa / rusak | `401` | `UNAUTHORIZED` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "UNAUTHORIZED"` |
| 6 | `GET /absensi?status=Libur` | Query parameter tidak sesuai whitelist/format | `400` | `VALIDATION_ERROR` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "VALIDATION_ERROR"` |
| 7 | `GET /absensi/:id` | Parameter `:id` bukan angka bulat positif (`abc`, `-1`) | `400` | `VALIDATION_ERROR` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "VALIDATION_ERROR"` |
| 8 | `GET /absensi/:id` | ID valid tetapi data absensi tidak ditemukan | `404` | `NOT_FOUND` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "NOT_FOUND"` |
| 9 | `POST /absensi` | Body JSON melebihi batas `100kb` (`entity.too.large`) | `413` | `VALIDATION_ERROR` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `statusCode: 413` |
| 10 | `PATCH /absensi/:id` | Role `mahasiswa` mencoba mengubah status absensi | `403` | `FORBIDDEN` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "FORBIDDEN"` |
| 11 | `DELETE /absensi/:id` | ID tidak ditemukan di DB (`NotFoundError` / Prisma `P2025`) | `404` | `NOT_FOUND` | Client (Operasional) | `tingkat: "warn"`, `requestId`, `code: "NOT_FOUND"` |
| 12 | `GET /api/health` / Semua Endpoint | Koneksi database gagal atau bug tak terduga (programming error) | `500` | `INTERNAL` | Server (Tak Terduga) | `tingkat: "error"`, `requestId`, `errName`, `errMessage`, `stack` (hanya di `stderr` server, **tidak dikirim ke client**) |

---

## Ringkasan Prinsip Ketahanan yang Disepakati Kelompok
1. **Satu format respons error konsisten**: `{ success: false, code, message, details?, requestId }`.
2. **Korelasi `X-Request-Id`**: Header respons dan field JSON error memiliki `requestId` yang sama dengan field `requestId` pada log JSON terstruktur.
3. **Fail-fast konfigurasi**: Aplikasi gagal menyala sebelum `app.listen()` jika `PORT`, `DATABASE_URL`, atau `JWT_SECRET` tidak valid/kosong.
4. **Redaksi otomatis**: Setiap field bernama `password`, `passwordHash`, `token`, `authorization`, `secret` selalu disamarkan menjadi `"[REDACTED]"`.
5. **Graceful shutdown**: Menangani `SIGINT`/`SIGTERM` dengan menutup HTTP server dan `prisma.$disconnect()` sebelum proses berakhir.
