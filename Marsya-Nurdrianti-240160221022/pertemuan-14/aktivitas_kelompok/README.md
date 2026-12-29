# AKTIVITAS KELOMPOK 4 — PERTEMUAN 14
## Kontrak API OpenAPI
### Mini Project: Sistem Informasi Absensi Mahasiswa

## A. Identitas Kelompok
- **Kelompok:** 4
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Anggota:**
  1. Dadika Yudiana
  2. Faatin Ashri
  3. Marsya Nurdrianti
- **NIM:** 240160221022 (Marsya Nurdrianti)

## B. Tujuan
Menyusun kontrak API menggunakan OpenAPI 3.1 berdasarkan daftar endpoint dan kasus uji pada Pertemuan 13. Dokumen ini menjadi acuan bagi backend dan client agar menggunakan URL, method, parameter, request body, response, serta status HTTP yang sama.

## C. Dasar Penyusunan
Kontrak disusun dengan merujuk pada:
- `postman/Absensi-Kelompok-4.postman_collection.json`
- `postman/README-Pertemuan-13.md` (salinan peta kasus uji kelompok)

Endpoint yang didokumentasikan:

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/absensi` | Mengambil daftar absensi dan filter |
| GET | `/api/absensi/{id}` | Mengambil detail absensi |
| POST | `/api/absensi` | Menambahkan absensi |
| PATCH | `/api/absensi/{id}` | Memperbarui status absensi |
| DELETE | `/api/absensi/{id}` | Menghapus absensi |
| GET | `/api/health` | Memeriksa API dan koneksi database |

## D. File Kontrak
File utama: **`openapi.yaml`**

Dokumen menggunakan OpenAPI versi 3.1.0. Endpoint, parameter, request body, response status, dan contoh request-response ditulis pada bagian `paths`. Field yang berulang disimpan di `components.schemas`, `components.parameters`, dan `components.responses`, lalu dipanggil menggunakan `$ref`.

### Ringkasan status response

| Endpoint | Status | Arti |
|---|---|---|
| GET `/api/absensi` | 200, 400, 500 | Berhasil, filter tidak valid, server/database gagal |
| GET `/api/absensi/{id}` | 200, 400, 404, 500 | Berhasil, ID tidak valid, data tidak ditemukan, server/database gagal |
| POST `/api/absensi` | 201, 400, 500 | Dibuat, body tidak valid, server/database gagal |
| PATCH `/api/absensi/{id}` | 200, 400, 500 | Diperbarui, ID/body tidak valid, server/database gagal |
| DELETE `/api/absensi/{id}` | 204, 400, 404, 500 | Dihapus tanpa body, ID tidak valid, data tidak ditemukan, server/database gagal |
| GET `/api/health` | 200, 500 | API/database sehat, atau database gagal |

Status tersebut mengikuti peta kasus uji Pertemuan 13. Status `500` merupakan kondisi kegagalan database/server yang diuji secara manual, bukan kesalahan input client.

## E. Skema yang Digunakan Bersama
- `StatusAbsensi`: pilihan status Hadir, Izin, Sakit, Alpa.
- `Absensi`: struktur data absensi yang dikembalikan API.
- `AbsensiCreate`: field untuk membuat data absensi.
- `AbsensiUpdate`: field yang boleh diubah melalui PATCH.
- `ErrorResponse`: format response kesalahan.
- `AbsensiListResponse` dan `AbsensiItemResponse`: format response sukses.
- Parameter `AbsensiId`, `NimQuery`, `StatusQuery`, dan `TanggalQuery` digunakan ulang melalui `$ref`.

## F. Contoh Request

### 1. Mengambil daftar absensi
```http
GET /api/absensi?status=Hadir&tanggal=2026-12-20
```

### 2. Menambahkan absensi
```http
POST /api/absensi
Content-Type: application/json

{
  "nim": "990000001",
  "namaMahasiswa": "Mahasiswa Uji",
  "tanggal": "2026-12-20",
  "waktuMasuk": "08:00",
  "status": "Hadir",
  "keterangan": "Data uji"
}
```

### 3. Memperbarui status
```http
PATCH /api/absensi/1
Content-Type: application/json

{
  "status": "Izin"
}
```

### 4. Menghapus absensi
```http
DELETE /api/absensi/1
```
Jika berhasil, server mengembalikan `204 No Content` tanpa JSON body.

## G. Contoh Client Sederhana
File `client-contoh.js` menunjukkan pemanggilan API menggunakan `fetch` berdasarkan kontrak. Client memeriksa status HTTP, membaca JSON untuk response yang memiliki body, dan tidak membaca JSON pada status 204.

Jalankan:
```bash
node client-contoh.js
```
Pastikan backend berjalan pada `http://localhost:3000`. Atur `ABSENSI_ID` jika ingin mencoba detail, update, atau delete. Operasi delete pada contoh dibuat tidak aktif secara default agar data tidak terhapus tanpa sengaja.

## H. Review Antarkelompok dan Perbandingan
Dokumen OpenAPI ini disiapkan untuk ditukar dengan kelompok lain. Kelompok penerima diminta membuat client hanya berdasarkan `openapi.yaml`, tanpa melihat kode backend. Setelah itu, bandingkan pemahaman client dengan implementasi dan koleksi test kelompok.

### Checklist review
- [ ] Client menggunakan method dan URL yang benar.
- [ ] Client mengirim query `nim`, `status`, dan `tanggal` dengan format yang benar.
- [ ] Client mengirim field wajib POST dan tipe data yang sesuai.
- [ ] Client hanya mengirim field `status` pada PATCH sesuai kontrak.
- [ ] Client menangani status 400, 404, dan 500.
- [ ] Client tidak mencoba membaca JSON dari response 204.
- [ ] Bentuk `data` dan error dapat dipahami tanpa melihat source code.

### Temuan awal yang berpotensi menimbulkan tafsiran ganda
1. **Format response error:** README Pertemuan 13 menyebut implementasi saat ini belum konsisten mengirim `code`, `details`, dan `requestId`. Kontrak OpenAPI menetapkan ketiganya wajib agar client dapat menangani error secara konsisten. Backend perlu disamakan dengan kontrak.
2. **Status 500:** Peta kasus uji menyebut `DATABASE_ERROR` atau `INTERNAL_ERROR`. Kontrak membolehkan keduanya pada field `code`, tetapi implementasi perlu memilih aturan yang konsisten.
3. **Filter daftar:** Parameter `nim`, `status`, dan `tanggal` tersedia, tetapi aturan kombinasi filter, pencarian parsial NIM, dan pagination belum dijelaskan oleh implementasi/test suite. Kontrak ini menyatakan filter digabungkan; pagination belum tersedia.
4. **Tanggal dan waktu:** `tanggal` ditetapkan `YYYY-MM-DD`, sedangkan `waktuMasuk` ditetapkan `HH:mm`. Backend perlu menggunakan format yang sama.
5. **PATCH:** Koleksi uji hanya memperlihatkan perubahan `status`. Jika backend sebenarnya menerima field lain, field tersebut harus ditambahkan ke kontrak setelah diverifikasi.
6. **DELETE 204:** Client harus menganggap response berhasil tanpa body. Mencoba menjalankan `response.json()` pada response ini dapat menimbulkan error di sisi client.

### Hasil pertukaran dengan kelompok lain
Isi setelah review dilakukan:
- **Nama/nomor kelompok reviewer:** ........................................
- **Apakah client berhasil dibuat hanya dari OpenAPI?:** ........................................
- **Bagian yang masih ambigu:** ........................................
- **Perbaikan kontrak yang disepakati:** ........................................

## I. Catatan Kesesuaian dengan Implementasi
Kontrak ini memisahkan perilaku yang tercantum pada test suite dari bentuk response target yang disarankan. Berdasarkan README Pertemuan 13, implementasi saat ini umumnya mengirim `success` dan `message`, tetapi properti `code`, `details`, dan `requestId` belum konsisten tersedia pada semua error. Karena itu, bagian error response perlu diverifikasi dan diselaraskan pada backend sebelum kontrak dinyatakan sepenuhnya sesuai implementasi.

Status 500 diuji dengan membuat database tidak tersedia pada lingkungan lokal/staging. Jangan merusak database utama hanya untuk pengujian.

## J. Kesimpulan
Kontrak OpenAPI 3.1 ini mendokumentasikan enam endpoint Sistem Informasi Absensi Mahasiswa berdasarkan test suite Pertemuan 13. Penggunaan `components.schemas`, `components.parameters`, `components.responses`, dan `$ref` membantu menjaga struktur request serta response tetap konsisten. Dokumen ini dapat digunakan kelompok lain untuk membuat client tanpa harus membaca kode backend. Hasil review antarkelompok perlu diisi setelah pertukaran dan pengujian benar-benar dilakukan.

## K. Pemanfaatan AI
AI digunakan sebagai alat bantu untuk menyusun struktur awal OpenAPI, merapikan dokumentasi, dan menyiapkan contoh client. Kelompok tetap perlu memeriksa kontrak, mencocokkan setiap field dengan backend, menjalankan test, dan mengisi hasil review berdasarkan pengujian nyata.
