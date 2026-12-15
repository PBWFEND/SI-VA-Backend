# Latihan Individu — Testing REST API (Pertemuan 13)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Penyelesaian 6 Poin Latihan (§19)

1. **`DELETE /api/buku/:id` (`204` dan `404`):** Diimplementasikan pada `Tugas-Test-Suite` dan diuji di [`tests/latihan.test.ts`](./tests/latihan.test.ts) — penghapusan pertama menghasilkan `204`, penghapusan kedua pada ID yang sama menghasilkan `404 NOT_FOUND`.
2. **Filter `judul` case-insensitive:** Pencarian `?judul=CLEAN` cocok dengan buku `"Clean Architecture"` (`200 OK`).
3. **Assertion berbasis `code` (bukan `message`):** Test duplikasi memeriksa `status === 409` dan `code === "CONFLICT"`, sehingga perubahan kalimat pada `message` tidak menyebabkan test rapuh/gagal.
4. **Penolakan judul 101 karakter:** Masukan `"X".repeat(101)` ditolak dengan `400 VALIDATION_ERROR`.
5. **Alur Regresi (`stok >= 0`):** Jika aturan stok diubah sementara menjadi `stok > 0`, test `stok: 0` akan gagal (`400`); setelah aturan dikembalikan ke `stok >= 0`, test kembali lulus (`201 Created`, `stok: 0`).
6. **Eksekusi `npm test` dua kali berturut-turut:** Menghasilkan `tests 15, pass 15, fail 0` secara identik pada Run 1 dan Run 2 karena isolasi `beforeEach(resetDatabase)`.

---

## Hasil Pengujian Aktual (`node --experimental-strip-types --test tests/latihan.test.ts`)

```text
ℹ tests 5
ℹ suites 1
ℹ pass 5
ℹ fail 0
```
