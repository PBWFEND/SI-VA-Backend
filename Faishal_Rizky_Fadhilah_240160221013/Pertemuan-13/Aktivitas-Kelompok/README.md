# Aktivitas Kelompok — Pertemuan 13: Peta Kasus Uji

**Kelompok:** 3  
**Anggota Kelompok:**
1. Devaldy Zikri S
2. Eka Bareeq Ibrahim
3. Faishal Rizky Fadhilah
4. Fauzan Zainul Arifin

## Peta Kasus Uji (§18)
| Endpoint | Kasus Positif | Kasus Negatif Client 1 | Kasus Negatif Client 2 | Assertion |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/buku` | `201 Created` | `400 VALIDATION_ERROR` (judul 101 char) | `409 CONFLICT` (duplikat judul) | `status`, `code`, `details`, `requestId` |
| `GET /api/buku` | `200 OK` (filter case-insensitive) | Query tidak cocok → array kosong | — | `status`, `total`, `data` |
| `GET /api/buku/:id` | `200 OK` | `400 VALIDATION_ERROR` (ID huruf) | `404 NOT_FOUND` | `status`, `code`, `requestId` |
| `DELETE /api/buku/:id` | `204 No Content` | `400 VALIDATION_ERROR` | `404 NOT_FOUND` | `status` |

Koleksi Postman: [`../Tugas-Test-Suite-Endpoint-Utama/postman/perpustakaan.postman_collection.json`](../Tugas-Test-Suite-Endpoint-Utama/postman/perpustakaan.postman_collection.json)

## Review Antarkelompok
> **Status: Belum Dilaksanakan / Belum Tersedia Bukti.**
