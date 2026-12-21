# LATIHAN INDIVIDU PERTEMUAN 10

## Implementasi JWT dan Hak Akses Pengguna pada Sistem Informasi Manajemen Baloh Kopi Adhikari

### Identitas Mahasiswa

- **Nama:** Resa Khoerunnisa
- **NIM:** 240160221038
- **Program Studi:** Sistem Informasi
- **Tugas:** Latihan Individu Pertemuan 10

---

### A. Tujuan

Latihan ini bertujuan untuk memahami penerapan JSON Web Token (JWT) sebagai sistem autentikasi pengguna serta pengaturan hak akses berdasarkan role. Dengan JWT, pengguna harus melakukan login terlebih dahulu untuk mendapatkan token sebelum mengakses fitur yang dilindungi. Sistem juga dapat membatasi akses sesuai dengan peran masing-masing pengguna.

### B. Penambahan Role Staf

Pada latihan ini dilakukan penambahan role baru, yaitu `staf`, ke dalam sistem Sistem Informasi Manajemen Baloh Kopi Adhikari.

Role yang digunakan meliputi:

1. Customer
2. Kasir
3. Admin
4. Pemilik
5. Staf

Role staf ditambahkan untuk membedakan hak akses pengguna berdasarkan tugas dan tanggung jawabnya dalam kegiatan operasional kedai kopi.

### C. Implementasi JWT dan Endpoint Khusus Staf

Implementasi dilakukan menggunakan library `jsonwebtoken`. Pengguna melakukan login menggunakan email dan password yang sesuai untuk mendapatkan access token JWT.

Token memiliki masa berlaku selama 15 menit (`expiresIn: "15m"`). Token tersebut kemudian diverifikasi sebelum pengguna dapat mengakses endpoint khusus staf.

Endpoint yang digunakan dalam latihan:

```http
GET /protected/staf
```

Pada implementasi latihan ini, fungsi `aksesEndpointStaf()` digunakan untuk mensimulasikan pemeriksaan akses endpoint. Sistem melakukan tiga pemeriksaan:

1. Memastikan token tersedia.
2. Memastikan token valid dan belum kedaluwarsa.
3. Memastikan role pengguna adalah `staf`.

Jika semua pemeriksaan berhasil, pengguna mendapatkan akses. Jika tidak, sistem memberikan status 401 atau 403 sesuai dengan kondisi yang terjadi.

### D. Pengujian Autentikasi dan Hak Akses

Pengujian dilakukan menggunakan file `test-latihan.ts` untuk memastikan proses login, verifikasi token, dan pembatasan hak akses berjalan dengan baik.

| No. | Skenario Pengujian | Hasil | Status |
|---|---|---|---|
| 1 | Login staf menggunakan email dan password yang benar | Mendapatkan token JWT | Berhasil |
| 2 | Mengakses endpoint tanpa token | Ditolak (401 Unauthorized) | Berhasil |
| 3 | Mengakses endpoint menggunakan token tidak valid | Ditolak (401 Unauthorized) | Berhasil |
| 4 | Customer mengakses endpoint khusus staf | Ditolak (403 Forbidden) | Berhasil |
| 5 | Staf mengakses endpoint menggunakan token valid | Diberikan akses (200 OK) | Berhasil |

**Hasil pengujian:**

- Total pengujian: 5
- Pengujian berhasil: 5
- Pengujian gagal: 0

Dengan hasil tersebut, seluruh pengujian menunjukkan bahwa proses autentikasi dan pembatasan hak akses berdasarkan role berjalan sesuai dengan yang diharapkan.

### E. Fungsi Masa Berlaku Token (exp)

Pada JWT terdapat klaim `exp` atau expiration time yang berfungsi untuk menentukan batas waktu penggunaan token. Klaim ini digunakan untuk memastikan bahwa token hanya dapat digunakan dalam jangka waktu tertentu.

Pemeriksaan `exp` harus dilakukan pada setiap request yang membutuhkan autentikasi. Hal ini bertujuan agar token yang sudah kedaluwarsa tidak dapat digunakan kembali untuk mengakses fitur yang dilindungi.

Jika token sudah melewati masa berlaku, sistem akan menolak permintaan dengan status 401 Unauthorized. Pengguna harus melakukan login kembali untuk mendapatkan token baru.

### F. Perbandingan Masa Berlaku Token 15 Menit dan 24 Jam

| Aspek | Token 15 Menit | Token 24 Jam |
|---|---|---|
| Masa berlaku | 15 menit | 24 jam |
| Keamanan | Lebih aman karena masa berlaku singkat | Risiko penyalahgunaan lebih lama |
| Kenyamanan | Pengguna lebih sering login kembali | Pengguna dapat menggunakan sistem lebih lama |
| Risiko jika token bocor | Jangka waktu penyalahgunaan lebih pendek | Jangka waktu penyalahgunaan lebih panjang |

Berdasarkan perbandingan tersebut, token dengan masa berlaku 15 menit lebih disarankan karena dapat membatasi waktu penyalahgunaan apabila token diketahui oleh pihak lain. Meskipun demikian, token tetap harus disimpan dengan aman.

### G. Kesimpulan

Berdasarkan latihan yang telah dilakukan, JWT dapat digunakan untuk membantu proses autentikasi dan pengaturan hak akses pengguna. Penambahan role staf membuat pembagian akses dalam Sistem Informasi Manajemen Baloh Kopi Adhikari menjadi lebih terstruktur.

Melalui pengujian yang dilakukan, sistem berhasil membedakan pengguna yang memiliki hak akses dan yang tidak memiliki hak akses. Selain itu, pemeriksaan masa berlaku token dapat membantu meningkatkan keamanan sistem sehingga token yang sudah kedaluwarsa tidak dapat digunakan kembali.

### H. Struktur File

```text
latihan_individu/
├── latihan.ts
├── test-latihan.ts
└── README.md
```

### I. Cara Menjalankan Pengujian

Jalankan perintah berikut melalui terminal VS Code pada folder `latihan_individu`:

```bash
node --experimental-strip-types --test test-latihan.ts
```

Hasil pengujian menunjukkan 5 pengujian berhasil dan tidak terdapat pengujian yang gagal.
