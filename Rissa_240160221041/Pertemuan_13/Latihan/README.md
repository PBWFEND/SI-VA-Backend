# Latihan Individu — Pertemuan 13 

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## 1. Cara Menjalankan Pengujian

```powershell
npm install
npm test
```

## 2. Ringkasan Perubahan Kode

| File | Perubahan yang Dilakukan |
| :--- | :--- |
| `src/service/buku.service.ts` | Menambahkan fungsi `hapusBuku(id)` untuk menghapus data dari `Map` atau melempar `notFoundError` (`404`). |
| `src/controller/buku.controller.ts` | Mengimpor `hapusBuku` dan menambahkan `handlerHapusBuku` yang mengembalikan status `204 No Content`. |
| `src/routes/buku.routes.ts` | Mengimpor `handlerHapusBuku` dan mendaftarkan route `DELETE /api/buku/:id`. |
| `src/errors/app-error.ts` | Mengubah sementara pesan default `conflictError` menjadi `"Duplikat terdeteksi pada sistem"` (Poin 3). |
| `src/validation/buku.validation.ts` | Menguji perubahan sementara aturan `stokMentah > 0`, lalu mengembalikannya ke `stokMentah >= 0` (Poin 5). |
| `tests/integration/buku.test.ts` | Menambahkan test `DELETE /api/buku/:id` (204 & 404), filter `judul` *case-insensitive*, dan validasi judul 101 karakter (`400`). |
| `tests/unit/validasi.test.ts` | Menambahkan unit test `menerima stok bernilai nol` untuk membuktikan kegagalan saat aturan diubah menjadi `> 0`. |
| `package.json` | Menambahkan script `"test": "node --experimental-strip-types --test tests/**/*.test.ts"`. |

## 2. Cara Menjalankan Pengujian

```powershell
npm install
npm test
```

## 3. Hasil & Dokumentasi (Poin 1–6)

### Poin 1, 2, dan 4 — `DELETE /api/buku/:id`, Filter Judul *Case-Insensitive*, & Judul 101 Karakter
* **Poin 1 (`DELETE /api/buku/:id`):**
  * `✓ menghapus buku yang ada dan mengembalikan 204`
  * `✓ mengembalikan 404 untuk id yang tidak ada`
  
  ![Hasil Pengujian Poin 1](./screenshot/1.png)

---
* **Poin 2 (Filter `judul` tidak membedakan huruf besar/kecil):**
  * `✓ menyaring daftar berdasarkan judul tanpa membedakan huruf besar/kecil`
  ![Hasil Pengujian Poin 2](./screenshot/2.png)

---
* **Poin 4 (Judul 101 karakter ditolak dengan `400`):**
  * `✓ menolak judul sepanjang 101 karakter dengan 400`
![Hasil Pengujian Poin 4](./screenshot/4.png)

---

### Poin 3 — Ubah Teks Pesan `conflictError`
* **Perubahan:** Mengubah pesan default `conflictError` di `src/errors/app-error.ts` menjadi `"Duplikat terdeteksi pada sistem"`.
* **Pengamatan:** Test `menolak judul dan penulis yang sama dengan 409` **tetap lulus** (`pass 24, fail 0`) karena assertion memeriksa `code: "CONFLICT"` dan status `409`, bukan teks pesannya.

![Hasil Pengujian Poin 3](./screenshot/3.1.png)

![Hasil Pengujian Poin 3](./screenshot/3.2.png)

---

### Poin 5 — Eksperimen Aturan `stok > 0` (Gagal lalu Kembali Lulus)
* **Saat diubah ke `stokMentah > 0`:** Test `menerima stok bernilai nol` gagal dengan `AppError` (`statusCode: 400`, `code: 'VALIDATION_ERROR'`).
![Hasil Pengujian Poin 5](./screenshot/5.1.png)
* **Saat dikembalikan ke `stokMentah >= 0`:** Seluruh test kembali lulus (`tests 25, suites 8, pass 25, fail 0`).
![Hasil Pengujian Poin 5](./screenshot/5.2.png)

---

### Poin 6 — Menjalankan `npm test` Dua Kali Berturut-turut

| Metrik | Eksekusi 1 | Eksekusi 2 |
| :--- | :---: | :---: |
| `tests` | `25` | `25` |
| `suites` | `8` | `8` |
| `pass` | `25` | `25` |
| `fail` | `0` | `0` |
| `cancelled` / `skipped` / `todo` | `0` | `0` |
| `duration_ms` | `887.1407 ms` | `863.2907 ms` |

* **Kesimpulan:** Kedua eksekusi menghasilkan ringkasan yang **identik dan deterministik** karena state penyimpanan direset sebelum setiap test oleh `kosongkanToko()` pada `beforeEach`, dan server dijalankan pada port sementara (`port 0`).

![Hasil Pengujian Poin 6](./screenshot/6.1.png)

![Hasil Pengujian Poin 6](./screenshot/6.2.png)