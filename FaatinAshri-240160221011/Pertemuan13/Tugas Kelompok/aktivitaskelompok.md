# AKTIVITAS KELOMPOK — PERTEMUAN 13
## Testing REST API Sistem Informasi Perpustakaan

## Anggota Kelompok 6

1. Dadika Yudiana — 240160221006
2. Faatin Ashri Widiatin — 240160221011
3. Marsya Nurdrianti — 240160221022

### Deskripsi Proyek

Proyek ini merupakan pengembangan backend Sistem Informasi Perpustakaan berbasis REST API. Pengujian dilakukan untuk memastikan setiap endpoint berjalan sesuai kebutuhan, menangani input tidak valid, dan memberikan respons error dengan format yang konsisten. Pengujian dilakukan menggunakan perintah cURL melalui terminal.

### Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- REST API
- cURL
- JSON

### Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa kondisi server |
| GET | `/api/buku` | Menampilkan daftar buku |
| POST | `/api/buku` | Menambahkan buku |
| POST | `/api/peminjaman` | Mengajukan peminjaman buku |

### Pemetaan Test Case

Setiap endpoint memiliki skenario pengujian positif dan negatif.

| Endpoint | Skenario | Hasil yang Diharapkan |
|---|---|---|
| GET `/api/buku` | Mengambil daftar buku | 200 OK |
| GET `/api/buku` | Parameter pencarian tidak valid | 400 VALIDATION_ERROR |
| GET `/api/buku` | Filter stok tidak valid | 400 VALIDATION_ERROR |
| GET `/api/buku` | Database tidak tersedia | 503 SERVICE_UNAVAILABLE |
| POST `/api/buku` | Menambahkan buku dengan data valid | 201 Created |
| POST `/api/buku` | Judul buku kosong | 400 VALIDATION_ERROR |
| POST `/api/buku` | Stok bernilai negatif | 400 VALIDATION_ERROR |
| POST `/api/buku` | Database gagal menyimpan data | 500 INTERNAL_ERROR |
| POST `/api/peminjaman` | Mengajukan peminjaman dengan data valid | 201 Created |
| POST `/api/peminjaman` | Data wajib tidak lengkap | 400 VALIDATION_ERROR |
| POST `/api/peminjaman` | Buku tidak ditemukan | 404 NOT_FOUND |
| POST `/api/peminjaman` | Database gagal menyimpan data | 500 INTERNAL_ERROR |

### Pengujian Menggunakan cURL

Alamat dasar API:

```bash
BASE_URL="http://localhost:3000"
```

Port dapat disesuaikan dengan konfigurasi server kelompok.

#### A. Pengujian GET /api/buku

```bash
# Test positif: menampilkan daftar buku
curl -i "$BASE_URL/api/buku"

# Test negatif 1: parameter pencarian tidak valid
curl -i "$BASE_URL/api/buku?judul[]=abc"

# Test negatif 2: filter stok tidak valid
curl -i "$BASE_URL/api/buku?minStok=-1"
```

#### B. Pengujian POST /api/buku

```bash
# Test positif: menambahkan buku
curl -i -X POST "$BASE_URL/api/buku" \
  -H "Content-Type: application/json" \
  -d '{"judul":"Buku Pengujian","penulis":"Penulis Uji","stok":5}'

# Test negatif 1: judul kosong
curl -i -X POST "$BASE_URL/api/buku" \
  -H "Content-Type: application/json" \
  -d '{"judul":"","penulis":"Penulis Uji","stok":5}'

# Test negatif 2: stok negatif
curl -i -X POST "$BASE_URL/api/buku" \
  -H "Content-Type: application/json" \
  -d '{"judul":"Buku Uji","penulis":"Penulis Uji","stok":-1}'
```

#### C. Pengujian POST /api/peminjaman

```bash
# Test positif: mengajukan peminjaman
curl -i -X POST "$BASE_URL/api/peminjaman" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_PEMINJAM" \
  -d '{"bukuId":1}'

# Test negatif 1: data tidak lengkap
curl -i -X POST "$BASE_URL/api/peminjaman" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_PEMINJAM" \
  -d '{}'

# Test negatif 2: buku tidak ditemukan
curl -i -X POST "$BASE_URL/api/peminjaman" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_PEMINJAM" \
  -d '{"bukuId":999999}'
```

#### D. Pengujian GET /health

```bash
# Test positif: health check berhasil
curl -i "$BASE_URL/health"

# Test negatif 1: endpoint tidak ditemukan
curl -i "$BASE_URL/health-tidak-ada"

# Test negatif 2: method tidak didukung
curl -i -X DELETE "$BASE_URL/health"
```

### Pemeriksaan Response

Setiap hasil pengujian diperiksa berdasarkan beberapa hal berikut:

1. **HTTP Status** — memastikan status sesuai dengan hasil request.
2. **Error Code** — memastikan kode error sesuai dengan jenis kesalahan.
3. **Details** — memastikan informasi kesalahan tersedia jika diperlukan.
4. **Request ID** — memastikan setiap request memiliki identitas untuk pelacakan.

Format response error yang diharapkan:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Data tidak valid",
  "requestId": "request-id"
}
```

### Kode Error

| HTTP Status | Error Code | Keterangan |
|---|---|---|
| 400 | VALIDATION_ERROR | Data atau input tidak valid |
| 401 | UNAUTHORIZED | Belum melakukan autentikasi |
| 403 | FORBIDDEN | Tidak memiliki izin |
| 404 | NOT_FOUND | Data atau endpoint tidak ditemukan |
| 409 | CONFLICT | Terjadi konflik data |
| 413 | PAYLOAD_TOO_LARGE | Ukuran request terlalu besar |
| 429 | RATE_LIMITED | Terlalu banyak request |
| 500 | INTERNAL_ERROR | Kesalahan internal server |
| 503 | SERVICE_UNAVAILABLE | Layanan sementara tidak tersedia |
