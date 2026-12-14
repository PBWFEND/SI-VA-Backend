# Latihan Individu Pertemuan 10 — Role Ketiga (`staf`), Verifikasi `exp`, dan Dampak Masa Berlaku Token

**Nama:** Nabilla Natasya Putri  
**NIM:** 240160221029  
**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Proyek Acuan:** [`../tugas-jwt/`](../tugas-jwt/) (Sistem Informasi Absensi Organisasi/Mahasiswa)  

---

## 1. Tujuan Latihan

1. Menambahkan dan menguji role ketiga **`staf`** beserta endpoint yang hanya dapat diakses oleh role tersebut (`GET /protected/staf` serta izin ubah data pada `PATCH/PUT /absensi/:id`).
2. Menguji login, akses tanpa token (`401`), token rusak/dimodifikasi (`401`), token kedaluwarsa (`401`), dan role tidak sesuai (`403`).
3. Menjelaskan alasan teknis klaim `exp` wajib diverifikasi pada setiap request.
4. Membandingkan risiko kebocoran access token berumur `15 menit` vs `24 jam`.

---

## 2. Implementasi Role Ketiga `staf`

Pada [`src/routes/protected.routes.ts`](../tugas-jwt/src/routes/protected.routes.ts) dan [`src/routes/absensi.routes.ts`](../tugas-jwt/src/routes/absensi.routes.ts):
- Endpoint `GET /protected/staf` dilindungi middleware berurutan `autentikasiWajib` $\rightarrow$ `periksaRole("staf", "pengurus", "admin", "dosen")`.
- Pada resource `/absensi`, role `staf` diperbolehkan membaca, menambahkan, serta memperbarui status absensi (`PATCH /absensi/:id`, `PUT /absensi/:id`), namun tetap ditolak dengan **`403 Forbidden`** saat mencoba menghapus (`DELETE /absensi/:id`) atau mengakses daftar seluruh pengguna (`GET /protected/pengguna`).
- Sementara role `mahasiswa` ditolak dengan **`403 Forbidden`** saat mengakses `GET /protected/staf`.

---

## 3. Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request

1. **Membatasi Masa Hidup Token Stateless:** Karena JWT tidak memiliki penyimpanan sesi di server pada implementasi ini, `exp` adalah mekanisme utama untuk menghentikan masa berlaku token secara otomatis.
2. **Mencegah Penggunaan Token Lama Setelah Logout / Perubahan Hak Akses:** Tanpa pemeriksaan `exp`, token yang pernah terbit bertahun-tahun lalu atau setelah role pengguna dicabut akan tetap diterima selamanya selama signature-nya sah.
3. **Verifikasi Signature + `exp`:** Fungsi `jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] })` secara otomatis memeriksa integritas signature sekaligus memvalidasi bahwa waktu sekarang belum melewati `exp`.

---

## 4. Perbandingan Dampak Kebocoran Access Token: `15 Menit` vs `24 Jam`

| Aspek | Access Token `15m` | Access Token `24h` |
|---|---|---|
| **Jendela Penyalahgunaan (*Blast Radius*)** | Jika token dicuri (misalnya lewat XSS atau log), penyerang hanya memiliki waktu maksimal 15 menit untuk memakainya sebelum ditolak otomatis (`401`). | Penyerang dapat menyamar sebagai korban dan memanggil API hingga 24 jam penuh tanpa diketahui server *stateless*. |
| **Keterbatasan Pencabutan (*Revocation*)** | Karena server tidak menyimpan blacklist token, dampak keterlambatan pencabutan relatif kecil (maks 15 menit). | Pengguna tetap berisiko selama 1 hari penuh meskipun password sudah diganti atau akun dinonaktifkan. |
| **Pengalaman Pengguna** | Perlu mekanisme *refresh token* pada aplikasi production agar pengguna tidak sering login ulang. | Pengguna jarang diminta login ulang, namun mengorbankan keamanan jika tidak dipasangi mekanisme *blacklist* / rotasi. |

---

## 5. Hasil Pengujian Otomatis (`test-latihan-10.ts`)

Skrip uji [`test-latihan-10.ts`](./test-latihan-10.ts) dijalankan dengan:
```powershell
node --experimental-strip-types test-latihan-10.ts
```

Hasil eksekusi aktual (**7/7 PASS**):

| No | Skenario Pengujian | Ekspektasi | Aktual | Status |
|:-:|---|---:|---:|:---:|
| 1 | Login role `mahasiswa` berhasil | 200 | 200 | PASS |
| 2 | Login role ketiga `staf` berhasil | 200 | 200 | PASS |
| 3 | Akses `/protected/staf` tanpa token ditolak | 401 | 401 | PASS |
| 4 | Akses `/protected/staf` dengan token rusak ditolak | 401 | 401 | PASS |
| 5 | Akses `/protected/staf` dengan token kedaluwarsa ditolak | 401 | 401 | PASS |
| 6 | Akses `/protected/staf` oleh role `mahasiswa` ditolak | 403 | 403 | PASS |
| 7 | Akses `/protected/staf` oleh role ketiga `staf` diizinkan | 200 | 200 | PASS |

---

## 6. Jawaban Kuis Formatif Pertemuan 10

1. **Perbedaan `401 Unauthorized` dan `403 Forbidden`:** `401` berarti client belum membawa bukti identitas yang valid (belum login/token salah/kedaluwarsa), sedangkan `403` berarti identitas terbukti, tetapi role pengguna tidak memiliki izin pada endpoint tersebut.
2. **Fungsi Signature pada JWT:** Menjamin integritas header dan payload agar server dapat mendeteksi apabila isi token dimodifikasi oleh client.
3. **Mengapa Payload JWT Tidak Boleh Memuat Password:** Payload hanya disandikan Base64URL (bukan dienkripsi), sehingga siapa pun yang memegang token dapat men-decode isinya.
4. **Mengapa Token Dikirim pada Header `Authorization`:** Agar token tidak tercatat dalam log URL server, proxy, atau riwayat browser seperti pada query string `?token=`.
5. **Mengapa `JWT_SECRET` Dibaca dari Environment:** Mencegah secret ter-hardcode di kode sumber dan ikut terpublikasi ke repository Git.
6. **Risiko Utama Access Token Berumur Sangat Lama:** Jendela penyalahgunaan jauh lebih panjang apabila token berhasil dicuri.

---

## 7. Catatan Pemanfaatan AI

AI Assistant dimanfaatkan untuk meninjau konfigurasi middleware `autentikasiWajib` dan `periksaRole`, memverifikasi opsi `algorithms: ["HS256"]` pada `jsonwebtoken`, serta menyusun pengujian otomatis token rusak/kedaluwarsa pada `test-latihan-10.ts`. Seluruh skenario telah dijalankan langsung dan diverifikasi hasilnya.

