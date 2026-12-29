# Latihan 5 — Pengujian Regresi Aturan Batas

## 1. Tujuan
Membuktikan bahwa test suite yang baik mampu langsung mendeteksi regresi apabila aturan bisnis/validasi berubah secara tidak sengaja.

## 2. Langkah Pengerjaan & Penyesuaian Aturan Bisnis
1. Karena project absensi tidak memiliki field `stok` seperti contoh buku pada modul, digunakan aturan batas nyata pada project yaitu batas maksimal panjang `keterangan` (`<= 100` karakter: panjang tepat 100 diterima, panjang 101 ditolak).
2. **Tahap 1 (Kondisi Awal):** Menjalankan `npm test` — seluruh **35/35 test lulus**.
3. **Tahap 2 (Simulasi Bug Regresi):** Mengubah sementara kondisi pada [absensiValidation.ts](../Tugas-Test-Suite-Endpoint/src/validation/absensiValidation.ts) dari `keterangan.trim().length > MAX_KETERANGAN_LENGTH` menjadi `keterangan.trim().length >= MAX_KETERANGAN_LENGTH` (analog dengan perubahan batas `>=` menjadi `>` pada aturan stok).
4. **Tahap 3 (Pengujian saat Bug Aktif):** Menjalankan `npm test` untuk memverifikasi test gagal mendeteksi kerusakan batas 100 karakter.
5. **Tahap 4 (Perbaikan & Verifikasi Ulang):** Mengembalikan operator menjadi `>` dan menjalankan `npm test` kembali.

## 3. Bukti Kegagalan Nyata Saat Regresi Terjadi
Saat `>= MAX_KETERANGAN_LENGTH` diterapkan sementara, `npm test` berakhir dengan **exit code 1 (`pass 32, fail 3`)**, menggagalkan 3 test pelindung batas:
1. `tests/integration/absensi.test.ts:163:5` — `✖ [Positif Regresi Batas] menerima keterangan sepanjang tepat 100 karakter` (`400 !== 201`)
2. `tests/integration/latihan.test.ts:156:3` — `✖ Latihan 5 — Test regresi melindungi batas maksimal 100 karakter agar tidak rusak` (`400 !== 201`)
3. `tests/unit/absensiValidation.test.ts:84:5` — `✖ mem-parsing input POST yang valid termasuk batas tepat 100 karakter pada keterangan` (`Error [AppError]: Keterangan absensi maksimal 100 karakter`, `actualLength: 100`)

## 4. Hasil Setelah Perbaikan Kode
Setelah kondisi dikembalikan ke `> MAX_KETERANGAN_LENGTH`, `npm test` kembali lulus **35/35 (`fail 0`)**.

## 5. Kesimpulan
Test regresi berhasil melindungi aturan batas `keterangan <= 100` karakter secara efektif di lapisan unit maupun integrasi tanpa mengubah assertion.
