# AKTIVITAS KELOMPOK PERTEMUAN 12
## Peta Kegagalan (Failure Map) API Sistem Informasi Perpustakaan
**Anggota Kelompok 3:**
1. Nur Octaviani T.W
2. Muhammad Khotim
3. Winda Nurhidayah  
### 1. Tujuan

Peta kegagalan dibuat untuk mengidentifikasi kemungkinan kesalahan yang terjadi pada setiap endpoint API Sistem Informasi Perpustakaan. Setiap kegagalan dikelompokkan berdasarkan sumbernya, yaitu kegagalan dari client dan kegagalan dari server.

Pemetaan ini mencakup status HTTP, kode error, serta informasi log yang perlu dicatat agar kesalahan lebih mudah diketahui dan diperbaiki.

### 2. Peta Kegagalan Endpoint

| Endpoint | Kemungkinan Kegagalan | Sumber | Status HTTP | Kode Error |
|---|---|---|---|---|
| GET `/health` | Server tidak dapat memproses pemeriksaan kesehatan karena terjadi gangguan internal. | Server | 500 | INTERNAL |
| GET `/api/buku` | Parameter pencarian atau query tidak valid. | Client | 400 | VALIDATION_ERROR |
| GET `/api/buku` | Database tidak dapat diakses ketika mengambil daftar buku. | Server | 500 | INTERNAL |
| GET `/api/buku/:id` | ID buku tidak ditemukan dalam database. | Client | 404 | NOT_FOUND |
| GET `/api/buku/:id` | Format ID buku tidak valid. | Client | 400 | VALIDATION_ERROR |
| GET `/api/buku/:id` | Terjadi kegagalan saat mengambil data dari database. | Server | 500 | INTERNAL |
| POST `/api/buku` | Data buku yang dikirim tidak lengkap atau tidak sesuai validasi. | Client | 400 | VALIDATION_ERROR |
| POST `/api/buku` | Buku dengan judul dan penulis yang sama sudah terdaftar. | Client | 409 | CONFLICT |
| POST `/api/buku` | Database mengalami gangguan ketika menyimpan buku baru. | Server | 500 | INTERNAL |
| PATCH `/api/buku/:id` | ID buku tidak ditemukan. | Client | 404 | NOT_FOUND |
| PATCH `/api/buku/:id` | Data yang dikirim tidak sesuai ketentuan. | Client | 400 | VALIDATION_ERROR |
| PATCH `/api/buku/:id` | Data buku bertentangan dengan aturan unik judul dan penulis. | Client | 409 | CONFLICT |
| PATCH `/api/buku/:id` | Terjadi gangguan database saat memperbarui buku. | Server | 500 | INTERNAL |
| DELETE `/api/buku/:id` | ID buku yang akan dihapus tidak ditemukan. | Client | 404 | NOT_FOUND |
| DELETE `/api/buku/:id` | Terjadi gangguan database saat menghapus buku. | Server | 500 | INTERNAL |

### 3. Informasi Log yang Diperlukan

Setiap kegagalan perlu dicatat dalam log terstruktur agar proses pemeriksaan dan pencarian penyebab kesalahan lebih mudah dilakukan.

Informasi yang perlu dicatat meliputi:

1. `waktu`: waktu terjadinya request atau kesalahan.
2. `tingkat`: tingkat log seperti info, warn, atau error.
3. `pesan`: keterangan singkat mengenai kejadian.
4. `requestId`: identitas unik untuk setiap request.
5. `method`: metode HTTP yang digunakan.
6. `path`: endpoint yang diakses.
7. `status`: status HTTP dari respons.
8. `code`: kode error yang terjadi.
9. `durasiMs`: waktu yang dibutuhkan untuk memproses request.

### 4. Contoh Isi Log

**A. Kegagalan dari Client**

Contoh: pengguna meminta data buku dengan ID yang tidak ditemukan.

```json
{
  "waktu": "2026-12-16T10:00:00.000Z",
  "tingkat": "warn",
  "pesan": "Buku tidak ditemukan",
  "requestId": "contoh-request-id",
  "method": "GET",
  "path": "/api/buku/99",
  "status": 404,
  "code": "NOT_FOUND",
  "durasiMs": 12
}
```

**B. Kegagalan dari Server**

Contoh: database mengalami gangguan ketika mengambil daftar buku.

```json
{
  "waktu": "2026-12-16T10:05:00.000Z",
  "tingkat": "error",
  "pesan": "Terjadi kesalahan internal server",
  "requestId": "contoh-request-id",
  "method": "GET",
  "path": "/api/buku",
  "status": 500,
  "code": "INTERNAL",
  "durasiMs": 25
}
```

Log tidak boleh mencatat informasi sensitif seperti password, token, atau data rahasia pengguna.

### 5. Pengelompokan Sumber Kegagalan

**Kegagalan Client**

Kegagalan client merupakan kesalahan yang terjadi karena permintaan dari pengguna tidak sesuai dengan ketentuan API. Contohnya adalah format data yang salah, ID buku yang tidak ditemukan, data yang tidak lengkap, dan data yang memiliki duplikasi.

Status HTTP yang digunakan antara lain:

- 400 Bad Request
- 404 Not Found
- 409 Conflict

**Kegagalan Server**

Kegagalan server merupakan kesalahan yang berasal dari sisi aplikasi atau infrastruktur server ketika memproses permintaan. Contohnya adalah database tidak dapat diakses, koneksi database terputus, atau terjadi kesalahan internal pada aplikasi.

Status HTTP yang digunakan:

- 500 Internal Server Error

### 6. Pemeriksaan Konsistensi dengan README

Peta kegagalan perlu diperiksa kembali dengan kesepakatan status HTTP dan kode error yang telah ditetapkan pada README kelompok.

Hal-hal yang perlu diperiksa meliputi:

1. Kesalahan validasi menggunakan status HTTP 400 dan kode `VALIDATION_ERROR`.
2. Data yang tidak ditemukan menggunakan status HTTP 404 dan kode `NOT_FOUND`.
3. Data duplikat menggunakan status HTTP 409 dan kode `CONFLICT`.
4. Kesalahan internal server menggunakan status HTTP 500 dan kode `INTERNAL`.
5. Setiap kegagalan memiliki informasi log yang cukup untuk membantu proses pemeriksaan.
6. Kegagalan dari client dan server dibedakan dengan jelas.

### 7. Kesimpulan

Peta kegagalan membantu kelompok mengetahui kemungkinan kesalahan pada setiap endpoint API Sistem Informasi Perpustakaan. Dengan menentukan sumber kegagalan, status HTTP, kode error, dan informasi log yang sesuai, proses penanganan kesalahan dapat dilakukan secara lebih terstruktur. Pemeriksaan terhadap README juga diperlukan agar seluruh endpoint menggunakan standar penanganan error yang konsisten.