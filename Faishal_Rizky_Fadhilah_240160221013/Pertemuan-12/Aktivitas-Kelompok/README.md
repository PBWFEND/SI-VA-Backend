# Aktivitas Kelompok — Pertemuan 12: Peta Kegagalan

**Kelompok:** 3  
**Anggota Kelompok:**
1. Devaldy Zikri S
2. Eka Bareeq Ibrahim
3. Faishal Rizky Fadhilah
4. Fauzan Zainul Arifin

## Peta Kegagalan (§16)

| Endpoint | Kemungkinan Kegagalan | HTTP Status | Kode Error | Sumber | Isi Log |
| :--- | :--- | :---: | :--- | :---: | :--- |
| `GET /api/buku/:id` | ID bukan bilangan bulat | `400` | `VALIDATION_ERROR` | Client | `requestId`, `path`, `method` |
| `GET /api/buku/:id` | ID tidak ditemukan | `404` | `NOT_FOUND` | Client | `requestId`, `id` |
| `POST /api/buku` | Judul duplikat (`P2002`) | `409` | `CONFLICT` | Client | `requestId`, `code` |
| `GET /api/admin-only` | Role tidak berhak | `403` | `FORBIDDEN` | Client | `requestId`, `path` |
| Semua endpoint | Error DB/tak terduga | `500` | `INTERNAL` | Server | `requestId`, `level: error`, pesan internal tanpa stack ke client |

## Review Antarkelompok
> **Status: Belum Dilaksanakan / Belum Tersedia Bukti.**
