# Latihan Individu — Pertemuan 14: Dokumentasi OpenAPI 3.1 dan Client Kontrak

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Kelas:** SI-VA
- **Mata Kuliah:** Praktikum Backend Web Framework

---

## Deskripsi Folder

Folder ini berisi proyek latihan terfokus (`code/pertemuan-14` dengan penyimpanan Map dalam memori) untuk mempraktikkan seluruh 6 poin **Latihan Individu** pada Modul Pertemuan 14 (`14-Pertemuan-14.md`).

```powershell
npm install
npm run typecheck
npm test
```

---

## Hasil Pengerjaan 6 Poin Latihan Individu

### 1. Penambahan Field Opsional `penerbit` pada `Buku`, `BukuBaru`, Validasi, dan Contoh
- **Implementasi permanen pada kode latihan:**
  - `src/validation/buku.validation.ts`: tipe `DataBuku` dan fungsi `validasiDataBuku` menerima field opsional `penerbit` (`string`, `trim()`, non-kosong, maksimal 80 karakter).
  - `src/docs/openapi.ts`: skema `Buku`, `BukuBaru`, serta `contohBuku` diperbarui dengan properti opsional `penerbit`.
  - `tests/unit/dokumen.test.ts`: test unit memverifikasi `BukuBaru` tetap menerima payload **tanpa** `penerbit`, menerima payload **dengan** `penerbit`, dan menolak `penerbit` string kosong `""`.

### 2. Eksperimen Penambahan Status `429` pada `POST /api/buku`
- **Analisis eksperimen:** Jika status `429 RATE_LIMITED` ditambahkan pada dokumen `POST /api/buku` padahal route/middleware pada proyek latihan belum memasang rate limiter, client berbasis kontrak akan mempersiapkan penanganan `429` terhadap perilaku yang belum ada (ketidaksinkronan antara kontrak dan implementasi).
- **Status akhir:** Dokumentasi `latihan-individu` dikembalikan bersih agar hanya mencantumkan status `201`, `400`, dan `409` yang benar-benar dihasilkan endpoint latihan. (Sedangkan pada mini project `tugas-dokumentasi-api/`, `429` hanya didokumentasikan secara aktif dan memang terjadi lewat middleware `express-rate-limit`).

### 3. Mengubah Contoh `ResponsError` ke `INTERNAL`
- **Pengamatan:** Saat `contohError.code` diuji bernilai `"INTERNAL"`, `cocokSkema(skema("ResponsError"), contoh, ...)` tetap bernilai `true` karena `ResponsError.properties.code.enum` mencakup `["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"]` dan skema tidak membatasi kecocokan antar-field seperti `code` terhadap isi teks `details`.

### 4. Eksperimen Mengubah `maxLength` Judul menjadi `50`
- **Pengamatan:** Walaupun `maxLength` judul pada dokumen OpenAPI diturunkan sementara menjadi `50`, test contoh tetap lulus karena panjang `"Clean Code"` hanya `10` karakter (`<= 50`) dan test batas panjang memakai string `"x".repeat(101)` (`> 50` sekaligus `> 100`).
- **Mengapa berbahaya:** Client yang membaca kontrak mengira batas judul hanya 50 karakter dan menolak input valid sepanjang 51–100 karakter di sisi UI sebelum dikirim, padahal validasi backend (`validasiDataBuku`) mengizinkan hingga `100` karakter.
- **Status akhir:** `maxLength` pada `src/docs/openapi.ts` telah **dipulihkan ke `100`** agar kembali identik dengan aturan validasi.

### 5. Perbandingan Menjalankan `npm run client` Dua Kali Berturut-turut
Pengujian dilakukan saat `npm start` berjalan pada `http://localhost:3014`:

- **Eksekusi ke-1 (berhasil penuh):**
  ```text
  1. Kontrak: OpenAPI 3.1.0, 5 path
  2. Kesehatan: status 200
  3. Buat buku: status 201
  4. Daftar buku: status 200
  5. Detail buku: status 200
  6. Validasi gagal: status 400, skema error sesuai
  7. Contoh skema benar: true
  8. Contoh skema salah: false
  ```
- **Eksekusi ke-2 (terhadap instance server yang sama):**
  ```text
  1. Kontrak: OpenAPI 3.1.0, 5 path
  2. Kesehatan: status 200
  {"waktu":"2026-12-11T14:24:33.021Z","tingkat":"warn","pesan":"Buku dengan judul dan penulis tersebut sudah ada","requestId":"1aaa679e-55e6-4a19-91b3-a7fa0ca5babd","statusCode":409,"code":"CONFLICT"}
  client gagal: Response tidak sesuai dengan skema ResponsBuku
  ```
- **Analisis perbandingan:** Karena penyimpanan Map in-memory sudah menyimpan buku `"Clean Code"` dari eksekusi pertama, permintaan `POST /api/buku` yang sama pada eksekusi kedua memicu duplikat (`409 CONFLICT`) beserta `requestId` UUID baru (`1aaa679e-...`), sehingga langkah ke-3 pada `client.ts` yang mengharapkan skema `ResponsBuku` gagal verifikasi kontrak secara eksplisit dan aman.

### 6. Eksperimen Dokumentasi `DELETE /api/buku/{id}` (`204`, `404`) Tanpa Implementasi
- **Analisis eksperimen:** Mendokumentasikan endpoint yang belum ada route-nya menyebabkan test struktur unit tetap lulus (karena setiap `summary`, `operationId`, dan deskripsi respons terisi), namun merusak kepercayaan tim client karena request ke endpoint tersebut akan menerima `404 Endpoint tidak ditemukan` dari middleware not-found alih-alih `204` penghapusan data.
- **Status akhir:** Dokumen OpenAPI pada `latihan-individu` dijaga agar hanya memuat 5 path yang benar-benar terimplementasi.

---

## Ringkasan Pengujian Terverifikasi

- `npm run typecheck` (`tsc --noEmit`): **PASS** (exit code `0`).
- `npm test`: **24/24 test PASS** (`0 fail`, `0 skipped`, durasi `1108.1579 ms`) pada `tests/unit/dokumen.test.ts` dan `tests/integration/integrasi.test.ts`.
