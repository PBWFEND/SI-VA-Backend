# LATIHAN INDIVIDU PERTEMUAN 14
## Dokumentasi API dan Integrasi Client

**Identitas Mahasiswa**
- Nama: Resa Khoerunnisa
- NIM: 240160221038
- Program Studi: Sistem Informasi
- Fakultas: Teknologi Informasi
- Universitas: Universitas Sebelas April
---
## 1. Deskripsi

Latihan individu Pertemuan 14 membahas dokumentasi API menggunakan OpenAPI 3.1 dan integrasi API Client. Dokumentasi digunakan untuk menjelaskan endpoint, parameter, struktur request, serta response yang dihasilkan oleh API.

Studi kasus yang digunakan adalah Sistem Informasi Manajemen Baloh Kopi Adhikari.

## 2. Tujuan Latihan

1. Memahami struktur dokumentasi OpenAPI.
2. Menambahkan dan menyesuaikan properti pada schema.
3. Mendokumentasikan response error API.
4. Memahami hubungan dokumentasi dengan validasi backend.
5. Menguji API Client menggunakan kontrak OpenAPI.
6. Mendokumentasikan endpoint DELETE.

## 3. Pengerjaan Latihan

### Latihan 1 — Menambahkan Properti Opsional

Menambahkan properti `deskripsi` sebagai field opsional pada schema `Menu`, `MenuInput`, dan `MenuUpdate`.

Properti tersebut memiliki tipe data string dengan batas maksimal 255 karakter. Field tidak dimasukkan ke dalam bagian `required` karena bersifat opsional.

### Latihan 2 — Menambahkan Response 429

Menambahkan dokumentasi response HTTP 429 (Too Many Requests) pada endpoint POST `/menu`.

Response menjelaskan kondisi ketika permintaan API melebihi batas yang ditentukan oleh Rate Limit.

### Latihan 3 — Mengubah Contoh ErrorResponse

Mengubah contoh nilai `code` pada schema `ErrorResponse` menjadi `INTERNAL`.

Setelah perubahan dilakukan, pengujian menggunakan `npm test` berhasil dengan 24 pengujian lulus dan 0 gagal.

### Latihan 4 — Mengubah Batas Maksimal Nama Menu

Mengubah nilai `maxLength` dari 100 menjadi 50 pada schema `Menu`, `MenuInput`, dan `MenuUpdate`.

Pengujian tetap menghasilkan 24 pengujian lulus dan 0 gagal. Hal ini menunjukkan bahwa pengujian backend belum tentu memeriksa kesesuaian dokumentasi OpenAPI dengan aturan validasi backend.

### Latihan 5 — Menjalankan API Client Dua Kali

Menjalankan API Client menggunakan perintah:

```bash
npm run client
```

Pada percobaan pertama, kedua request berhasil dengan status 200 dan schema response dinyatakan valid.

Pada percobaan kedua, request pertama berhasil dengan status 200, sedangkan request kedua mendapatkan status 429 karena terkena pembatasan Rate Limit.

Dari percobaan tersebut dapat diketahui bahwa Rate Limit membatasi jumlah permintaan API dalam periode tertentu.

### Latihan 6 — Dokumentasi Endpoint DELETE

Memastikan dokumentasi endpoint DELETE `/menu/{id}` memiliki kemungkinan response:

- 204: Menu berhasil dihapus.
- 404: Menu tidak ditemukan.

Endpoint tersebut sudah tersedia pada dokumentasi OpenAPI proyek sehingga tidak perlu menambahkan implementasi backend baru.

## 4. Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma
- SQLite
- OpenAPI 3.1
- npm

## 5. Pengujian

Pengujian dilakukan menggunakan beberapa perintah berikut:

| Perintah | Hasil |
|---|---|
| `npm run typecheck` | Berhasil, tanpa error |
| `npm test` | 24 lulus, 0 gagal |
| `npm run client` | Berhasil pada percobaan pertama |
| `npm run client` kedua | Request kedua terkena HTTP 429 |

## 6. Kesimpulan

Berdasarkan pengerjaan latihan individu Pertemuan 14, dokumentasi API OpenAPI dapat digunakan untuk menjelaskan struktur endpoint, schema, dan kemungkinan response. Integrasi API Client juga membantu memeriksa kesesuaian response API dengan kontrak yang telah didokumentasikan. Selain itu, pengujian menunjukkan pentingnya menjaga kesesuaian dokumentasi dengan implementasi backend serta memahami fungsi Rate Limit dalam membatasi permintaan API.