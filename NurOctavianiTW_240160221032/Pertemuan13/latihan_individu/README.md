# Latihan Individu — Pertemuan 13
## Test DELETE, Filter Case-Insensitive, Assertion Berbasis `code`, Uji Regresi, dan Determinisme

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Studi Kasus:** Sistem Informasi Perpustakaan

---

## 1. Implementasi Kasus Uji Latihan pada `tugas_test_suite`

1. **Test `DELETE /buku/:id` dan `DELETE /anggota/:id`:**
   - Menghapus buku oleh `petugas` menghasilkan `204 No Content` dan memastikan `GET /buku/:id` berikutnya mengembalikan `404 NOT_FOUND`.
   - Menghapus ID yang tidak ada mengembalikan `404 NOT_FOUND`.
   - Menghapus anggota oleh `petugas` ditolak `403 FORBIDDEN`, sedangkan oleh `admin` berhasil `204 No Content`.
2. **Filter `judul` Case-Insensitive (`GET /buku?judul=clean`):**
   - Buku `"Clean Code"` berhasil ditemukan menggunakan query huruf kecil `?judul=clean` karena pencarian `judul` pada SQLite (`contains` Prisma / `LIKE`) bersifat *case-insensitive* untuk karakter ASCII.
3. **Assertion Berbasis `code` (Bukan `message`):**
   - Seluruh assertion error memeriksa `body.code` (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`) dan `body.details` / `body.requestId`. Dengan cara ini, penyuntingan redaksi kalimat `message` tidak merusak test suite selama kontrak kode error tetap stabil.
4. **Uji Regresi (`stok: 0`):**
   - Test unit `validasiDataBuku` dan integration test `POST /buku` memastikan `stok: 0` tetap diterima (`201 Created`). Jika aturan diubah sementara menjadi `stok > 0`, kedua test langsung gagal dan menangkap regresi sebelum kode dirilis; setelah dikembalikan ke `stok >= 0`, seluruh test kembali lulus.
5. **Menjalankan `npm test` Dua Kali Berturut-turut:**
   - Karena setiap suite menggunakan isolasi database (`beforeEach` membersihkan tabel `Pengguna`, `Buku`, `Anggota`) dan `app.listen(0, "127.0.0.1")` pada port dinamis, eksekusi `npm test` run ke-1 dan run ke-2 menghasilkan jumlah test lulus yang identik (**0 gagal**).

---

## 2. Bukti Eksekusi `npm test` Dua Kali Berturut-turut

Hasil aktual eksekusi dari `Pertemuan13/tugas_test_suite/`:
- **Run 1:** `22` tests, `11` suites, `22` pass, `0` fail (`duration_ms 7108.6786`).
- **Run 2:** `22` tests, `11` suites, `22` pass, `0` fail (`duration_ms 9704.5451`).

> Ringkasan keluaran terminal lengkap tercantum pada [README.md](../tugas_test_suite/README.md).
