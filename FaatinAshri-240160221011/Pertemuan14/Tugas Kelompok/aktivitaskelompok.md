# AKTIVITAS KELOMPOK — PERTEMUAN 14
## Dokumentasi Kontrak API dan Demo Integrasi

### Anggota Kelompok 6
1. Dadika Yudiana — 240160221006
2. Faatin Ashri Widiatin — 240160221011
3. Marsya Nurdrianti — 240160221022

### 1. Deskripsi Proyek

Proyek ini merupakan dokumentasi kontrak REST API untuk Sistem Informasi Perpustakaan yang dikembangkan pada Pertemuan 13. Dokumentasi disusun menggunakan OpenAPI 3.1.0 sebagai acuan komunikasi antara server dan client.

### 2. Daftar Endpoint

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa kondisi server |
| GET | `/api/buku` | Menampilkan daftar buku |
| POST | `/api/buku` | Menambahkan buku |
| POST | `/api/peminjaman` | Mengajukan peminjaman buku |

### 3. Kontrak API

#### A. GET /health
- Ringkasan: Memeriksa apakah server berjalan.
- Parameter: Tidak ada.
- Request body: Tidak ada.
- Response:
  - `200 OK`: Server berjalan.
  - `500 INTERNAL_ERROR`: Terjadi kesalahan server.

Contoh response:
```json
{
  "success": true,
  "message": "Server berjalan"
}
```

#### B. GET /api/buku
- Ringkasan: Mengambil daftar buku.
- Parameter query:
  - `judul`: Filter berdasarkan judul buku.
  - `minStok`: Filter stok minimum.
- Request body: Tidak ada.
- Response:
  - `200 OK`: Daftar buku berhasil ditampilkan.
  - `400 VALIDATION_ERROR`: Parameter tidak valid.
  - `503 SERVICE_UNAVAILABLE`: Database tidak tersedia.
  - `500 INTERNAL_ERROR`: Kesalahan internal server.

Contoh response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "judul": "Buku Pengujian",
      "penulis": "Penulis Uji",
      "stok": 5
    }
  ]
}
```

#### C. POST /api/buku
- Ringkasan: Menambahkan buku baru.
- Parameter: Tidak ada.
- Request body:

```json
{
  "judul": "Buku Pengujian",
  "penulis": "Penulis Uji",
  "stok": 5
}
```

- Response:
  - `201 Created`: Buku berhasil ditambahkan.
  - `400 VALIDATION_ERROR`: Data tidak valid.
  - `500 INTERNAL_ERROR`: Gagal menyimpan data.

#### D. POST /api/peminjaman
- Ringkasan: Mengajukan peminjaman buku.
- Header: `Authorization: Bearer TOKEN_PEMINJAM`
- Request body:

```json
{
  "bukuId": 1
}
```

- Response:
  - `201 Created`: Peminjaman berhasil dibuat.
  - `400 VALIDATION_ERROR`: Data tidak lengkap atau tidak valid.
  - `401 UNAUTHORIZED`: Token tidak tersedia atau tidak valid.
  - `404 NOT_FOUND`: Buku tidak ditemukan.
  - `500 INTERNAL_ERROR`: Kesalahan internal server.

### 4. Komponen Schema OpenAPI

Field yang digunakan berulang dikelompokkan ke dalam komponen schema agar dokumentasi lebih konsisten.

Contoh struktur:

```yaml
openapi: 3.1.0
info:
  title: API Sistem Informasi Perpustakaan
  version: 1.0.0

components:
  schemas:
    Buku:
      type: object
      properties:
        id:
          type: integer
        judul:
          type: string
        penulis:
          type: string
        stok:
          type: integer

    ErrorResponse:
      type: object
      properties:
        success:
          type: boolean
          example: false
        code:
          type: string
          example: VALIDATION_ERROR
        message:
          type: string
        requestId:
          type: string
```

Penggunaan `$ref`:

```yaml
schema:
  $ref: '#/components/schemas/Buku'
```

### 5. Contoh Demo Integrasi Client

Client melakukan request berdasarkan kontrak API dan memeriksa status HTTP sebelum menggunakan data.

Contoh request:

```bash
curl -i http://localhost:3000/health

curl -i http://localhost:3000/api/buku
```

Client harus memeriksa:
1. Status HTTP sesuai dengan dokumentasi.
2. Response memiliki format JSON.
3. Field penting tersedia dan memiliki tipe data yang sesuai.
4. Response error memiliki `code` dan `requestId`.

### 6. Seluruh Status Error yang Didokumentasikan

| Status | Error Code | Keterangan |
|---|---|---|
| 400 | VALIDATION_ERROR | Input tidak valid |
| 401 | UNAUTHORIZED | Belum terautentikasi |
| 403 | FORBIDDEN | Tidak memiliki izin |
| 404 | NOT_FOUND | Data atau endpoint tidak ditemukan |
| 409 | CONFLICT | Konflik data |
| 413 | PAYLOAD_TOO_LARGE | Request terlalu besar |
| 429 | RATE_LIMITED | Terlalu banyak request |
| 500 | INTERNAL_ERROR | Kesalahan server |
| 503 | SERVICE_UNAVAILABLE | Layanan tidak tersedia |

Format error:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Data tidak valid",
  "requestId": "request-id"
}
```

### 7. Evaluasi dan Potensi Ambiguitas

Beberapa bagian yang perlu diperjelas dalam kontrak API:

1. Format nilai parameter `minStok` harus berupa bilangan bulat nonnegatif.
2. Perlu dijelaskan apakah parameter `judul` mendukung pencarian sebagian atau harus sama persis.
3. Format autentikasi peminjaman harus dijelaskan secara konsisten.
4. Struktur response sukses perlu dibuat seragam.
5. Format tanggal dan waktu peminjaman perlu ditentukan jika digunakan.

### 8. Kesimpulan

Dokumentasi kontrak API membantu client memahami cara menggunakan endpoint tanpa harus membaca implementasi server secara langsung. Penggunaan OpenAPI, komponen schema, dan `$ref` membuat dokumentasi lebih terstruktur serta mengurangi perbedaan interpretasi antara pengembang server dan client.