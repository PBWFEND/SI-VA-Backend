# LATIHAN INDIVIDU — PERTEMUAN 14: DOKUMENTASI API DAN INTEGRASI CLIENT

- **Nama:** Della Kartika
- **NIM:** 240160221008
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Acuan:** Kode referensi resmi dosen (`code/pertemuan-14`, resource `Buku` — API Perpustakaan)

---

## 1. Tujuan & Struktur Latihan

Folder `Latihan-Individu/` berisi proyek API Perpustakaan (resource `Buku`) yang terpisah dari proyek mini **Sistem Informasi Absensi Mahasiswa** (pada `../Tugas-OpenAPI-dan-Client-Absensi/`) guna mengerjakan enam latihan materi Pertemuan 14 secara bersih:

- `app.ts` & `server.ts` — Aplikasi Express 5 & server demonstrasi port `3014`
- `client.ts` — Client integrasi berbasis kontrak OpenAPI & pemeriksa skema
- `src/docs/skema.ts` — Pemeriksa skema (`type`, `required`, `properties`, `items`, `enum`, batas nilai, `$ref`)
- `src/docs/openapi.ts` — Dokumen OpenAPI 3.1.0
- `src/docs/halaman.ts` — Pembentuk halaman HTML `/docs`
- `src/routes/docs.routes.ts` — Route `/openapi.json` & `/docs`
- `src/validation/buku.validation.ts`, `src/service/buku.service.ts`, `src/controller/buku.controller.ts`, `src/routes/buku.routes.ts`
- `src/errors/app-error.ts`, `src/errors/error-handler.ts`, `src/middleware/*`
- `tests/unit/dokumen.test.ts` & `tests/integration/integrasi.test.ts`

---

## 2. Pembahasan & Hasil Keenam Latihan

### Latihan 1 — Field Opsional `penerbit`
- **Perubahan:** Menambahkan properti opsional `penerbit` (`type: "string"`, `minLength: 1`, `maxLength: 80`) pada skema `Buku` dan `BukuBaru` di [src/docs/openapi.ts](src/docs/openapi.ts), tanpa memasukkannya ke daftar `required`.
- **Validasi & Contoh:** Memperbarui tipe `DataBuku` dan fungsi `validasiDataBuku()` di [src/validation/buku.validation.ts](src/validation/buku.validation.ts) agar menerima buku tanpa `penerbit`, maupun dengan `penerbit` (trimmed, maksimal 80 karakter), serta memperbarui `contohBuku` dan contoh `BukuBaru`.
- **Pengujian:** Unit test dan integration test membuktikan `POST /api/buku` berhasil (`201`) baik saat mengirim maupun tidak mengirim field `penerbit`.

### Latihan 2 — Status `429` pada Dokumentasi `POST /api/buku`
- **Perubahan:** Menambahkan respons `"429"` pada operasi `post` di path `/api/buku` dalam [src/docs/openapi.ts](src/docs/openapi.ts) dengan deskripsi *"Terlalu banyak request pembuatan buku dalam rentang waktu singkat"*, skema `$ref: "#/components/schemas/ResponsError"`, serta contoh payload berkode `RATE_LIMITED` (dan mendaftarkan `"RATE_LIMITED"` pada `enum` kode error `ResponsError`).
- **Catatan:** Sesuai instruksi latihan, tidak dipasang rate limiter pada implementasi endpoint; status `429` hanya ditambahkan sebagai dokumentasi kontrak.
- **Pengujian:** Unit test `"Latihan 2: POST /api/buku mendokumentasikan status 429 dengan skema ResponsError"` lulus (`pass`).

### Latihan 3 — Contoh `ResponsError` Berkode `INTERNAL`
- **Perubahan:** Contoh pada skema `ResponsError` (`skema.ResponsError.example`) di [src/docs/openapi.ts](src/docs/openapi.ts) diubah memakai `code: "INTERNAL"` dan pesan `"Terjadi kesalahan pada server"`.
- **Pengujian & Pembuktian:** Menjalankan `npm run test:unit`; test `"Latihan 3: contoh ResponsError berkode INTERNAL tetap sesuai dengan skemanya"` lulus (`pass`) karena nilai `"INTERNAL"` termasuk dalam `enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "RATE_LIMITED", "INTERNAL"]`.

### Latihan 4 — Batas `maxLength` Judul = 50 pada Dokumen
- **Perubahan:** Mengubah `maxLength` field `judul` pada skema `Buku`, `BukuBaru`, serta parameter query `judul` di [src/docs/openapi.ts](src/docs/openapi.ts) menjadi `50`, sementara validasi backend di [src/validation/buku.validation.ts](src/validation/buku.validation.ts) tetap membatasi `judul.length > 100`.
- **Pengujian:** Test contoh skema (`"Clean Code"` sepanjang 10 karakter) tetap **LULUS** karena `10 <= 50`.
- **Penjelasan Mengapa Ini Berbahaya:**
  Test contoh hanya membuktikan bahwa **contoh statis** di dokumen memenuhi aturan skema terbaru. Test contoh tidak membandingkan aturan dokumen dengan aturan kode backend. Akibatnya, ketika `judul` sepanjang 60 karakter dikirim:
  1. Dokumen OpenAPI (`maxLength: 50`) mengatakan input itu **tidak valid** sehingga client menolaknya atau tidak mengharapkan lolos.
  2. Validasi backend (`> 100`) tetap **menerimanya** (lolos).
  Sebaliknya, jika skema dokumen lebih longgar daripada validasi backend, client akan mengira data valid lalu terkejut menerima HTTP `400`. Perubahan aturan validasi harus selalu disinkronkan antara kode validasi, dokumen OpenAPI, dan test kasus uji batas nilai.

### Latihan 5 — Menjalankan `npm run client` Dua Kali Berturut-turut
Server dinyalakan pada port `3014` (`npm start`), lalu `npm run client` dijalankan dua kali terhadap instance server yang sama:

**Eksekusi Pertama (`Exit code: 0`):**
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

**Eksekusi Kedua (`Exit code: 1`):**
```text
1. Kontrak: OpenAPI 3.1.0, 5 path
2. Kesehatan: status 200
client gagal: Response tidak sesuai dengan skema ResponsBuku
```

- **Perbedaan Output & Analisis:**
  Pada eksekusi kedua, data `"Clean Code"` oleh `"Robert Martin"` sudah tersimpan di memori `Map` server dari eksekusi pertama, sehingga request langkah ke-3 (`POST /api/buku`) ditolak server dengan status **409 Conflict** dan body bertipe `ResponsError`. Pemeriksaan `pastikanStatus()` meloloskan `409` karena `409` memang terdokumentasi di OpenAPI, tetapi pemeriksaan berikutnya `pastikanSkema("ResponsBuku", buku.body)` segera mendeteksi bahwa body bukan `ResponsBuku` dan menghentikan client secara aman sebelum data error dipakai lebih jauh.
- **Kesimpulan:** Validasi kontrak di client mencegah terjadinya *runtime error* (`TypeError` ketika membaca field yang tidak ada) dan menunjukkan perlunya penanganan cabang berdasarkan HTTP status/kode error (atau pembersihan data uji antara eksekusi).

### Latihan 6 — Dokumentasi `DELETE /api/buku/{id}`
- **Perubahan:** Menambahkan operasi `delete` di path `/api/buku/{id}` pada [src/docs/openapi.ts](src/docs/openapi.ts) dengan parameter path `id` (`integer`, `minimum: 1`, `required: true`) dan dua respons:
  - `204`: `"Buku berhasil dihapus; server mengembalikan response kosong tanpa body JSON."` (dengan header `X-Request-Id`, tanpa `content`).
  - `404`: `"Buku dengan id tersebut tidak ditemukan untuk dihapus"` (memakai `$ref: "#/components/schemas/ResponsError"` dan contoh `code: "NOT_FOUND"`).
- **Catatan:** Endpoint `DELETE` hanya didokumentasikan sesuai instruksi latihan tanpa mengubah route `buku.routes.ts`.
- **Pengujian:** Unit test dan integration test `/docs` memverifikasi bahwa `DELETE /api/buku/{id}` dengan status `204` dan `404` tercantum pada dokumen dan halaman HTML.

---

## 3. Cara Menjalankan & Hasil Pengujian

```bash
cd Della-Kartika-240160221008/Pertemuan-14/Latihan-Individu
npm install
npm run typecheck
npm test
```

Untuk demo server dan client (gunakan 2 terminal):
```bash
# Terminal 1
npm start

# Terminal 2
npm run client
```

**Hasil Pemeriksaan Terakhir:**
- `npm run typecheck` (`tsc --noEmit`): **Lulus (0 error)**
- `npm test` (unit + integration test): **22 test dijalankan, 22 lulus, 0 gagal** (`612.54 ms`)
