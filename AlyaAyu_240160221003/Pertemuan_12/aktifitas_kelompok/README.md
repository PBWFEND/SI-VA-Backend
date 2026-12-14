# Aktivitas Kelompok — Pertemuan 12 (Peta Kegagalan API)

- **Mata Kuliah:** Praktikum Pemrograman Backend
- **Kelas:** SI-VA
- **Kelompok:** 2

## Anggota Kelompok

1. Muhammad Zaky
2. Alya Ayu Meysha (`240160221003`)
3. Sandika Yusuf Permana
4. Imam Abdillah Aulia

---

## Ringkasan Desain Kegagalan Terpusat (Mini Project: Sistem Informasi Perpustakaan)

Seluruh kegagalan pada mini project kelompok (**Sistem Informasi Perpustakaan**) ditangani oleh satu *error handler* terpusat (`src/errors/error-handler.ts`) menggunakan kelas `AppError`, pemetaan error `express.json()` (`entity.parse.failed`, `entity.too.large`), serta pemetaan kode error Prisma (`P2002`, `P2025`).

### Format Response Error Standar

```json
{
  "success": false,
  "code": "VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | RATE_LIMITED | INTERNAL",
  "message": "Pesan error yang aman untuk client",
  "details": ["Opsional, daftar kesalahan field validasi"],
  "requestId": "uuid-dari-header-X-Request-Id"
}
```

### Aturan Logging Terpusat

- Setiap baris log ditulis sebagai JSON satu baris (*structured JSON logging*).
- **Level `warn`** (aliran `stderr`): dipakai untuk kegagalan **4xx** (salah *client*) dengan konteks `requestId`, `statusCode`, `code`, dan `errorName`.
- **Level `error`** (aliran `stderr`): dipakai untuk kegagalan **5xx** (salah *server*) dengan tambahan `stack` trace lengkap di log server, namun **tidak pernah dikirim** ke *client*.
- **Redaksi otomatis:** seluruh field sensitif (`password`, `passwordHash`, `katasandi`, `token`, `authorization`, `secret`, `cookie`, `jwt_secret`) diganti menjadi `"[REDACTED]"` sebelum ditulis ke log.

---

## Peta Kegagalan Endpoint Mini Project (Sistem Informasi Perpustakaan)

| Endpoint | Kemungkinan Kegagalan | HTTP Status | Kode Error | Sumber | Isi Log yang Diperlukan |
|:---------|:----------------------|:-----------:|:-----------|:-------|:------------------------|
| `GET /health` | Server belum siap / terkena *rate limit* global | `429` | `RATE_LIMITED` | Client | `warn`: `requestId`, `statusCode: 429`, `code`, `method`, `path`, `durasiMs` |
| `GET /api/health` | Koneksi SQLite / Prisma `SELECT 1` gagal | `500` | `INTERNAL` | **Server** | `error`: `requestId`, `statusCode: 500`, `code: "INTERNAL"`, `errorName`, `stack` |
| `POST /auth/register` | Body bukan JSON / JSON rusak | `400` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 400`, `code: "VALIDATION_ERROR"` |
| `POST /auth/register` | Body melebihi batas `100kb` | `413` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 413`, `code: "VALIDATION_ERROR"` |
| `POST /auth/register` | Nama kosong / email invalid / password `< 8` / mencoba kirim `role` | `400` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 400`, `details` field (password tidak pernah dicatat / `[REDACTED]`) |
| `POST /auth/register` | Email sudah terdaftar (`Prisma P2002`) | `409` | `CONFLICT` | Client | `warn`: `requestId`, `statusCode: 409`, `code: "CONFLICT"` |
| `POST /auth/register` | Melebihi `AUTH_RATE_LIMIT_MAX` | `429` | `RATE_LIMITED` | Client | `warn`: `requestId`, `statusCode: 429`, `code: "RATE_LIMITED"` |
| `POST /auth/login` | Format email / password tidak valid | `400` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 400`, `code` (password wajib `[REDACTED]`) |
| `POST /auth/login` | Email tidak ada atau password salah | `401` | `UNAUTHORIZED` | Client | `warn`: `requestId`, `statusCode: 401`, `code: "UNAUTHORIZED"` (pesan generik) |
| `POST /auth/login` | Melebihi `AUTH_RATE_LIMIT_MAX` (*brute-force*) | `429` | `RATE_LIMITED` | Client | `warn`: `requestId`, `statusCode: 429`, `code: "RATE_LIMITED"` |
| `GET /protected/me` | Header `Authorization: Bearer` kosong / token invalid atau kedaluwarsa | `401` | `UNAUTHORIZED` | Client | `warn`: `requestId`, `statusCode: 401`, `code: "UNAUTHORIZED"` (token `[REDACTED]`) |
| `GET /protected/me` | Akun pada klaim `sub` sudah dihapus dari DB | `404` | `NOT_FOUND` | Client | `warn`: `requestId`, `statusCode: 404`, `code: "NOT_FOUND"` |
| `GET /protected/pengguna` | Role pengguna bukan `dosen` (mis. `mahasiswa` / `staf`) | `403` | `FORBIDDEN` | Client | `warn`: `requestId`, `statusCode: 403`, `code: "FORBIDDEN"` |
| `GET /buku` | Query `minStok` bukan angka non-negatif / `judul > 100` / ada karakter kontrol | `400` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 400`, `code: "VALIDATION_ERROR"` |
| `GET /buku/:id` | Parameter `:id` bukan bilangan bulat positif | `400` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 400`, `code: "VALIDATION_ERROR"` |
| `GET /buku/:id` | ID buku tidak ditemukan di database | `404` | `NOT_FOUND` | Client | `warn`: `requestId`, `statusCode: 404`, `code: "NOT_FOUND"` |
| `POST /buku` | Tanpa token / token tidak valid | `401` | `UNAUTHORIZED` | Client | `warn`: `requestId`, `statusCode: 401`, `code: "UNAUTHORIZED"` |
| `POST /buku` | Role bukan `dosen` atau `staf` | `403` | `FORBIDDEN` | Client | `warn`: `requestId`, `statusCode: 403`, `code: "FORBIDDEN"` |
| `POST /buku` | Payload `judul`/`penulis`/`tahun`/`stok` tidak valid | `400` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 400`, `code: "VALIDATION_ERROR"` |
| `POST /buku` | Kombinasi data unik buku bentrok (`P2002`) | `409` | `CONFLICT` | Client | `warn`: `requestId`, `statusCode: 409`, `code: "CONFLICT"` |
| `PATCH /buku/:id` | ID tidak valid / field `id` ikut dikirim / tidak ada field valid | `400` | `VALIDATION_ERROR` | Client | `warn`: `requestId`, `statusCode: 400`, `code: "VALIDATION_ERROR"` |
| `PATCH /buku/:id` | ID buku tidak ada (`P2025`) | `404` | `NOT_FOUND` | Client | `warn`: `requestId`, `statusCode: 404`, `code: "NOT_FOUND"` |
| `DELETE /buku/:id` | Role bukan `dosen`/`staf` (`403`) atau buku tidak ada (`404 P2025`) | `403` / `404` | `FORBIDDEN` / `NOT_FOUND` | Client | `warn`: `requestId`, `statusCode`, `code` |
| `GET /anggota`, `GET /anggota/:id` | Token kosong/invalid (`401`), ID invalid (`400`), atau anggota tidak ada (`404`) | `400` / `401` / `404` | `VALIDATION_ERROR` / `UNAUTHORIZED` / `NOT_FOUND` | Client | `warn`: `requestId`, `statusCode`, `code` |
| `POST /anggota`, `PATCH /anggota/:id` | Role bukan `dosen`/`staf` (`403`), NIM duplikat (`409 P2002`), input invalid (`400`) | `400` / `403` / `409` | `VALIDATION_ERROR` / `FORBIDDEN` / `CONFLICT` | Client | `warn`: `requestId`, `statusCode`, `code` |
| `DELETE /anggota/:id` | Role bukan `dosen`/`staf` (`403`) atau ID tidak ditemukan (`404 P2025`) | `403` / `404` | `FORBIDDEN` / `NOT_FOUND` | Client | `warn`: `requestId`, `statusCode`, `code` |
| `ALL /*` (Route tak dikenal) | Endpoint tidak terdaftar | `404` | `NOT_FOUND` | Client | `warn`: `requestId`, `statusCode: 404`, `code: "NOT_FOUND"` |
| Semua endpoint (Bug / DB mati / driver error) | Error tak terduga (non-`AppError`, non-parser, non-P2002/P2025) | `500` | `INTERNAL` | **Server** | `error`: `requestId`, `statusCode: 500`, `code: "INTERNAL"`, `errorName`, `stack` |

---

## Ringkasan Pemeriksaan Konsistensi Antarkelompok

Kelompok 2 telah meninjau konsistensi peta kegagalan bersama referensi struktur README tugas:
1. Seluruh error **client** selalu berada pada rentang `4xx` (`400`, `401`, `403`, `404`, `409`, `413`, `429`), sedangkan error **server** berada pada `500` (`INTERNAL`), tidak ada lagi response error yang mengembalikan HTTP `200` dengan `success: false`.
2. Kode error (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL`) terpisah dari `message` sehingga stabil untuk konsumen API.
3. Header `X-Request-Id` selalu dikirim pada respons dan disamakan dengan field `requestId` pada JSON body serta log akses/error.
4. Tidak ada kebocoran `stack` trace Prisma/Node maupun kredensial (`password`, `token`, `authorization`) ke response *client* maupun output log.
