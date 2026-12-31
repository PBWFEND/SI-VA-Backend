# Latihan Individu — Pertemuan 13
## Testing REST API

**Nama Mahasiswa:** Khoirunnisa Sholeha  
**NIM:** 240160221018  
**Kelas:** SI-VA  
**Studi Kasus:** Sistem Informasi Absensi Organisasi

---

## 1. Tujuan Latihan

Melengkapi pengujian `DELETE` (`204`/`404`), membuktikan filter pencarian *case-insensitive*, menguji penolakan input melebihi batas panjang maksimal (`>100` / `>120` karakter), membuktikan assertion berbasis `code` (bukan `message`), menjalankan *regression drill* sementara secara terisolasi, serta membandingkan hasil dua eksekusi `npm test` berturut-turut guna memastikan determinisme.

---

## 2. Ringkasan Instruksi Asli Dosen (`13-Pertemuan-13.md` Bagian 19)

1. Tambahkan endpoint `DELETE /:id` beserta test untuk status `204` dan `404`.
2. Tambahkan test yang memeriksa apakah filter pencarian tidak membedakan huruf besar dan kecil (*case-insensitive*).
3. Ubah teks pesan `conflictError`, lalu jalankan test dan amati bahwa test tetap lulus karena memakai `code`.
4. Tambahkan test untuk panjang teks melebihi batas maksimal (mis. `nama` 101 karakter) yang harus ditolak dengan `400`.
5. Ubah sementara aturan validasi, buktikan test gagal (*regression drill*), lalu kembalikan aturan dan buktikan test lulus.
6. Jalankan `npm test` dua kali berturut-turut dan bandingkan ringkasan hasilnya.
7. *(Pendukung)* Jawab Kuis Formatif Bagian 21.

---

## 3. Implementasi yang Dilakukan

- **Pengujian `DELETE` (`204` & `404`) & Relasi (`409`):** Terintegrasi pada `tests/integration/api.test.ts` untuk `DELETE /absensi/:id` dan `DELETE /anggota/:id`.
- **Filter *Case-Insensitive*:** Menambahkan kasus uji HTTP nyata di `api.test.ts` dengan query `?kegiatan=ldkm` (huruf kecil) terhadap `"Rapat LDKM"` dan `?search=khoirunnisa` terhadap `"Khoirunnisa Sholeha"`, keduanya mengembalikan `200 OK` dengan `1` record yang cocok.
- **Validasi Panjang Melebihi Batas Maksimal:** Menambahkan unit test di `tests/unit/validation.test.ts` untuk `nama` sepanjang `101` karakter (`"A".repeat(101)`) pada `validasiCreateAnggota` dan `kegiatan` sepanjang `121` karakter (`"K".repeat(121)`) pada `validasiCreateAbsensi`, keduanya ditolak sebagai `AppError` (`400 VALIDATION_ERROR`).
- **Assertion Berbasis `code` & Regression Drill Terisolasi:** Menguji perubahan sementara pesan `conflictError` dan relaksasi sementara aturan panjang `nama` (`100` → `200`), lalu mengembalikan kode ke kondisi awal dan menjalankan `npm test` 2 kali berturut-turut.

---

## 4. Lokasi File Implementasi

- Router & Service yang Diuji: [anggota.routes.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-13/Tugas-Test-Suite/src/routes/anggota.routes.ts), [anggota.validation.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-13/Tugas-Test-Suite/src/validation/anggota.validation.ts), [anggota.service.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-13/Tugas-Test-Suite/src/service/anggota.service.ts)
- Unit Tests (termasuk `101` & `121` char): [validation.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-13/Tugas-Test-Suite/tests/unit/validation.test.ts) & [security.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-13/Tugas-Test-Suite/tests/unit/security.test.ts)
- Integration Tests (termasuk *case-insensitive*, `DELETE 204/404`, `code` contract): [api.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-13/Tugas-Test-Suite/tests/integration/api.test.ts)

---

## 5. Cara Menjalankan Pengujian

```powershell
cd D:\Khoirunnisa\SI-VA-Backend\KhoirunnisaSholeha_240160221018\Pertemuan-13\Tugas-Test-Suite
npm run typecheck
npm test
npm test
```

---

## 6. Bukti Output Aktual & Eksperimen Terisolasi

### A. Eksperimen 1 — Mengubah Pesan `conflictError` Sementara
Pesan `"ID anggota atau NIM sudah terdaftar"` pada `src/service/anggota.service.ts` diubah sementara menjadi `"Pesan konflik eksperimen P13"`:

```text
ℹ tests 22
ℹ suites 9
ℹ pass 22
ℹ fail 0
ℹ duration_ms 9956.5152
expA_exit=0
```

Seluruh 22 test tetap lulus (`exit code 0`) karena assertion memeriksa `body.code === "CONFLICT"`, bukan kalimat pesan error. File service kemudian langsung dipulihkan ke teks semula.

### B. Eksperimen 2 — *Regression Drill* (`nama` max `100` → `200` Sementara)

Saat batas panjang `nama` di `src/validation/anggota.validation.ts` dilonggarkan sementara dari `100` menjadi `200`, suite segera menangkap regresi tersebut:

```text
▶ validasiAnggota
  ✔ menerima pembuatan anggota valid (0.6787ms)
  ✖ menolak nama anggota lebih dari batas maksimal 100 karakter (101 karakter) (1.3613ms)
  AssertionError [ERR_ASSERTION]: Missing expected exception.
expB_fail_exit=1
```

Aturan `100` karakter kemudian dipulihkan kembali pada `src/validation/anggota.validation.ts`.

### C. Perbandingan 2x Eksekusi `npm test` Beruntun & `npm run typecheck`

```text
> npm run typecheck
typecheck_exit=0
```

| Eksekusi | Total Tests | Suites | Pass | Fail | Skipped | Durasi | Exit Code |
|:--|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| **Run 1 (`npm test`)** | 22 | 9 | 22 | 0 | 0 | `6291.3971 ms` | `0` |
| **Run 2 (`npm test`)** | 22 | 9 | 22 | 0 | 0 | `5493.2159 ms` | `0` |

Kedua eksekusi menghasilkan jumlah test dan hasil kelulusan identik (`22/22 pass`), membuktikan test suite terisolasi dan deterministik berkat database SQLite sementara di `os.tmpdir()` dan `resetDatabaseTest()` di `beforeEach`.

---

## 7. Kesimpulan

Seluruh 6 poin Latihan Individu Pertemuan 13 (termasuk filter *case-insensitive*, batas panjang `101`/`121` karakter, eksperimen `conflictError`, *regression drill*, serta perbandingan dua kali `npm test`) telah dilaksanakan, diverifikasi aktual, dan kode eksperimen telah dipulihkan tanpa residu.  
**Status Latihan Individu Pertemuan 13:** **PASS**.

---

## Lampiran: Jawaban Kuis Formatif

1. **Test unit lebih cepat:** Menguji fungsi secara terisolasi tanpa membuka HTTP socket, server Express, atau SQLite I/O.
2. **Assertion `code` vs `message`:** `code` (`VALIDATION_ERROR`, `CONFLICT`) adalah kontrak mesin stabil; `message` dapat direvisi tanpa mematahkan test atau client.
3. **Mengapa `app.listen(0)`:** Meminta OS memilih port kosong secara otomatis sehingga bebas bentrok port.
4. **Manfaat `beforeEach`:** Mereset state penyimpanan/database sebelum tiap kasus agar urutan eksekusi tidak memengaruhi hasil.
5. **Mengapa kasus negatif wajib:** Menjamin aplikasi benar-benar menolak input buruk, pelanggaran batas, dan akses ilegal dengan status/kode tepat.
6. **Akibat ketergantungan antar test:** Suite lulus saat dijalankan urut tetapi gagal acak ketika test dijalankan terpisah.
7. **Kesamaan `X-Request-Id` dan `body.requestId`:** Membuktikan korelasi log server dan respons error/sukses client bekerja konsisten.
8. **Mengapa `npm run typecheck` tetap dijalankan:** Test runtime belum tentu mengeksekusi setiap cabang kode; `tsc --noEmit` memverifikasi keamanan tipe statis di seluruh proyek.
