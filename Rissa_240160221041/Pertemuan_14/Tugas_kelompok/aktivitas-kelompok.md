# Aktivitas Kelompok Pertemuan 14

**Anggota Kelompok:**
- Muhammad Mulky 
- Rissa Srihandita  

## 1. Kontrak API (OpenAPI 3.1.0)

Dokumen kontrak tersedia di `src/docs/openapi.ts` dan dapat diakses saat server berjalan melalui:
- **OpenAPI JSON:** `http://localhost:3014/openapi.json`
- **Penampil HTML:** `http://localhost:3014/docs`

### Ringkasan Endpoint

| Method | Path | Ringkasan | Parameter / Request Body | Status Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Memeriksa kesiapan aplikasi | - | `200` |
| `GET` | `/api/buku` | Menampilkan daftar buku dengan filter opsional | Query: `judul` (string, maks 100), `minStok` (string numerik) | `200`, `400`, `500` |
| `POST` | `/api/buku` | Membuat buku baru | Body: `BukuBaru` (`judul`, `penulis` wajib; `penerbit`, `stok` opsional) | `201`, `400`, `409`, `429`, `500` |
| `GET` | `/api/buku/{id}` | Menampilkan detail satu buku | Path: `id` (integer, min 1) | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/buku/{id}` | Menghapus satu buku berdasarkan `id` | Path: `id` (integer, min 1) | `204`, `400`, `404`, `500` |

## 2. Pengelompokan Skema (`components.schemas` & `$ref`)

Field yang berulang dikelompokkan ke dalam `components.schemas` dan dirujuk menggunakan `$ref` agar perubahan pada satu struktur langsung berlaku di seluruh endpoint:

- **`#/components/schemas/Buku`** — Representasi lengkap data buku (`id`, `judul`, `penulis`, opsional `penerbit`, `stok`).
- **`#/components/schemas/BukuBaru`** — Payload untuk membuat buku baru (`judul`, `penulis`, opsional `penerbit` dan `stok`).
- **`#/components/schemas/ResponsSehat`** — Format response `GET /health`.
- **`#/components/schemas/ResponsDaftarBuku`** — Format response `GET /api/buku` (menggunakan array `$ref: Buku`).
- **`#/components/schemas/ResponsBuku`** — Format response `POST /api/buku` dan `GET /api/buku/{id}` (menggunakan `$ref: Buku`).
- **`#/components/schemas/ResponsError`** — Format standar seluruh response error (`success`, `code`, `message`, opsional `details`, `requestId`).

Seluruh response juga menyertakan header `X-Request-Id` yang nilainya sama dengan `requestId` pada body.

## 3. Cara Menjalankan Server & Client

```powershell
# Instalasi & pengujian
npm install
npm test

# Terminal 1: Jalankan server
npm start

# Terminal 2: Jalankan client demo integrasi
npm run client
```

## 4. Evaluasi Pertukaran Dokumen dengan Kelompok Lain

- **Kelompok Partner:** 
- **Client yang Dibuat Partner:** 

### Perbandingan dengan Implementasi Asli

| No | Aspek yang Diuji | Ekspektasi dari Dokumen OpenAPI | Implementasi Asli di Server | Status |
| :--- | :--- | :--- | :--- | :---: |
| 1 | `GET /api/buku` (filter `judul` & `minStok`) | Mengembalikan `200` dengan `ResponsDaftarBuku` | Sesuai dengan kontrak | Sesuai |
| 2 | `POST /api/buku` (data valid) | Mengembalikan `201` dengan `ResponsBuku` | Sesuai dengan kontrak | Sesuai |
| 3 | `POST /api/buku` (duplikat) | Mengembalikan `409` dengan `code: "CONFLICT"` | Sesuai dengan kontrak | Sesuai |
| 4 | `GET /api/buku/{id}` (id tidak ada) | Mengembalikan `404` dengan `code: "NOT_FOUND"` | Sesuai dengan kontrak | Sesuai |

### Catatan Bagian yang Menimbulkan Tafsiran Ganda

1. **Field opsional `penerbit`:** Jika hanya tercantum di contoh data tanpa penjelasan perilaku saat dikirim kosong (`""`) atau tidak dikirim, client dapat mengira field ini selalu ada di setiap response.
2. **Validasi batas `minStok`:** Parameter query `minStok` bertipe `string` dengan pola angka (`^\d+$`). Perlu ditegaskan di deskripsi apakah nilai `0` diizinkan dan bagaimana respon server jika dikirim bilangan negatif.
3. **Status `429` dan `DELETE /api/buku/{id}`:** Jika status atau endpoint didokumentasikan sebagai rancangan kontrak sementara implementasinya belum aktif di server, perlu diberi keterangan status implementasi agar kelompok partner tidak mengira fitur sudah tersedia.