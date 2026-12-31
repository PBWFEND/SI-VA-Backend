# 18. Aktivitas Kelompok

Studi kasus kelompok : Absensi Organisasi
Anggota kelompok
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3. Khoirunnisa sholeha ( 240160221018 )


### A. Rancangan Endpoint Terlindungi

Pada sistem absensi organisasi, endpoint terlindungi digunakan untuk membatasi akses pengguna berdasarkan peran masing-masing. Sistem ini memiliki beberapa role, yaitu Admin, Ketua, Pengurus, dan Anggota. Setiap pengguna harus melakukan login terlebih dahulu sebelum mengakses fitur yang tersedia.

| No. | Endpoint | Klaim yang Dibutuhkan | Role yang Diizinkan |
|---|---|---|---|
| 1 | GET /protected/me | sub, role | Semua pengguna |
| 2 | GET /protected/anggota | sub, role | Admin, Ketua |
| 3 | POST /protected/anggota | sub, role | Admin |
| 4 | GET /protected/kegiatan | sub, role | Semua pengguna |
| 5 | POST /protected/kegiatan | sub, role | Admin, Ketua |
| 6 | POST /protected/absensi | sub, role | Anggota, Pengurus |
| 7 | GET /protected/absensi | sub, role | Admin, Ketua, Pengurus |
| 8 | PUT /protected/absensi/:id | sub, role | Admin, Ketua |
| 9 | GET /protected/laporan-absensi | sub, role | Admin, Ketua |

Keterangan:
- **sub** merupakan ID pengguna yang sedang login.
- **role** merupakan peran pengguna dalam organisasi.

### B. Tabel Status Akses

| No. | Kondisi | Status HTTP | Keterangan |
|---|---|---|---|
| 1 | Pengguna belum login atau tidak mengirim token | 401 Unauthorized | Pengguna harus login terlebih dahulu. |
| 2 | Token tidak valid atau sudah kedaluwarsa | 401 Unauthorized | Token tidak dapat digunakan untuk mengakses sistem. |
| 3 | Anggota mencoba menambahkan kegiatan | 403 Forbidden | Anggota tidak memiliki hak akses untuk menambahkan kegiatan. |
| 4 | Anggota mencoba melihat seluruh data absensi | 403 Forbidden | Anggota tidak memiliki izin untuk melihat seluruh data absensi. |
| 5 | Admin berhasil menambahkan kegiatan | 201 Created | Kegiatan berhasil dibuat. |
| 6 | Anggota berhasil melakukan absensi | 201 Created | Kehadiran berhasil dicatat. |
| 7 | Ketua berhasil melihat laporan absensi | 200 OK | Laporan absensi berhasil ditampilkan. |

### C. Hasil Peninjauan Keamanan Endpoint

1. **Pemasangan Middleware**

   Setiap endpoint yang membutuhkan login harus menggunakan middleware autentikasi. Selain itu, endpoint tertentu perlu menggunakan middleware otorisasi agar hanya pengguna dengan role yang sesuai yang dapat mengakses fitur tersebut.

2. **Perlindungan Data Sensitif**

   Sistem tidak boleh menampilkan data sensitif seperti password, password hash, atau informasi pribadi anggota yang tidak diperlukan. Data yang ditampilkan harus disesuaikan dengan kebutuhan sistem absensi organisasi.

3. **Perbedaan Status 401 dan 403**

   Status 401 Unauthorized diberikan ketika pengguna belum login, tidak mengirim token, atau menggunakan token yang tidak valid. Sementara itu, status 403 Forbidden diberikan ketika pengguna sudah login, tetapi tidak memiliki hak akses untuk menggunakan endpoint tertentu.

### D. Kesimpulan

Berdasarkan rancangan tersebut, endpoint pada sistem absensi organisasi perlu dilengkapi dengan middleware autentikasi dan otorisasi sesuai dengan kebutuhan. Pembagian hak akses berdasarkan role bertujuan agar setiap pengguna hanya dapat mengakses fitur sesuai dengan tanggung jawabnya. Dengan demikian, keamanan data anggota dan informasi kehadiran dalam organisasi dapat lebih terjaga.