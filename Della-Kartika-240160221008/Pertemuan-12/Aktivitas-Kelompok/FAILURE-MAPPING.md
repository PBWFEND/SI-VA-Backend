# AKTIVITAS KELOMPOK — FAILURE MAPPING
## Pertemuan 12: Error Handling, Logging, dan Konfigurasi

### Identitas Kelompok
- **Kelompok:** Kelompok 1
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Studi Kasus:** Sistem Informasi Absensi Organisasi (Resource: `absensi`)
- **Anggota Kelompok:**
  1. Della Kartika
  2. Nadya Zahra Aulia
  3. Rico Muhammad F
  4. Nabilla Natasya Putri

---

## Pemetaan Potensi Kegagalan Endpoint API Absensi

Tabel berikut memetakan potensi kegagalan berdasarkan endpoint yang **benar-benar tersedia** dalam project backend `Pertemuan-12/Tugas-Ketahanan-Operasional/` (mengacu pada project absensi Tugas 5 Pertemuan 7 dan penambahan endpoint `GET /api/absensi/:id` pada Latihan 1 serta operational check `GET /health`).

| No | Endpoint | Potensi Kegagalan | HTTP Status | Error Code | Konteks Log |
|---:|---|---|---:|---|---|
| 1 | `GET /health` | Kegagalan internal middleware atau server sedang dalam proses shutdown | 500 | `INTERNAL_SERVER_ERROR` | `requestId`, `method`, `url`, `statusCode`, `durationMs`, `environment`, `rawError` (internal only) |
| 2 | `GET /absensi` dan `GET /api/absensi` | Koneksi SQLite terputus, file database terkunci/hilang, atau error internal Prisma client | 500 | `INTERNAL_SERVER_ERROR` | `requestId`, `method`, `url`, `statusCode`, `durationMs`, `code`, `isOperational: false`, `rawError` (ter-redact) |
| 3 | `GET /absensi/:id` dan `GET /api/absensi/:id` | **(Client)** Parameter `:id` bukan bilangan bulat positif (misal `/abc`, `/0`, `/-5`) | 400 | `VALIDATION_ERROR` | `requestId`, `method`, `url`, `statusCode: 400`, `code`, `isOperational: true`, `durationMs` |
| 4 | `GET /absensi/:id` dan `GET /api/absensi/:id` | **(Client)** Data absensi dengan ID yang diminta tidak ditemukan di database | 404 | `NOT_FOUND` | `requestId`, `method`, `url`, `statusCode: 404`, `code`, `details.id`, `isOperational: true`, `durationMs` |
| 5 | `GET /absensi/:id` dan `GET /api/absensi/:id` | **(Server)** Kegagalan query/koneksi database saat membaca detail record | 500 | `INTERNAL_SERVER_ERROR` | `requestId`, `method`, `url`, `statusCode: 500`, `code`, `isOperational: false`, `rawError` |
| 6 | `POST /absensi` dan `POST /api/absensi` | **(Client)** Format JSON pada request body rusak (*malformed JSON*) | 400 | `VALIDATION_ERROR` | `requestId`, `method`, `url`, `statusCode: 400`, `code`, `isOperational: true`, `durationMs` |
| 7 | `POST /absensi` dan `POST /api/absensi` | **(Client)** Body kosong, tipe data salah, `tanggal` tidak valid, atau `status` di luar `["Hadir", "Izin", "Sakit", "Alpa"]` | 400 | `VALIDATION_ERROR` | `requestId`, `method`, `url`, `statusCode: 400`, `code`, `details`, `isOperational: true`, `durationMs` |
| 8 | `POST /absensi` dan `POST /api/absensi` | **(Client - Prisma P2003)** `anggotaId` valid secara tipe angka, tetapi belum terdaftar di tabel `anggota` (pelanggaran foreign key) | 400 | `VALIDATION_ERROR` | `requestId`, `method`, `url`, `statusCode: 400`, `code`, `isOperational: true`, `durationMs` |
| 9 | `POST /absensi` dan `POST /api/absensi` | **(Client/Data - Prisma P2002)** Pelanggaran unique constraint apabila terjadi duplikasi kunci unik di lapisan Prisma | 409 | `CONFLICT` | `requestId`, `method`, `url`, `statusCode: 409`, `code`, `details.field`, `isOperational: true`, `durationMs` |
| 10 | `POST /absensi` dan `POST /api/absensi` | **(Server)** Kegagalan penyimpanan ke SQLite atau error internal tak terduga | 500 | `INTERNAL_SERVER_ERROR` | `requestId`, `method`, `url`, `statusCode: 500`, `code`, `isOperational: false`, `rawError` |
| 11 | `PATCH /absensi/:id` dan `PATCH /api/absensi/:id` | **(Client)** Parameter `:id` tidak valid, body kosong (`{}`), atau field perubahan tidak valid | 400 | `VALIDATION_ERROR` | `requestId`, `method`, `url`, `statusCode: 400`, `code`, `isOperational: true`, `durationMs` |
| 12 | `PATCH /absensi/:id` dan `PATCH /api/absensi/:id` | **(Client - Prisma P2003)** Perubahan `anggotaId` mengarah ke anggota yang tidak ada | 400 | `VALIDATION_ERROR` | `requestId`, `method`, `url`, `statusCode: 400`, `code`, `isOperational: true`, `durationMs` |
| 13 | `PATCH /absensi/:id` dan `PATCH /api/absensi/:id` | **(Client - Prisma P2025)** Data absensi dengan `:id` tersebut tidak ada saat proses `prisma.absensi.update` | 404 | `NOT_FOUND` | `requestId`, `method`, `url`, `statusCode: 404`, `code`, `isOperational: true`, `durationMs` |
| 14 | `PATCH /absensi/:id` dan `PATCH /api/absensi/:id` | **(Server)** Kegagalan transaksi atau database error internal | 500 | `INTERNAL_SERVER_ERROR` | `requestId`, `method`, `url`, `statusCode: 500`, `code`, `isOperational: false`, `rawError` |
| 15 | `DELETE /absensi/:id` dan `DELETE /api/absensi/:id` | **(Client)** Parameter `:id` bukan bilangan bulat positif | 400 | `VALIDATION_ERROR` | `requestId`, `method`, `url`, `statusCode: 400`, `code`, `isOperational: true`, `durationMs` |
| 16 | `DELETE /absensi/:id` dan `DELETE /api/absensi/:id` | **(Client - Prisma P2025)** Data absensi dengan `:id` tidak ditemukan saat `prisma.absensi.delete` | 404 | `NOT_FOUND` | `requestId`, `method`, `url`, `statusCode: 404`, `code`, `isOperational: true`, `durationMs` |
| 17 | `DELETE /absensi/:id` dan `DELETE /api/absensi/:id` | **(Server)** Database lock atau kegagalan I/O saat menghapus record | 500 | `INTERNAL_SERVER_ERROR` | `requestId`, `method`, `url`, `statusCode: 500`, `code`, `isOperational: false`, `rawError` |
| 18 | Route tidak dikenal (`ALL /*`) | **(Client)** Pengguna mengakses URL/method yang tidak tersedia di server | 404 | `NOT_FOUND` | `requestId`, `method`, `url`, `statusCode: 404`, `code`, `isOperational: true`, `durationMs` |

---

## Klasifikasi Kesalahan Client vs Server

1. **Kesalahan Client (`4xx`, `isOperational: true`)**:
   - Disebabkan input atau permintaan pengguna yang tidak sesuai aturan (`VALIDATION_ERROR` 400, `NOT_FOUND` 404, `CONFLICT` 409, `FORBIDDEN` 403).
   - Dicatat sebagai level `warn` di log agar tim dapat memantau pola salah input/scan endpoint tanpa membanjiri alert error server.
2. **Kesalahan Server (`5xx`, `isOperational: false`)**:
   - Disebabkan kegagalan infrastruktur, koneksi database, bug tak terduga, atau pengecualian internal Prisma di luar kesalahan input client (`INTERNAL_SERVER_ERROR` 500).
   - Dicatat sebagai level `error` di `stderr` lengkap dengan konteks ter-redact, sementara client pada environment production hanya menerima pesan umum yang aman tanpa stack trace.

---

## Kesimpulan

Pemetaan kegagalan (*Failure Mapping*) memastikan setiap titik rawan pada API absensi memiliki kontrak respons HTTP status dan kode error yang jelas. Dengan mengintegrasikan `AppError`, `mapPrismaError` (`P2002`, `P2025`, `P2003`), `Centralized Error Handler`, `X-Request-Id` berbasis UUID, structured JSON logger dengan redaction data sensitif, validasi konfigurasi saat startup, serta `graceful shutdown`, API Absensi menjadi jauh lebih mudah diaudit (*observable*), aman dari kebocoran informasi internal, dan tangguh menghadapi kegagalan operasional di environment produksi.
