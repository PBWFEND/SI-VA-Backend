# Aktivitas Kelompok — Pertemuan 12
## Peta Kegagalan REST API Sistem Informasi Perpustakaan

**Kelompok 3:**
1. Nur Octaviani
2. Muhammad Khotim
3. Winda

---

## 1. Tujuan

Menyusun **Peta Kegagalan** per endpoint pada **Sistem Informasi Perpustakaan** sebagai acuan konsistensi status HTTP, kode error (`code`), tingkat log, konteks log, dan pemisahan kegagalan dari sisi *Client* (`4xx`) serta *Server* (`5xx`).

---

## 2. Peta Kegagalan per Endpoint

| Endpoint | Kemungkinan Kegagalan | HTTP Status | Error Code | Tingkat & Isi Log | Sumber |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `POST /auth/register` | Body bukan JSON / format NIM/email/password tidak valid / mengirim `role` | `400` | `VALIDATION_ERROR` | `warn`: `requestId`, `statusCode`, `code`, `errorName` | Client |
| `POST /auth/register` | Email atau NIM sudah terdaftar (Prisma `P2002`) | `409` | `CONFLICT` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `POST /auth/login` | Format email salah atau password kosong/bukan string | `400` | `VALIDATION_ERROR` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `POST /auth/login` | Email tidak ditemukan atau password salah | `401` | `UNAUTHORIZED` | `warn`: `requestId`, `statusCode`, `code` (tanpa password!) | Client |
| `POST /auth/*` & tulis | Melebihi batas `RATE_LIMIT_WRITE_MAX` | `429` | `RATE_LIMITED` | `warn`: `requestId`, `statusCode: 429` | Client |
| `GET /protected/*`, `/buku*`, `/anggota*` | Token tidak ada, format bukan `Bearer`, token rusak/kedaluwarsa | `401` | `UNAUTHORIZED` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `POST/PATCH/DELETE /buku*`, `/anggota*`, `/protected/pengguna` | Role pengguna tidak diizinkan (mis. `anggota` mencoba `POST /buku`) | `403` | `FORBIDDEN` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `GET /buku` | Query `minStok=abc` atau di luar batas integer | `400` | `VALIDATION_ERROR` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `GET/PATCH/DELETE /buku/:id`, `/anggota/:id` | ID bukan bilangan bulat positif | `400` | `VALIDATION_ERROR` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `GET/PATCH/DELETE /buku/:id`, `/anggota/:id` | ID tidak ditemukan (atau Prisma `P2025`) | `404` | `NOT_FOUND` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `POST/PATCH /anggota` | Duplikasi NIM anggota (Prisma `P2002`) | `409` | `CONFLICT` | `warn`: `requestId`, `statusCode`, `code` | Client |
| Semua endpoint POST/PATCH | JSON rusak (`entity.parse.failed`) | `400` | `VALIDATION_ERROR` | `warn`: `requestId`, `statusCode`, `code` | Client |
| Semua endpoint POST/PATCH | Ukuran body > `100kb` (`entity.too.large`) | `413` | `PAYLOAD_TOO_LARGE` | `warn`: `requestId`, `statusCode`, `code` | Client |
| Route tidak dikenal | Endpoint tidak terdaftar | `404` | `NOT_FOUND` | `warn`: `requestId`, `statusCode`, `code` | Client |
| `GET /api/health` atau operasi DB | Koneksi database gagal / error tak terduga | `500` | `INTERNAL` | `error`: `requestId`, `statusCode`, `code`, `stack` (hanya di server log) | Server |
