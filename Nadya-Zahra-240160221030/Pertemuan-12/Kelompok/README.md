# Aktivitas Kelompok — Pertemuan 12
## Peta Kegagalan — Sistem Informasi Absensi Organisasi

**Mata Kuliah:** Pemrograman Berbasis Web Framework Backend  
**Domain Sistem Informasi:** Sistem Informasi Absensi Organisasi

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## Peta Kegagalan (Failure Map)

| Endpoint | Kemungkinan Kegagalan | Sumber | Status | Kode Error | Tingkat Log |
|:--|:--|:-:|:-:|:-:|:-:|
| `POST /auth/register` | Body bukan objek / field tidak valid / berisi `role` | Client | `400` | `VALIDATION_ERROR` | `warn` |
| `POST /auth/register` | Email atau NIM sudah terdaftar (`P2002`) | Client | `409` | `CONFLICT` | `warn` |
| `POST /auth/register` | Terlalu banyak percobaan registrasi | Client | `429` | `TOO_MANY_REQUESTS` | `warn` |
| `POST /auth/login` | Format email/password tidak valid | Client | `400` | `VALIDATION_ERROR` | `warn` |
| `POST /auth/login` | Email tidak ditemukan / password salah | Client | `401` | `UNAUTHORIZED` | `warn` |
| `GET /auth/me` | Token hilang / rusak / kedaluwarsa | Client | `401` | `UNAUTHORIZED` | `warn` |
| `GET /pengguna` | Role bukan `admin` | Client | `403` | `FORBIDDEN` | `warn` |
| `GET /anggota/:id` | Anggota tidak ditemukan | Client | `404` | `NOT_FOUND` | `warn` |
| `POST /anggota` | ID anggota atau NIM duplikat (`P2002`) | Client | `409` | `CONFLICT` | `warn` |
| `DELETE /anggota/:id` | Anggota masih punya data absensi (`P2003`) | Client | `409` | `CONFLICT` | `warn` |
| `POST /absensi` | Tanggal bukan `YYYY-MM-DD` / status di luar allowlist | Client | `400` | `VALIDATION_ERROR` | `warn` |
| `POST /absensi` | `id_anggota` tidak ada di tabel `anggota` (`P2003`) | Client | `404` | `NOT_FOUND` | `warn` |
| `POST /absensi` | `id_absensi` duplikat (`P2002`) | Client | `409` | `CONFLICT` | `warn` |
| Semua endpoint JSON | JSON rusak (`entity.parse.failed`) | Client | `400` | `VALIDATION_ERROR` | `warn` |
| Semua endpoint JSON | Payload melebihi `100kb` (`entity.too.large`) | Client | `413` | `VALIDATION_ERROR` | `warn` |
| Route tidak dikenal | Path tidak terdaftar | Client | `404` | `NOT_FOUND` | `warn` |
| Semua endpoint | Koneksi DB gagal / bug tak terduga | Server | `500` | `INTERNAL` | `error` |

## Standar Isi Log JSON

Setiap baris log ditulis sebagai objek JSON satu baris:
- `waktu` (ISO 8601)
- `tingkat` (`debug`, `info`, `warn`, `error`)
- `pesan`
- `requestId` (sama dengan header `X-Request-Id`)
- `statusCode`, `code`, `durasiMs` (bila relevan)
- Kunci sensitif (`password`, `passwordHash`, `authorization`, `token`, `jwt_secret`, `cookie`) otomatis diganti `[REDACTED]`.
