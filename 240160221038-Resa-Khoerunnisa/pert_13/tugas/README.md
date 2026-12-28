
# Praktikum Pertemuan 13 — Testing REST API
## Sistem Informasi Baloh Kopi Adhikari

**Nama:** Resa Khoerunnisa  
**NIM:** 240160221038  
**Program Studi:** Sistem Informasi  
**Fakultas:** Teknologi Informasi  
**Universitas:** Universitas Sebelas April  

---

## 1. Deskripsi Project

Project ini merupakan implementasi pengujian REST API pada Sistem Informasi Baloh Kopi Adhikari. Pengujian dilakukan untuk memastikan setiap endpoint dapat berjalan sesuai kebutuhan, memvalidasi data yang diterima, serta memberikan respons yang tepat ketika terjadi kesalahan.

Proses pengujian menggunakan `node:test` dan `node:assert/strict`, yaitu fitur bawaan Node.js untuk menjalankan pengujian unit dan integrasi tanpa memerlukan library testing tambahan.

## 2. Prasyarat dan Menjalankan Project

Sebelum menjalankan project, pastikan perangkat telah memiliki:

- Node.js versi 22.12 atau lebih baru.
- npm.
- Database SQLite.
- Prisma ORM.

### Instalasi Dependency

Jalankan perintah berikut pada terminal:

```bash
npm install
```

### Menjalankan Database Migration

```bash
npx prisma migrate deploy
```

### Menjalankan Server

```bash
npm start
```

Server berjalan sesuai port yang ditentukan pada konfigurasi environment project.

## 3. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|:----------|:---------|
| Node.js | Menjalankan aplikasi backend |
| Express.js 5 | Membangun REST API |
| TypeScript | Menulis kode dengan sistem tipe data |
| Prisma ORM | Mengelola akses database |
| SQLite | Menyimpan data menu |
| node:test | Menjalankan pengujian |
| node:assert/strict | Memeriksa hasil pengujian |

## 4. Struktur Test

Pengujian dibagi menjadi dua jenis, yaitu unit testing dan integration testing.

| Berkas | Jenis | Cakupan |
|:-------|:------|:--------|
| `tests/unit/validasi.test.ts` | Unit | Menguji fungsi validasi data menu |
| `tests/integration/menu.test.ts` | Integrasi | Menguji endpoint REST API menu melalui HTTP request |
| `tests/helpers.ts` | Pendukung | Menyediakan server sementara, request HTTP, pembacaan response, dan pembersihan data |
| `src/validation/menu.validation.ts` | Validasi | Memeriksa ketentuan input data menu |
| `src/controller/menu.controller.ts` | Controller | Mengatur request dan response API |
| `src/service/menu.service.ts` | Service | Mengelola proses pengambilan, penambahan, perubahan, dan penghapusan menu |

## 5. Endpoint REST API yang Diuji

Berikut endpoint yang digunakan dalam pengujian:

| Method | Endpoint | Keterangan |
|:-------|:---------|:-----------|
| GET | `/menu` | Mengambil seluruh data menu |
| GET | `/menu/:id` | Mengambil menu berdasarkan ID |
| POST | `/menu` | Menambahkan data menu |
| PATCH | `/menu/:id` | Memperbarui data menu |
| DELETE | `/menu/:id` | Menghapus data menu |

Endpoint GET `/menu` juga mendukung pencarian berdasarkan nama menu tanpa membedakan huruf besar dan kecil (*case-insensitive*).

## 6. Kasus Pengujian

Pengujian dilakukan untuk memastikan setiap endpoint dapat menangani kondisi berhasil maupun kondisi kesalahan.

| Endpoint | Kasus yang Diuji |
|:---------|:-----------------|
| GET `/menu` | Berhasil mengambil daftar menu |
| GET `/menu/:id` | ID tidak valid (400) dan menu tidak ditemukan (404) |
| POST `/menu` | Berhasil menambahkan menu, nama terlalu pendek, harga negatif, dan nama lebih dari 100 karakter |
| PATCH `/menu/:id` | Berhasil memperbarui menu, nama tidak valid, dan menu tidak ditemukan |
| DELETE `/menu/:id` | Berhasil menghapus menu, ID tidak valid, dan menu tidak ditemukan |
| GET `/menu?nama` | Pencarian nama menu secara case-insensitive |
| GET `/alamat-tidak-ada` | Endpoint tidak ditemukan dengan kode error `NOT_FOUND` |

## 7. Cara Kerja Pengujian Integrasi

Pengujian integrasi tidak menjalankan `server.ts` secara langsung. Sebagai gantinya, berkas `tests/helpers.ts` menggunakan `app.listen(0, "127.0.0.1")` untuk menjalankan server sementara pada port yang tersedia.

Setiap pengujian mengirimkan HTTP request menggunakan `fetch`. Response yang diterima kemudian diperiksa berdasarkan status HTTP dan isi JSON.

Selain itu, fungsi `bersihkanToko()` dijalankan melalui `beforeEach` untuk menghapus data menu sebelum setiap pengujian. Hal ini dilakukan agar setiap test dimulai dari kondisi database yang bersih dan hasil pengujian tidak dipengaruhi oleh test sebelumnya.

## 8. Menjalankan Pengujian

Untuk menjalankan seluruh unit testing dan integration testing, gunakan perintah:

```bash
npm test
```

Untuk memeriksa kesesuaian tipe data dan mendeteksi kesalahan TypeScript, gunakan:

```bash
npm run typecheck
```

## 9. Hasil Pengujian

| Keterangan | Hasil |
|:-----------|------:|
| Total Test | 24 |
| Test Berhasil | 24 |
| Test Gagal | 0 |
| Test Dilewati | 0 |

Seluruh 24 test case berhasil dijalankan tanpa kegagalan Pemeriksaan TypeScript menggunakan `npm run typecheck` juga berhasil tanpa ditemukan kesalahan.

### Pengujian Konsistensi

Pengujian dijalankan sebanyak dua kali untuk memastikan hasilnya tetap konsisten. Kedua proses menghasilkan jumlah test dan status keberhasilan yang sama.

Percobaan perubahan aturan validasi stok juga dilakukan dengan mengubah kondisi `stok < 0` menjadi `stok <= 0`. Perubahan tersebut menyebabkan pengujian penerimaan stok nol gagal. Setelah kondisi dikembalikan seperti semula, seluruh pengujian kembali berhasil.

## 10. Batasan Pengujian

Pengujian ini berfokus pada validasi data menu dan integrasi endpoint REST API. Database SQLite digunakan sebagai media penyimpanan data selama pengujian.

Pengujian belum mencakup seluruh proses transaksi bisnis, authentication, authorization, maupun pengujian beban. Pengembangan dokumentasi API menggunakan OpenAPI dapat dilakukan pada tahap pembelajaran berikutnya.

## 11. Kesimpulan

Berdasarkan hasil pengujian, REST API Sistem Informasi Baloh Kopi Adhikari telah berhasil diuji melalui unit testing dan integration testing. Seluruh 23 test case berhasil dijalankan tanpa kegagalan. Dengan demikian, pengujian telah membantu memastikan fungsi endpoint, validasi data, dan penanganan kesalahan berjalan sesuai dengan kebutuhan project.
