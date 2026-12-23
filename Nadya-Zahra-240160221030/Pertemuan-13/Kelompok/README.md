# Aktivitas Kelompok — Pertemuan 13
## Peta Kasus Uji — Sistem Informasi Absensi Organisasi

**Mata Kuliah:** Pemrograman Berbasis Web Framework Backend  
**Domain Sistem Informasi:** Sistem Informasi Absensi Organisasi

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Peta Kasus Uji Endpoint Utama

| Endpoint | Kasus Positif | Kasus Negatif (Client) | Kasus Negatif (Data/Server) | Assertion Kontrak |
|:--|:--|:--|:--|:--|
| `GET /api/health` | `200` + `success: true` | - | DB tidak tersedia → `500` | status, `X-Request-Id` == `requestId` |
| `POST /auth/register` | `201` profil publik tanpa hash | Password < 8 / kirim `role` → `400` | Email/NIM duplikat → `409 CONFLICT` | status, `code`, `details`, `requestId` |
| `POST /auth/login` | `200` + JWT token | Body kosong → `400` | Password salah / email tak ada → `401` | status, `code: UNAUTHORIZED`, tidak ada hash |
| `GET /auth/me` | `200` profil sesuai token | Tanpa token / token rusak → `401` | - | status, `code`, `requestId` |
| `GET /pengguna` | `200` untuk `admin` | Role `anggota` / `pengurus` → `403` | Tanpa token → `401` | status, `code: FORBIDDEN` |
| `POST /anggota` | `201` untuk `admin`/`pengurus` | NIM bukan angka / role `anggota` → `400`/`403` | ID/NIM duplikat → `409 CONFLICT` | status, `code`, `data` |
| `GET /anggota/:id` | `200` detail + relasi absensi | ID format tidak valid → `400` | ID tidak ada → `404 NOT_FOUND` | status, `code`, `requestId` |
| `PATCH /anggota/:id` | `200` data berubah | Body kosong / ubah `id_anggota` → `400` | ID tidak ada → `404 NOT_FOUND` | status, `code`, `data` |
| `DELETE /anggota/:id` | `204` tanpa body (`admin`) | Role `pengurus` → `403` | Masih ada absensi → `409 CONFLICT` | status, `code` |
| `GET /absensi` | `200` filter status/kegiatan | Filter `status=Alpha` → `400` | - | status, `code`, `data` array |
| `POST /absensi` | `201` absensi baru | Tanggal salah (`2026-02-30`) → `400` | `id_anggota` tak ada → `404` / duplikat → `409` | status, `code`, `data` |
| `PATCH /absensi/:id` | `200` status berubah | Ubah `id_absensi` → `400` | ID tidak ada → `404 NOT_FOUND` | status, `code`, `data` |
| `DELETE /absensi/:id` | `204` (`admin`) | Role `anggota` → `403` | ID tidak ada → `404 NOT_FOUND` | status, `code` |

## Strategi Isolasi & Determinisme

- Server test diikat ke `127.0.0.1` dengan port `0` (OS memilih port kosong).
- Test integrasi menggunakan file SQLite sementara terpisah (bukan `prisma/dev.db`).
- Tabel di-reset sebelum setiap test (`beforeEach`) sehingga urutan eksekusi tidak memengaruhi hasil.
- Koleksi Postman & environment disediakan agar setiap anggota dapat menjalankan request identik.
