# AKTIVITAS KELOMPOK — PERTEMUAN 13: TESTING REST API

- **Kelompok:** Kelompok 1
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Anggota Kelompok:**
  1. Della Kartika
  2. Nadya Zahra Aulia
  3. Rico Muhammad F
  4. Nabilla Natasya Putri

---

## 1. Tujuan Aktivitas

Merancang peta kasus uji (*Test Case Mapping*), menentukan assertion kontrak response yang tepat, serta menyusun koleksi Postman yang siap dijalankan pada project REST API Absensi Mahasiswa.

## 2. Deskripsi Mini Project

Project yang diuji adalah **REST API Sistem Informasi Absensi Mahasiswa** berbasis Node.js, Express.js 5, TypeScript, Prisma ORM 7, dan SQLite yang telah dilengkapi fitur ketahanan operasional dari Pertemuan 12 (`AppError`, Centralized Error Handler, Prisma Error Mapping, `X-Request-Id`, dan validasi input pada Pertemuan 13).

## 3. Daftar Endpoint

- `GET /health`
- `GET /api/absensi` *(beserta filter opsional `?status=` & `?search=`)*
- `GET /api/absensi/:id`
- `POST /api/absensi`
- `PATCH /api/absensi/:id`
- `DELETE /api/absensi/:id`

## 4. Peta Kasus Uji

Peta kasus uji lengkap (20 skenario mencakup kasus positif, minimal 2 kasus negatif client, dan kondisi kegagalan server/DB untuk setiap endpoint) terdokumentasi di [TEST-CASE-MAPPING.md](TEST-CASE-MAPPING.md).

## 5. Ringkasan Kasus Positif & Negatif

- **Kasus Positif:** Health check `200`, ambil daftar `200`, filter teks case-insensitive `200`, ambil detail berdasarkan ID `200`, tambah absensi baru `201`, perbarui data `200`, hapus data `204` tanpa body.
- **Kasus Negatif:** Filter status tidak valid (`400`), filter search >100 karakter (`400`), ID tidak ditemukan (`404 NOT_FOUND`), format ID non-numerik/nol (`400 VALIDATION_ERROR`), body tidak valid atau `keterangan` 101 karakter (`400 VALIDATION_ERROR`), `anggotaId` tidak terdaftar (`400 VALIDATION_ERROR`), body PATCH kosong (`400 VALIDATION_ERROR`), update/delete ID tidak ada (`404 NOT_FOUND`).

## 6. Assertion yang Diterapkan

Setiap test script `pm.test()` pada koleksi Postman memeriksa HTTP status, properti `success`, `code`, `details` (bila tersedia), isi `data`, kesamaan `body.requestId` dengan header `X-Request-Id`, serta body kosong (`""`) khusus HTTP `204`.

## 7. Cara Menjalankan di Postman

1. Jalankan server project utama dari folder `../Tugas-Test-Suite-Endpoint`:
   ```bash
   cd ../Tugas-Test-Suite-Endpoint
   npm start
   ```
2. Buka aplikasi Postman dan impor:
   - Collection: [pertemuan-13-kelompok.postman_collection.json](pertemuan-13-kelompok.postman_collection.json)
   - Environment: [pertemuan-13-kelompok.postman_environment.json](pertemuan-13-kelompok.postman_environment.json)
3. Aktifkan environment **Pertemuan 13 - Kelompok 1 Environment**, lalu jalankan folder secara berurutan melalui **Collection Runner** (perhatikan bahwa `POST` menyimpan `createdAbsensiId` yang digunakan oleh `PATCH` dan `DELETE` berikutnya agar data utama `id: 3` tetap terjaga).

## 8. Cara Menjalankan Newman

Apabila `newman` terpasang di perangkat:

```bash
newman run pertemuan-13-kelompok.postman_collection.json -e pertemuan-13-kelompok.postman_environment.json
```

## 9. Hasil Pengujian Aktual

- Pemeriksaan CLI lokal (`Get-Command newman`) menunjukkan bahwa **Newman CLI belum terpasang** secara global pada mesin lokal, dan sesuai ketentuan tidak dipasang package tambahan di luar modul.
- Seluruh endpoint serta skenario positif/negatif yang sama pada API telah dijalankan dan diverifikasi 100% melalui test suite otomatis terintegrasi menggunakan `node:test` + Fetch API di folder `../Tugas-Test-Suite-Endpoint/` (**35/35 test lulus, 0 gagal**).

## 10. Kesimpulan

Aktivitas kelompok menghasilkan pemetaan 20 kasus uji pada [TEST-CASE-MAPPING.md](TEST-CASE-MAPPING.md) dan koleksi Postman lengkap beserta script assertion yang selaras dengan implementasi nyata REST API Absensi.
