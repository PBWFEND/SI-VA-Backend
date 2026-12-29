# Latihan 6 — Konsistensi Hasil Pengujian Berulang (Determinisme)

## 1. Tujuan
Memastikan seluruh unit dan integration test menghasilkan jumlah pass/fail yang identik ketika dijalankan berulang kali tanpa bergantung pada urutan eksekusi maupun menyisakan data kotor pada database.

## 2. Langkah Pengerjaan
1. Menggunakan isolasi database khusus pengujian (`prisma/test.db`) melalui `.env.test` dan fungsi `resetTestDatabase()` yang dipanggil pada `beforeEach()` di setiap suite integrasi.
2. Menjalankan `npm test` sebanyak dua kali secara berturut-turut dari folder `Pertemuan-13/Tugas-Test-Suite-Endpoint/`.

## 3. Perbandingan Hasil Pengujian Aktual

| Metrik | Pengujian Pertama (`RUN 1`) | Pengujian Kedua (`RUN 2`) |
|---|---:|---:|
| Perintah | `npm test` | `npm test` |
| Total Suite (`suites`) | 14 | 14 |
| Total Test (`tests`) | 35 | 35 |
| Berhasil (`pass`) | **35** | **35** |
| Gagal (`fail`) | **0** | **0** |
| Dilewati (`skipped`) | 0 | 0 |
| Durasi Total (`duration_ms`) | 1653.7952 ms | 1606.7835 ms |
| Status Exit Code | `0` | `0` |

## 4. Pemeriksaan Data Sisa
- `beforeEach(resetTestDatabase)` selalu mereset tabel `absensi` dan `anggota` pada `test.db` sebelum setiap test kasus integrasi sehingga selalu dimulai dengan tepat 2 data `Anggota` (`id: 1, 2`) dan 2 data `Absensi` (`id: 1, 2`).
- Database utama `prisma/dev.db` tidak tersentuh oleh test berkat validasi `ensureIsolatedTestDatabase()` di [helpers.ts](../Tugas-Test-Suite-Endpoint/tests/helpers.ts).

## 5. Kesimpulan
Seluruh 35 test berjalan konsisten (**35 pass, 0 fail**) pada kedua eksekusi berurutan, sehingga test suite terbukti **deterministik** dan terisolasi penuh.
