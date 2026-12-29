# PETA KASUS UJI — MINI PROJECT KELOMPOK 4

## Sistem Informasi Absensi Mahasiswa

- **Kelompok:** 4
- **Kelas:** SI-VA
- **Anggota Kelompok:**
  1. Dadika Yudiana
  2. Faatin Ashri
  3. Marsya Nurdrianti

### 1. Tujuan

Dokumen ini memetakan kasus uji untuk setiap endpoint resource absensi. Setiap endpoint memiliki:
- 1 kasus positif dari client;
- 2 kasus negatif dari client;
- 1 kondisi kegagalan server atau database.

Kasus dibuat kelompok. Kasus yang memerlukan ID menggunakan ID tetap yang disediakan melalui environment Postman (`absensiId`). Sebelum pengujian, pastikan record dengan ID tersebut tersedia. Untuk request POST, data uji menggunakan NIM dan tanggal yang berbeda agar tidak bergantung pada request lain.

### 2. Konfigurasi

Jalankan server mini project dan siapkan environment Postman:

| Variable | Nilai awal |
|---|---|
| `baseUrl` | `http://localhost:3000` |
| `absensiId` | `1` (ganti dengan ID yang benar-benar tersedia) |

Endpoint yang ditemukan pada mini project:

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/absensi` | Mengambil daftar absensi; filter `nim`, `status`, `tanggal` |
| GET | `/api/absensi/:id` | Mengambil detail absensi |
| POST | `/api/absensi` | Membuat data absensi |
| PATCH | `/api/absensi/:id` | Memperbarui data absensi |
| DELETE | `/api/absensi/:id` | Menghapus data absensi |
| GET | `/api/health` | Memeriksa koneksi API dan database |

Field POST yang didukung: `nim`, `namaMahasiswa`, `tanggal`, `status`, serta opsional `waktuMasuk` dan `keterangan`. Nilai status yang diterima: `Hadir`, `Izin`, `Sakit`, `Alpa`.

### 3. Peta kasus uji per endpoint

**Catatan assertion:**
- **Status**: kode HTTP yang diharapkan.
- **Kode error**: kode stabil seperti `VALIDATION_ERROR`, `NOT_FOUND`, atau `INTERNAL_ERROR`.
- **details**: rincian validasi yang aman dan tidak berisi rahasia.
- **requestId**: ID korelasi request untuk pencarian log.

Implementasi mini project yang diperiksa saat ini umumnya mengirim `success` dan `message`, tetapi belum konsisten mengirim properti `code`, `details`, dan `requestId` pada semua respons error. Karena itu, kolom tersebut ditulis sebagai **kontrak yang perlu dilengkapi** bila middleware/error handler belum menambahkannya. Jangan mengklaim assertion metadata lulus sebelum properti tersebut benar-benar muncul.

#### A. `GET /api/absensi`

| Jenis | Kasus dan request | Status | Assertion |
|---|---|---:|---|
| Positif | `GET {{baseUrl}}/api/absensi` | 200 | `status=200`; `success=true`; `data` berupa array; tidak wajib ada `code/details` pada sukses; `requestId` bila middleware menambahkannya |
| Negatif client 1 | `GET {{baseUrl}}/api/absensi?status=BOLOS` | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menjelaskan status tidak valid; `requestId` tersedia |
| Negatif client 2 | `GET {{baseUrl}}/api/absensi?nim=` | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menjelaskan NIM kosong; `requestId` tersedia |
| Server/database | Database tidak tersedia saat query daftar dijalankan | 500 | `status=500`; kode target `INTERNAL_ERROR` atau `DATABASE_ERROR`; `details` tidak membocorkan SQL/stack; `requestId` tersedia |

#### B. `GET /api/absensi/:id`

| Jenis | Kasus dan request | Status | Assertion |
|---|---|---:|---|
| Positif | `GET {{baseUrl}}/api/absensi/{{absensiId}}` dengan ID yang ada | 200 | `status=200`; `success=true`; `data.id` sama dengan `absensiId` |
| Negatif client 1 | `GET {{baseUrl}}/api/absensi/abc` | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menjelaskan ID harus bilangan bulat positif; `requestId` tersedia |
| Negatif client 2 | `GET {{baseUrl}}/api/absensi/99999999` (pastikan ID ini tidak ada) | 404 | `status=404`; kode target `NOT_FOUND`; `details` aman; `requestId` tersedia |
| Server/database | Database tidak tersedia saat pencarian detail | 500 | `status=500`; kode target `DATABASE_ERROR`/`INTERNAL_ERROR`; tidak ada stack/SQL; `requestId` tersedia |

#### C. `POST /api/absensi`

| Jenis | Kasus dan request | Status | Assertion |
|---|---|---:|---|
| Positif | Body lengkap dengan NIM uji unik, nama, tanggal valid, status `Hadir` | 201 | `status=201`; `success=true`; `data.id` tersedia; `data` tidak memuat field rahasia |
| Negatif client 1 | Body dengan `nim` berupa angka, bukan string | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menunjuk field `nim`; `requestId` tersedia |
| Negatif client 2 | Body dengan status `BOLOS` | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menjelaskan pilihan status; `requestId` tersedia |
| Server/database | Database tidak tersedia saat operasi create | 500 | `status=500`; kode target `DATABASE_ERROR`/`INTERNAL_ERROR`; pesan generik; tidak membocorkan query; `requestId` tersedia |

#### D. `PATCH /api/absensi/:id`

| Jenis | Kasus dan request | Status | Assertion |
|---|---|---:|---|
| Positif | ID tersedia; body `{"status":"Izin"}` | 200 | `status=200`; `success=true`; `data.id` sesuai ID |
| Negatif client 1 | ID `abc` | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menjelaskan ID tidak valid; `requestId` tersedia |
| Negatif client 2 | Body `{"status":"BOLOS"}` | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menunjuk status; `requestId` tersedia |
| Server/database | Database tidak tersedia saat update | 500 | `status=500`; kode target `DATABASE_ERROR`/`INTERNAL_ERROR`; tanpa detail internal; `requestId` tersedia |

#### E. `DELETE /api/absensi/:id`

| Jenis | Kasus dan request | Status | Assertion |
|---|---|---:|---|
| Positif | Hapus ID yang memang tersedia dan disiapkan khusus untuk pengujian | 204 | `status=204`; response body kosong |
| Negatif client 1 | ID `abc` | 400 | `status=400`; kode target `VALIDATION_ERROR`; `details` menjelaskan ID; `requestId` tersedia |
| Negatif client 2 | ID numerik yang dipastikan tidak tersedia, misalnya `99999999` | 404 | `status=404`; kode target `NOT_FOUND`; `details` aman; `requestId` tersedia |
| Server/database | Database tidak tersedia saat delete | 500 | `status=500`; kode target `DATABASE_ERROR`/`INTERNAL_ERROR`; tanpa stack/SQL; `requestId` tersedia |

### 4. Kasus mandiri dan persiapan data

1. Gunakan ID yang sudah ada untuk GET detail dan PATCH.
2. Untuk DELETE positif, siapkan record khusus yang memang boleh dihapus. Jangan memakai record penting.
3. Kasus POST memakai data uji sendiri dan tidak membutuhkan hasil POST lain.
4. ID negatif `99999999` harus dipastikan tidak ada di database sebelum pengujian.
5. Kondisi database gagal tidak dapat dibuktikan hanya dengan mengirim payload client. Lakukan pada lingkungan lokal/staging dengan menghentikan atau memutus koneksi database, lalu pulihkan database setelah pengujian.
6. Jalankan setiap request secara terpisah. Jangan mengandalkan urutan eksekusi collection.

### 5. Cara menguji kondisi server/database

Untuk project SQLite/Prisma, matikan akses database atau gunakan salinan database uji yang sementara tidak dapat diakses. Kemudian jalankan satu request endpoint. Hasil yang diharapkan adalah HTTP 500 dengan pesan generik. Jangan menguji dengan merusak database utama.

`GET /api/health` juga dapat dipakai untuk pemeriksaan koneksi:
```bash
curl -i "{{baseUrl}}/api/health"
```
Saat database normal, targetnya HTTP 200. Saat koneksi database gagal, targetnya HTTP 500.

### 6. Contoh curl untuk kasus client

```bash
# GET daftar: filter status tidak valid
curl -i "http://localhost:3000/api/absensi?status=BOLOS"

# GET detail: ID tidak valid
curl -i "http://localhost:3000/api/absensi/abc"

# POST: tipe NIM salah
curl -i -X POST "http://localhost:3000/api/absensi" \
  -H "Content-Type: application/json" \
  -d '{"nim":12345,"namaMahasiswa":"Mahasiswa Uji","tanggal":"2026-12-13","status":"Hadir"}'

# PATCH: status tidak dikenal
curl -i -X PATCH "http://localhost:3000/api/absensi/1" \
  -H "Content-Type: application/json" \
  -d '{"status":"BOLOS"}'

# DELETE: ID tidak valid
curl -i -X DELETE "http://localhost:3000/api/absensi/abc"
```

### 7. Koleksi Postman

File `postman/Absensi-Kelompok-4.postman_collection.json` berisi request untuk endpoint daftar, detail, create, update, delete, serta pemeriksaan health. Import file tersebut melalui Postman → **Import** → pilih file JSON.

Atur `baseUrl` dan `absensiId` pada collection variables. Untuk request yang membutuhkan record, siapkan data di database terlebih dahulu. Collection mencakup pemeriksaan status dan struktur respons aktual. Pemeriksaan `code`, `details`, dan `requestId` dicatat sebagai kontrak target; apabila belum dikirim aplikasi, lengkapi middleware/error handler terlebih dahulu sebelum menyatakan klaim tersebut lulus.

### 8. Review antarkelompok

Checklist review:
- [ ] Setiap endpoint memiliki satu kasus positif.
- [ ] Setiap endpoint memiliki dua kasus negatif dari client.
- [ ] Setiap endpoint memiliki satu kondisi server/database.
- [ ] Assertion status HTTP sesuai perilaku endpoint.
- [ ] Kode error konsisten dan tidak bergantung pada teks pesan.
- [ ] `details` tidak berisi query, stack trace, token, atau data sensitif.
- [ ] `requestId` dapat dicocokkan dengan log server.
- [ ] Setiap request dapat dijalankan mandiri.
- [ ] Data yang dihapus adalah data uji, bukan data penting.
- [ ] Hasil aktual dicatat setelah request benar-benar dijalankan.

### 9. Kesimpulan

Peta kasus uji ini mencakup jalur sukses, kesalahan input client, data yang tidak ditemukan, serta kegagalan database untuk seluruh endpoint resource absensi. Koleksi Postman membantu menjalankan ulang request dengan konfigurasi yang sama. Status, kode error, `details`, dan `requestId` harus diverifikasi dari respons aktual; dokumentasi ini tidak menganggap pengujian lulus sebelum dijalankan pada server.
