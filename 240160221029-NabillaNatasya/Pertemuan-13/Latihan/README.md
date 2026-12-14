# Latihan Individu — Pertemuan 13 (Testing REST API)

- **Nama**: Nabilla Natasya Putri
- **NIM**: 240160221029
- **Studi Kasus**: Sistem Informasi Absensi Organisasi/Mahasiswa

## Pembahasan 6 Soal Latihan Modul P13

1. **Endpoint `DELETE /absensi/:id` + Pengujian `204` dan `404`**
   - Endpoint `DELETE /absensi/:id` (role `admin` atau `dosen`) mengembalikan status `204 No Content` saat penghapusan berhasil, dan `404 NOT_FOUND` bila ID belum pernah ada atau sudah dihapus.
   - Teruji pada `tests/integration/absensi.test.ts` sekaligus pembuktian pembatasan role (`403 FORBIDDEN` untuk role `mahasiswa`).

2. **Filter Status Case-Insensitive + Penambahan Tes**
   - `validasiQueryAbsensiParams` pada `src/validation/absensi.validation.ts` memanggil `normalisasiStatus()` sehingga query `?status=hadir` maupun `?status=IZIN` otomatis dinormalisasi ke `"Hadir"` / `"Izin"`.
   - Diuji pada unit test (`tests/unit/validasi.test.ts`) dan integration test (`tests/integration/absensi.test.ts`).

3. **Ketahanan Assertion Terhadap Perubahan Teks Pesan Error (`CONFLICT`)**
   - Seluruh assertion error pada `tests/integration/auth.test.ts` dan `tests/integration/absensi.test.ts` memeriksa `res.status` dan `res.json.code === "CONFLICT"`, bukan kalimat pesan yang bersifat presentasi. Mengubah redaksi pesan dari `"Email sudah terdaftar"` menjadi kalimat lain tetap membuat test lulus.

4. **Pengujian Input Melebihi Batas Panjang Maksimum**
   - Unit test dan integration test mengirim `nama` sepanjang > 100 karakter dan `keterangan` sepanjang > 255 karakter; keduanya menghasilkan status `400` dengan `code: "VALIDATION_ERROR"`.

5. **Observasi Kegagalan Saat Aturan Validasi Diubah**
   - Batas minimum digit NIM ditetapkan `8..15` digit. Bila aturan batas dilonggarkan atau dilanggar (mis. input 7 digit atau `BATAS_NAMA_MAKS` diubah sementara), test unit & integrasi langsung menangkap pelanggaran kontrak. Setelah aturan dipertahankan kembali, suite kembali lulus 100%.

6. **Pengujian Berulang untuk Memastikan Determinisme**
   - `npm test` dijalankan dua kali berturut-turut menggunakan database terisolasi (`prisma/test-<pid>.db`) yang dibersihkan tiap `beforeEach`. Kedua eksekusi menghasilkan jumlah `pass` dan `fail: 0` yang identik.

## Menjalankan Skrip Bukti Latihan
```bash
node --experimental-strip-types test-latihan-13.ts
```
