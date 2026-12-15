# Aktivitas Kelompok — Peta Kegagalan Sistem Informasi Perpustakaan (Pertemuan 12)

## Identitas Kelompok 6
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA)
- **Studi Kasus:** Sistem Informasi Perpustakaan
- **Anggota Kelompok:**
  1. Raihan Anugrah Pratama — 240160221036
  2. Yosep Adipura Herdi — 240160221048
  3. Sarah Azkiya — 240160221057

---

## Peta Kegagalan (Failure Map)

| Endpoint | Skenario Kegagalan | HTTP Status | Error Code | Isi Log Minimal | Kategori |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET /api/buku` | Query `minStok=abc` atau di luar rentang integer | `400` | `VALIDATION_ERROR` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 400`, `code`, `path` | Client (`4xx`) |
| `GET /api/buku/:id` | Parameter `:id` bukan angka (mis. `abc`) | `400` | `VALIDATION_ERROR` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 400`, `code` | Client (`4xx`) |
| `GET /api/buku/:id` | Data buku dengan `id` tersebut tidak ditemukan | `404` | `NOT_FOUND` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 404`, `code` | Client (`4xx`) |
| `POST /api/buku` | Belum menyertakan token Bearer / token kadaluarsa | `401` | `UNAUTHORIZED` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 401`, `code` | Client (`4xx`) |
| `POST /api/buku` | Token valid tetapi role adalah `mahasiswa` | `403` | `FORBIDDEN` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 403`, `code` | Client (`4xx`) |
| `POST /api/buku` | Body JSON rusak (`{broken`) | `400` | `VALIDATION_ERROR` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 400`, `code`, `errorName: "SyntaxError"` | Client (`4xx`) |
| `POST /api/buku` | Ukuran body melebihi `100kb` | `413` | `VALIDATION_ERROR` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 413`, `code` | Client (`4xx`) |
| `POST /api/buku` | Duplikasi `(judul, penulis)` → Prisma `P2002` | `409` | `CONFLICT` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 409`, `code`, `errorName: "PrismaClientKnownRequestError"` | Client (`4xx`) |
| `PATCH / DELETE /api/buku/:id` | Data buku tidak ditemukan di DB → Prisma `P2025` | `404` | `NOT_FOUND` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 404`, `code` | Client (`4xx`) |
| `POST /api/auth/login` | Email/password salah (konteks log wajib redaksi `[REDACTED]`) | `401` | `UNAUTHORIZED` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 401`, `code` (tanpa password) | Client (`4xx`) |
| `GET /api/health` | Koneksi database SQLite terputus / gagal | `500` | `INTERNAL` | `waktu`, `tingkat: "error"`, `requestId`, `statusCode: 500`, `code`, `stack` (hanya di log) | Server (`5xx`) |
| `ALL /*` | Route tidak terdaftar | `404` | `NOT_FOUND` | `waktu`, `tingkat: "warn"`, `requestId`, `statusCode: 404`, `code` | Client (`4xx`) |

---

## Pemeriksaan Konsistensi
Seluruh status code (`400`, `401`, `403`, `404`, `409`, `413`, `500`), kode error (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`), serta properti `requestId` konsisten dengan implementasi `AppError` dan `errorHandler` di `../Tugas-Ketahanan-Operasional/` serta terdokumentasi di `README.md`.
