# LATIHAN INDIVIDU — PERTEMUAN 13: TESTING REST API

- **Nama:** Della Kartika
- **NIM:** 240160221008
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Materi:** Testing REST API (Latihan 1–6)

---

## 1. Tujuan Latihan
Mempraktikkan penulisan pengujian terstruktur untuk REST API menggunakan test runner bawaan Node.js (`node:test`), `node:assert/strict`, dan Fetch API pada project nyata (Sistem Informasi Absensi Mahasiswa) yang berada di folder `../Tugas-Test-Suite-Endpoint/`.

## 2. Teknologi yang Digunakan
- Node.js `v24.15.0` (mendukung `--experimental-strip-types` dan `--env-file`)
- Express.js 5 (`^5.3.0`)
- TypeScript (`^7.0.2`)
- Prisma ORM 7 (`^7.10.1`) + SQLite
- `node:test` & `node:assert/strict`

## 3. Penjelasan & Penyesuaian Enam Latihan

| No | Latihan | Penyesuaian terhadap Resource `absensi` | File Dokumentasi |
|---:|---|---|---|
| 1 | Menambahkan/Menguji Endpoint `DELETE` | Menggunakan endpoint nyata `DELETE /api/absensi/:id` (204 tanpa body & 404 NOT_FOUND) | [latihan-1-delete-endpoint.md](latihan-1-delete-endpoint.md) |
| 2 | Filter Tidak Sensitif Huruf Besar/Kecil | Project tidak memiliki `judul`, sehingga diterapkan filter `?search=` & `?status=` pada `GET /api/absensi` | [latihan-2-filter-judul.md](latihan-2-filter-judul.md) |
| 3 | Pengujian Conflict Error | Menggunakan `AppError.conflict()` & Prisma `P2002` dengan assertion pada `code: "CONFLICT"` | [latihan-3-conflict.md](latihan-3-conflict.md) |
| 4 | Validasi Teks 101 Karakter | Project tidak memiliki `judul`, sehingga aturan maksimal 100 karakter diterapkan pada field `keterangan` | [latihan-4-validasi-panjang.md](latihan-4-validasi-panjang.md) |
| 5 | Pengujian Regresi | Menggunakan aturan batas `keterangan <= 100` (diubah sementara menjadi `< 100` -> 3 test gagal -> diperbaiki) | [latihan-5-regresi.md](latihan-5-regresi.md) |
| 6 | Konsistensi Hasil Test (`npm test` x2) | Menjalankan `npm test` dua kali berurutan pada `test.db` yang direset oleh `beforeEach()` | [latihan-6-test-berulang.md](latihan-6-test-berulang.md) |

## 4. Daftar Test yang Dibuat (di `Tugas-Test-Suite-Endpoint/tests/`)
- Unit tests: [tests/unit/absensiValidation.test.ts](../Tugas-Test-Suite-Endpoint/tests/unit/absensiValidation.test.ts) (11 test case)
- Integration tests endpoint utama: [tests/integration/absensi.test.ts](../Tugas-Test-Suite-Endpoint/tests/integration/absensi.test.ts) (19 test case)
- Integration tests khusus Latihan 1–5: [tests/integration/latihan.test.ts](../Tugas-Test-Suite-Endpoint/tests/integration/latihan.test.ts) (5 test case)

## 5. Hasil Pengujian Aktual & Bukti Regresi
- **Test Regresi (Latihan 5):** Ketika aturan `> 100` diubah sementara menjadi `>= 100`, `npm test` gagal pada tepat 3 test pelindung batas (`pass 32, fail 3`, exit code 1). Setelah diperbaiki kembali, seluruh test lulus.
- **Test Konsistensi (Latihan 6):**
  - Run 1: **35 test dijalankan, 35 lulus, 0 gagal** (`1653.80 ms`)
  - Run 2: **35 test dijalankan, 35 lulus, 0 gagal** (`1606.78 ms`)

## 6. Kesimpulan
Keenam latihan individu berhasil diimplementasikan secara terintegrasi di dalam project backend utama `Tugas-Test-Suite-Endpoint/` dengan penyesuaian resource `absensi` yang akurat, terisolasi menggunakan `test.db`, serta lulus seluruh assertion secara deterministik.
