# AKTIVITAS KELOMPOK — PERTEMUAN 12
## PETA KEGAGALAN API
### Studi Kasus: Sistem Informasi Absensi Mahasiswa

## A. Identitas Kelompok

- **Kelompok:** 4
- **Kelas:** SI-VA
- **Anggota Kelompok:**
  1. Dadika Yudiana
  2. Faatin Ashri
  3. Marsya Nurdrianti
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Domain Mini Project:** Sistem Informasi Absensi Mahasiswa


## B. Kesepakatan Kode Error

| Kode Error | HTTP | Asal Kegagalan | Penggunaan |
|---|---:|---|---|
| `VALIDATION_ERROR` | 400 | Client | Body, parameter, atau query tidak sesuai format/aturan validasi. |
| `UNAUTHORIZED` | 401 | Client | Token tidak ada, tidak valid, atau kedaluwarsa pada endpoint privat. |
| `FORBIDDEN` | 403 | Client/otorisasi | Pengguna sudah terautentikasi tetapi tidak memiliki hak akses. |
| `NOT_FOUND` | 404 | Client | Resource dengan ID yang diminta tidak ditemukan. |
| `CONFLICT` | 409 | Client/data | Data bertentangan dengan kondisi unik, misalnya email sudah terdaftar. |
| `PAYLOAD_TOO_LARGE` | 413 | Client | Ukuran request body melewati batas server. |
| `TOO_MANY_REQUESTS` | 429 | Client | Klien melewati batas rate limit. |
| `INTERNAL` | 500 | Server | Kesalahan internal yang tidak boleh dibocorkan secara rinci kepada client. |
| `SERVICE_UNAVAILABLE` | 503 | Server | Layanan atau dependensi sementara tidak tersedia, jika kondisi ini ditangani aplikasi. |

Kode pada tabel harus diselaraskan dengan enum/union kode error dan error handler yang benar-benar dipakai project. Jangan mengirim detail stack trace, query SQL, password, token, atau kredensial pada response maupun log.

## C. Peta Kegagalan per Endpoint

Keterangan asal:
- **Client**: kesalahan request, autentikasi, atau hak akses dari pemanggil.
- **Server**: kegagalan internal aplikasi atau dependensi server.

### 1. `POST /auth/register` — Registrasi akun

| Kemungkinan Kegagalan | Asal | HTTP | Kode Error | Isi Log yang Diperlukan |
|---|---|---:|---|---|
| Email atau password tidak diisi / tipe data salah | Client | 400 | `VALIDATION_ERROR` | `requestId`, route, field yang gagal, alasan validasi; jangan log password. |
| Format email tidak valid atau password tidak memenuhi aturan | Client | 400 | `VALIDATION_ERROR` | `requestId`, route, nama field, aturan yang gagal; jangan log nilai password. |
| Email sudah terdaftar | Client/data | 409 | `CONFLICT` | `requestId`, route, operasi register, kode konflik; hindari mencatat data pribadi berlebihan. |
| Database gagal diakses saat menyimpan akun | Server | 500 | `INTERNAL` | `requestId`, operasi database, jenis error internal yang aman, stack trace hanya pada log server terbatas. |

### 2. `POST /auth/login` — Login

| Kemungkinan Kegagalan | Asal | HTTP | Kode Error | Isi Log yang Diperlukan |
|---|---|---:|---|---|
| Email/password tidak dikirim atau tipe salah | Client | 400 | `VALIDATION_ERROR` | `requestId`, route, field yang tidak valid; jangan log password. |
| Email atau password salah | Client | 401 | `UNAUTHORIZED` | `requestId`, route, hasil autentikasi gagal; jangan log password atau hash. |
| Database atau layanan autentikasi gagal | Server | 500 | `INTERNAL` | `requestId`, tahapan proses yang gagal, ringkasan error internal; rahasiakan kredensial. |
| Terlalu banyak percobaan login dalam periode tertentu | Client | 429 | `TOO_MANY_REQUESTS` | `requestId`, route, identifikasi pembatasan secara aman, jumlah/periode; jangan log token atau password. |

**Catatan keamanan:** Pesan login untuk email yang tidak terdaftar dan password yang salah sebaiknya sama, misalnya “Email atau password salah”, agar keberadaan akun tidak mudah ditebak.

### 3. `GET /api/absensi` — Melihat daftar absensi

| Kemungkinan Kegagalan | Asal | HTTP | Kode Error | Isi Log yang Diperlukan |
|---|---|---:|---|---|
| Token tidak ada atau tidak valid | Client | 401 | `UNAUTHORIZED` | `requestId`, route, alasan autentikasi secara umum; jangan log token utuh. |
| Pengguna tidak memiliki role untuk melihat daftar | Client/otorisasi | 403 | `FORBIDDEN` | `requestId`, route, role pemanggil, aksi yang ditolak; jangan log token. |
| Parameter filter/pagination tidak valid | Client | 400 | `VALIDATION_ERROR` | `requestId`, nama parameter dan alasan validasi. |
| Database gagal mengambil daftar absensi | Server | 500 | `INTERNAL` | `requestId`, operasi query, ringkasan error internal; jangan log data sensitif mahasiswa secara berlebihan. |

### 4. `GET /api/absensi/:id` — Melihat detail absensi

| Kemungkinan Kegagalan | Asal | HTTP | Kode Error | Isi Log yang Diperlukan |
|---|---|---:|---|---|
| Parameter `id` bukan bilangan bulat positif | Client | 400 | `VALIDATION_ERROR` | `requestId`, route, parameter `id`, alasan validasi. |
| Data absensi dengan ID tersebut tidak ditemukan | Client | 404 | `NOT_FOUND` | `requestId`, route, ID resource yang dicari. |
| Token tidak ada atau tidak valid | Client | 401 | `UNAUTHORIZED` | `requestId`, route, status autentikasi; jangan log token. |
| Pengguna tidak berhak melihat data tersebut | Client/otorisasi | 403 | `FORBIDDEN` | `requestId`, route, role/aksi yang ditolak; hindari mencatat data pribadi berlebihan. |
| Database gagal mengambil detail | Server | 500 | `INTERNAL` | `requestId`, operasi query, ringkasan error internal. |

### 5. `POST /api/absensi` — Membuat catatan absensi

| Kemungkinan Kegagalan | Asal | HTTP | Kode Error | Isi Log yang Diperlukan |
|---|---|---:|---|---|
| NIM, mata kuliah, atau status tidak valid | Client | 400 | `VALIDATION_ERROR` | `requestId`, route, field yang gagal dan alasan validasi; hindari log seluruh body. |
| Token tidak ada atau tidak valid | Client | 401 | `UNAUTHORIZED` | `requestId`, route, hasil autentikasi; jangan log token. |
| Mahasiswa mencoba mencatat atas nama mahasiswa lain | Client/otorisasi | 403 | `FORBIDDEN` | `requestId`, route, aksi yang ditolak dan identitas aktor dari token secara aman. |
| Catatan absensi melanggar aturan unik/duplikasi | Client/data | 409 | `CONFLICT` | `requestId`, route, jenis konflik; jangan mencatat data pribadi berlebihan. |
| Request body terlalu besar | Client | 413 | `PAYLOAD_TOO_LARGE` | `requestId`, route, batas ukuran; jangan menyimpan isi payload. |
| Terlalu banyak request dalam jangka waktu tertentu | Client | 429 | `TOO_MANY_REQUESTS` | `requestId`, route, metadata rate limit. |
| Database gagal menyimpan absensi | Server | 500 | `INTERNAL` | `requestId`, operasi penyimpanan, ringkasan error internal. |

### 6. `PUT/PATCH /api/absensi/:id` — Memperbarui absensi (jika tersedia)

| Kemungkinan Kegagalan | Asal | HTTP | Kode Error | Isi Log yang Diperlukan |
|---|---|---:|---|---|
| ID atau field perubahan tidak valid | Client | 400 | `VALIDATION_ERROR` | `requestId`, route, nama field yang gagal. |
| Data absensi tidak ditemukan | Client | 404 | `NOT_FOUND` | `requestId`, route, ID resource. |
| Token tidak ada/tidak valid | Client | 401 | `UNAUTHORIZED` | `requestId`, route, status autentikasi; jangan log token. |
| Role tidak memiliki izin mengubah absensi | Client/otorisasi | 403 | `FORBIDDEN` | `requestId`, route, aksi dan role yang ditolak. |
| Perubahan melanggar aturan data/duplikasi | Client/data | 409 | `CONFLICT` | `requestId`, route, jenis konflik. |
| Database gagal memperbarui data | Server | 500 | `INTERNAL` | `requestId`, operasi update, ringkasan error internal. |

### 7. `DELETE /api/absensi/:id` — Menghapus absensi (jika tersedia)

| Kemungkinan Kegagalan | Asal | HTTP | Kode Error | Isi Log yang Diperlukan |
|---|---|---:|---|---|
| ID tidak valid | Client | 400 | `VALIDATION_ERROR` | `requestId`, route, parameter yang gagal. |
| Data tidak ditemukan | Client | 404 | `NOT_FOUND` | `requestId`, route, ID resource. |
| Token tidak ada/tidak valid | Client | 401 | `UNAUTHORIZED` | `requestId`, route, status autentikasi; jangan log token. |
| Pengguna tidak memiliki izin menghapus | Client/otorisasi | 403 | `FORBIDDEN` | `requestId`, route, aksi yang ditolak dan role. |
| Database gagal menghapus data | Server | 500 | `INTERNAL` | `requestId`, operasi delete, ringkasan error internal. |

## D. Aturan Isi Log

Setiap log kegagalan sebaiknya memuat:
1. Timestamp.
2. Level log (`warn` untuk kegagalan client yang relevan, `error` untuk kegagalan server).
3. `requestId` atau correlation ID.
4. HTTP method dan route.
5. Status HTTP dan kode error aplikasi.
6. Ringkasan penyebab yang aman.
7. Aktor/role jika tersedia dan memang diperlukan untuk audit.

**Data yang tidak boleh dicatat dalam log:**
- Password asli atau password hash.
- Token JWT utuh, cookie, dan header `Authorization`.
- Secret, API key, atau kredensial database.
- Seluruh request body yang berisi data pribadi tanpa kebutuhan yang jelas.

Contoh log aman:

```json
{
  "level": "warn",
  "requestId": "req-abc123",
  "method": "POST",
  "route": "/api/absensi",
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "Field status tidak valid"
}
```

Contoh log kesalahan server:

```json
{
  "level": "error",
  "requestId": "req-def456",
  "method": "GET",
  "route": "/api/absensi/12",
  "status": 500,
  "code": "INTERNAL",
  "message": "Gagal mengambil data absensi"
}
```

Detail teknis seperti stack trace dapat disimpan pada log server dengan akses terbatas, tetapi tidak dikirim ke client.

## E. Konsistensi Response Error

Gunakan bentuk response yang konsisten, misalnya:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Data absensi tidak ditemukan",
  "requestId": "req-abc123"
}
```

Untuk setiap kegagalan:
- Status HTTP harus sesuai dengan kode error.
- Kode error harus sesuai dengan kesepakatan pada bagian B.
- Pesan untuk client harus aman dan mudah dipahami.
- Detail internal hanya untuk log server yang aksesnya dibatasi.

## F. Review dan Pertukaran Antarkelompok

Kelompok peninjau diminta memeriksa hal berikut:

1. Apakah seluruh endpoint yang ditulis benar-benar tersedia pada mini project?
2. Apakah kesalahan input menghasilkan `400 VALIDATION_ERROR`?
3. Apakah token tidak valid menghasilkan `401 UNAUTHORIZED`?
4. Apakah pengguna yang tidak memiliki hak menghasilkan `403 FORBIDDEN`?
5. Apakah resource yang tidak ditemukan menghasilkan `404 NOT_FOUND`?
6. Apakah konflik data menghasilkan `409 CONFLICT`?
7. Apakah rate limit menghasilkan `429 TOO_MANY_REQUESTS`?
8. Apakah kegagalan internal menghasilkan `500 INTERNAL` tanpa membocorkan detail?
9. Apakah log memiliki `requestId`, method, route, status, dan kode error?
10. Apakah password, hash, token, dan secret disamarkan/tidak dicatat?

### Form Catatan Review

| No. | Aspek yang Ditinjau | Sesuai / Tidak | Catatan Kelompok Peninjau |
|---|---|---|---|
| 1 | Endpoint sesuai dengan project | Belum diperiksa | |
| 2 | Status HTTP sesuai jenis kegagalan | Belum diperiksa | |
| 3 | Kode error konsisten dengan README | Belum diperiksa | |
| 4 | Kegagalan client dan server dibedakan | Belum diperiksa | |
| 5 | Log memuat konteks yang diperlukan | Belum diperiksa | |
| 6 | Tidak ada password/hash/token di log | Belum diperiksa | |
| 7 | Response tidak membocorkan detail internal | Belum diperiksa | |

## G. Kesimpulan

Peta kegagalan ini membantu kelompok mengidentifikasi kemungkinan kesalahan pada setiap endpoint Sistem Informasi Absensi Mahasiswa. Setiap kegagalan dipetakan ke asal kegagalan, status HTTP, kode error, dan konteks log yang dibutuhkan. Dengan format yang konsisten, client memperoleh pesan yang aman dan mudah dipahami, sedangkan tim pengembang tetap memiliki informasi yang cukup untuk menelusuri masalah dari log server.

Peta ini perlu dibandingkan dengan route, AppError, error handler, dan README mini project yang benar-benar digunakan. Hasil review antarkelompok dicatat agar setiap status dan kode error dapat dibuktikan serta konsisten.
