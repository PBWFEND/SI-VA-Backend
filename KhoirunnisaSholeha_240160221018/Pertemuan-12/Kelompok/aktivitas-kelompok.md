## Peta Kegagalan (Failure Map)

Studi kasus kelompok : Absensi Organisasi
Anggota kelompok
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3. Khoirunnisa sholeha ( 240160221018 )

### 1. Identifikasi Kemungkinan Kegagalan

Peta kegagalan dibuat untuk mengidentifikasi kemungkinan kesalahan pada setiap endpoint sistem absensi, menentukan status HTTP dan kode error, serta mengetahui informasi yang perlu dicatat dalam log.

| No. | Endpoint | Kemungkinan Kegagalan | Sumber | HTTP | Kode Error |
|---|---|---|---|---|---|
| 1 | GET `/absensi` | Data absensi tidak ditemukan | Client | 404 | NOT_FOUND |
| 2 | GET `/absensi/:id` | ID absensi tidak ditemukan | Client | 404 | NOT_FOUND |
| 3 | POST `/absensi` | Data absensi tidak lengkap atau tidak valid | Client | 400 | VALIDATION_ERROR |
| 4 | POST `/absensi` | Data absensi sudah tercatat | Client | 409 | CONFLICT |
| 5 | PUT `/absensi/:id` | Data absensi yang akan diubah tidak ditemukan | Client | 404 | NOT_FOUND |
| 6 | DELETE `/absensi/:id` | Data absensi tidak ditemukan | Client | 404 | NOT_FOUND |
| 7 | GET `/protected/anggota` | Token autentikasi tidak valid | Client | 401 | UNAUTHORIZED |
| 8 | POST `/protected/kegiatan` | Pengguna tidak memiliki hak akses | Client | 403 | FORBIDDEN |
| 9 | GET `/protected/laporan-absensi` | Pengguna tidak memiliki hak akses | Client | 403 | FORBIDDEN |
| 10 | GET `/protected/absensi` | Database tidak dapat diakses | Server | 500 | INTERNAL |
| 11 | POST `/protected/absensi` | Gagal menyimpan data absensi | Server | 500 | INTERNAL |
| 12 | GET `/protected/anggota` | Terjadi kesalahan internal aplikasi | Server | 500 | INTERNAL |

### 2. Informasi Log yang Diperlukan

Setiap kegagalan perlu dicatat dalam log agar penyebab masalah dapat diketahui dan ditangani dengan lebih mudah.

| No. | Jenis Kegagalan | Informasi Log |
|---|---|---|
| 1 | Data tidak ditemukan | Request ID, ID data, dan endpoint |
| 2 | Validasi gagal | Request ID dan field yang tidak valid |
| 3 | Data duplikat | Request ID, ID anggota, dan tanggal absensi |
| 4 | Autentikasi gagal | Request ID, endpoint, dan jenis kesalahan |
| 5 | Akses ditolak | Request ID, role pengguna, dan endpoint |
| 6 | Database bermasalah | Request ID, pesan error database, dan endpoint |
| 7 | Kesalahan internal | Request ID, pesan error, dan stack trace pada log server |

### 3. Pengelompokan Sumber Kegagalan

**a. Kegagalan Client**

Kegagalan client merupakan kesalahan yang berasal dari permintaan pengguna. Contohnya adalah data tidak lengkap, ID tidak ditemukan, data duplikat, token autentikasi tidak valid, dan pengguna tidak memiliki hak akses.

**b. Kegagalan Server**

Kegagalan server merupakan kesalahan yang berasal dari aplikasi atau layanan pendukung sistem. Contohnya adalah database tidak dapat diakses, kegagalan menyimpan data absensi, dan kesalahan internal aplikasi.

### 4. Kesepakatan Status HTTP dan Kode Error

Berikut kesepakatan status HTTP dan kode error yang digunakan sebagai acuan dalam penanganan kegagalan sistem.

| Kode Error | Status HTTP | Keterangan |
|---|---:|---|
| VALIDATION_ERROR | 400 | Data yang dikirim tidak valid |
| UNAUTHORIZED | 401 | Pengguna belum terautentikasi |
| FORBIDDEN | 403 | Pengguna tidak memiliki hak akses |
| NOT_FOUND | 404 | Data atau endpoint tidak ditemukan |
| CONFLICT | 409 | Terjadi konflik atau data duplikat |
| INTERNAL | 500 | Terjadi kesalahan pada server |

### 5. Kesimpulan

Peta kegagalan ini digunakan untuk mengetahui berbagai kemungkinan kesalahan pada Sistem Absensi Organisasi. Setiap kesalahan dikelompokkan berdasarkan sumbernya, yaitu client dan server, kemudian diberikan status HTTP, kode error, serta informasi log yang sesuai. Dengan adanya peta kegagalan, proses pemeriksaan dan penanganan masalah pada sistem dapat dilakukan secara lebih terarah dan konsisten.