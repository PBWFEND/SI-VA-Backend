# Aktivitas Kelompok Pertemuan 12  

**Anggota Kelompok:**
- Muhammad Mulky 
- Rissa Srihandita  


Dokumentasi **Peta Kegagalan** untuk mini project kelompok domain **Sistem Informasi Perpustakaan Buku**, disusun sesuai kesepakatan arsitektur ketahanan operasional (`AppError`, `error-handler.ts`, logger terstruktur, dan `X-Request-Id`).

---

## 1. Kesepakatan Kode Error & Level Log

| Kode Error (`code`) | HTTP Status | Asal Kegagalan | Level Log | Keterangan |
| :--- | :---: | :--- | :---: | :--- |
| `VALIDATION_ERROR` | `400` / `413` | Client | `warn` | Input tidak valid, JSON rusak, atau payload melebihi batas (`100kb`) |
| `FORBIDDEN` | `403` | Client | `warn` | Akses ditolak / izin tidak mencukupi |
| `NOT_FOUND` | `404` | Client | `warn` | Data buku atau route tidak ditemukan |
| `CONFLICT` | `409` | Client | `warn` | Duplikat data unik (mis. ISBN sudah terdaftar — Prisma `P2002`) |
| `INTERNAL` | `500` | Server | `error` | Error tak terduga (detail & *stack trace* hanya dicatat di log server) |

---

## 2. Peta Kegagalan per Endpoint

| Endpoint | Kemungkinan Kegagalan | Asal Kegagalan | Status HTTP | Kode Error (`code`) | Isi Log yang Diperlukan |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`GET /health`** | Server mati / tidak merespons (di luar aplikasi) | Server | `500` / *timeout* | `INTERNAL` | *(Diatur oleh infra / process manager)* |
| **`GET /api/buku`** | Gagal koneksi atau query ke database SQLite | Server | `500` | `INTERNAL` | Level `error`: `requestId`, `errorName`, `pesan`, `stack` (hanya di log, tidak dikirim ke client) |
| **`GET /api/buku/:id`** | Parameter `id` bukan angka / tidak valid (mis. `/api/buku/abc`) | Client | `400` | `VALIDATION_ERROR` | Level `warn`: `requestId`, `statusCode: 400`, `code`, `errorName: "AppError"` |
| | Data buku dengan `id` tersebut tidak ada di database | Client | `404` | `NOT_FOUND` | Level `warn`: `requestId`, `statusCode: 404`, `code`, `errorName: "AppError"` |
| | Gagal koneksi / query database | Server | `500` | `INTERNAL` | Level `error`: `requestId`, `errorName`, `pesan`, `stack` |
| **`POST /api/buku`** | JSON body rusak / tidak bisa di-*parse* oleh Express | Client | `400` | `VALIDATION_ERROR` | Level `warn`: `requestId`, `statusCode: 400`, `code` |
| | Payload melebihi batas ukuran (`> 100kb`) | Client | `413` | `VALIDATION_ERROR` | Level `warn`: `requestId`, `statusCode: 413`, `code` |
| | Field wajib kosong / format salah (mis. `judul` kosong, `tahun` bukan angka) | Client | `400` | `VALIDATION_ERROR` | Level `warn`: `requestId`, `statusCode: 400`, `code`, `errorName: "AppError"` |
| | Duplikat data unik (mis. `isbn` sudah terdaftar — Prisma `P2002`) | Client | `409` | `CONFLICT` | Level `warn`: `requestId`, `statusCode: 409`, `code`, `prismaCode: "P2002"` |
| | Gagal menyimpan ke database (bukan `P2002`) | Server | `500` | `INTERNAL` | Level `error`: `requestId`, `errorName`, `pesan`, `stack` |
| **`PUT /api/buku/:id`** | Parameter `id` tidak valid atau payload tidak valid / JSON rusak | Client | `400` | `VALIDATION_ERROR` | Level `warn`: `requestId`, `statusCode: 400`, `code` |
| | Buku yang akan diubah tidak ditemukan (Prisma `P2025` / `AppError`) | Client | `404` | `NOT_FOUND` | Level `warn`: `requestId`, `statusCode: 404`, `code`, `prismaCode: "P2025"` |
| | Mengubah `isbn` menjadi sama dengan buku lain (Prisma `P2002`) | Client | `409` | `CONFLICT` | Level `warn`: `requestId`, `statusCode: 409`, `code`, `prismaCode: "P2002"` |
| | Gagal update ke database | Server | `500` | `INTERNAL` | Level `error`: `requestId`, `errorName`, `pesan`, `stack` |
| **`DELETE /api/buku/:id`** | Parameter `id` tidak valid | Client | `400` | `VALIDATION_ERROR` | Level `warn`: `requestId`, `statusCode: 400`, `code` |
| | Buku yang akan dihapus tidak ditemukan (Prisma `P2025` / `AppError`) | Client | `404` | `NOT_FOUND` | Level `warn`: `requestId`, `statusCode: 404`, `code`, `prismaCode: "P2025"` |
| | Gagal hapus dari database | Server | `500` | `INTERNAL` | Level `error`: `requestId`, `errorName`, `pesan`, `stack` |
| **Semua Route Lain (`*`)** | Endpoint / URL tidak terdaftar | Client | `404` | `NOT_FOUND` | Level `warn`: `requestId`, `statusCode: 404`, `code`, `method`, `path` |

---

## 3. Format Standar Respons Error & Log

### Respons Error ke Client
```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Buku dengan id 999 tidak ditemukan",
  "requestId": "7ffea9fa-eea6-4503-a76f-4bfd15bcfc33"
}
```

### Log Terstruktur di Server (`stderr`)
```json
{
  "waktu": "2026-12-18T15:40:26.000Z",
  "tingkat": "warn",
  "pesan": "request ditolak",
  "requestId": "7ffea9fa-eea6-4503-a76f-4bfd15bcfc33",
  "statusCode": 404,
  "code": "NOT_FOUND",
  "errorName": "AppError"
}
```

---

## 4. Checklist Verifikasi Antarkelompok

- [ ] **Konsistensi Kode Error:** Seluruh nilai `code` hanya menggunakan kode yang telah disepakati (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `FORBIDDEN`, `INTERNAL`).
- [ ] **Pemisahan Client vs Server:** Seluruh error **`4xx`** ditandai sebagai kegagalan **Client** (log `warn`) dan **`5xx`** sebagai kegagalan **Server** (log `error`).
- [ ] **Pemetaan Error Database:** Error duplikat unik (`P2002`) dipetakan ke **`409 CONFLICT`** dan record tidak ditemukan (`P2025`) ke **`404 NOT_FOUND`**, bukan `500 INTERNAL`.
- [ ] **Keterlacakan & Keamanan Log:** Setiap baris log mencantumkan **`requestId`** yang sama dengan header `X-Request-Id`, serta tidak ada data sensitif (`password`, `token`, dll.) maupun *stack trace* yang bocor ke respons JSON client.