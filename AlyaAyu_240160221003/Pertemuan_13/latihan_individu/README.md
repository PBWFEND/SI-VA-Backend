# Latihan Individu — Pertemuan 13 (Testing REST API)

- **Nama:** Alya Ayu Meysha
- **NIM:** `240160221003`
- **Kelas:** SI-VA

---

## Ringkasan Implementasi

Mengimplementasikan pengujian otomatis REST API menggunakan `node:test` dan `node:assert/strict` (beserta koleksi Postman di [`postman/`](postman/perpustakaan.postman_collection.json)) pada aplikasi buku in-memory (`Map`) yang memisahkan ekspor `app` ([`app.ts`](app.ts)) dari `app.listen()` ([`server.ts`](server.ts)).

---

## Jawaban Latihan Individu (Bagian 19 Modul)

### 1. Penambahan Endpoint `DELETE /api/buku/:id` + Test `204` dan `404`

- `hapusBuku(id)` ditambahkan pada [`src/service/buku.service.ts`](src/service/buku.service.ts), dipanggil oleh `handlerHapusBuku` di [`src/controller/buku.controller.ts`](src/controller/buku.controller.ts), dan dipasang di `bukuRoutes.delete("/:id", handlerHapusBuku)` pada [`src/routes/buku.routes.ts`](src/routes/buku.routes.ts).
- Pada [`tests/integration/buku.test.ts`](tests/integration/buku.test.ts):
  - Menghapus buku yang ada mengembalikan HTTP `204` tanpa body, dan request `GET /api/buku/1` setelahnya mengembalikan `404`.
  - Menghapus ID yang tidak ada (`DELETE /api/buku/999`) mengembalikan HTTP `404` dengan `code: "NOT_FOUND"`.

### 2. Pengujian Filter `judul` Case-Insensitive

- `daftarBuku` pada [`src/service/buku.service.ts`](src/service/buku.service.ts) membandingkan `buku.judul.toLowerCase().includes(judulCari)`.
- Ditambahkan kasus uji di [`tests/integration/buku.test.ts`](tests/integration/buku.test.ts): buku `"Clean Code"` dicari dengan `?judul=cLeAn`, menghasilkan status `200` dan array `data` berisi buku `"Clean Code"`.

### 3. Mengubah Pesan `conflictError` — Test Tetap Lulus Karena Assertion Memakai `code`

- Pesan `conflictError` diubah menjadi `"Kombinasi judul dan penulis buku sudah tersimpan sebelumnya"` pada [`src/service/buku.service.ts`](src/service/buku.service.ts) dan `"Data buku sudah terdaftar di toko"` pada [`src/errors/app-error.ts`](src/errors/app-error.ts).
- Seluruh test tetap lulus karena test memeriksa kontrak stabil `assert.equal(isi.code, "CONFLICT")` dan `status === 409`, bukan mencocokkan kalimat teks pada `message`.

### 4. Penolakan Judul 101 Karakter (HTTP `400`)

- Ditambahkan pada unit test [`tests/unit/validasi.test.ts`](tests/unit/validasi.test.ts) dan integration test [`tests/integration/buku.test.ts`](tests/integration/buku.test.ts): input `judul: "A".repeat(101)` ditolak dengan `AppError` status `400`, `code: "VALIDATION_ERROR"`, dan `details: ["judul maksimal 100 karakter"]`.

### 5. Bukti Siklus Regresi Aturan Stok (`> 0` Gagal -> `>= 0` Lulus)

1. Saat aturan sementara pada [`src/validation/buku.validation.ts`](src/validation/buku.validation.ts) diubah menjadi `stokMentah > 0`, `npm test` langsung gagal (`pass 23, fail 2, exit code 1`):
   - `tests/integration/buku.test.ts`: `POST /api/buku` dengan `stok: 0` gagal (`400 !== 201`).
   - `tests/unit/validasi.test.ts`: `validasiDataBuku` menolak `stok: 0` (`VALIDATION_ERROR: stok harus berupa bilangan bulat non-negatif`).
2. Setelah aturan dikembalikan menjadi `stokMentah >= 0`, seluruh `25` test kembali lulus (`pass 25, fail 0`).

### 6. Menjalankan `npm test` Dua Kali Berturut-turut (Determinisme)

Karena `beforeEach(() => bersihkanToko())` selalu mengosongkan `Map` dan mengulang `urutanId = 1` serta port memakai `0` (`127.0.0.1`), hasil kedua eksekusi identik secara fungsional:

```text
Run 1: ℹ tests 25 | ℹ suites 8 | ℹ pass 25 | ℹ fail 0
Run 2: ℹ tests 25 | ℹ suites 8 | ℹ pass 25 | ℹ fail 0
```

TypeScript check (`npm run typecheck` / `tsc --noEmit`) juga lulus dengan `exit code 0`.
