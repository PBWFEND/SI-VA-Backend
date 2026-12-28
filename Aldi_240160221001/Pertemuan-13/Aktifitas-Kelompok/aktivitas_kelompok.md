# PETA KASUS UJI REST API
**Pertemuan:** 13 – Pengujian REST API

Studi kasus kelompok : Baloh Kopi
Anggota kelompok
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3. Khoirunnisa sholeha ( 240160221018 )

## 1. Tujuan

Peta kasus uji ini dibuat untuk mengidentifikasi skenario pengujian pada REST API Baloh Kopi Adhikari. Pengujian mencakup kasus positif, kasus negatif dari client, dan kondisi kesalahan dari server atau database.

## 2. Peta Kasus Uji

### A. GET /menu

| Jenis Kasus | Skenario | Status yang Diharapkan |
|---|---|---:|
| Positif | Mengambil seluruh daftar menu | 200 |
| Negatif 1 | Mengakses ID menu dengan format tidak valid melalui endpoint detail | 400 |
| Negatif 2 | Mengakses menu dengan ID yang tidak ditemukan | 404 |
| Server | Database gagal diakses | 500 |

### B. POST /menu

| Jenis Kasus | Skenario | Status yang Diharapkan |
|---|---|---:|
| Positif | Menambahkan menu dengan data valid | 201 |
| Negatif 1 | Nama menu kurang dari 3 karakter | 400 |
| Negatif 2 | Harga menu tidak valid | 400 |
| Server | Database gagal menyimpan data | 500 |

### C. GET /menu/:id

| Jenis Kasus | Skenario | Status yang Diharapkan |
|---|---|---:|
| Positif | Mengambil detail menu dengan ID valid | 200 |
| Negatif 1 | ID menu bukan angka | 400 |
| Negatif 2 | Menu dengan ID tersebut tidak ditemukan | 404 |
| Server | Database gagal diakses | 500 |

### D. PATCH /menu/:id

| Jenis Kasus | Skenario | Status yang Diharapkan |
|---|---|---:|
| Positif | Memperbarui menu dengan data valid | 200 |
| Negatif 1 | ID menu tidak valid | 400 |
| Negatif 2 | Nama menu tidak valid | 400 |
| Server | Database gagal memperbarui data | 500 |

### E. DELETE /menu/:id

| Jenis Kasus | Skenario | Status yang Diharapkan |
|---|---|---:|
| Positif | Menghapus menu dengan ID valid | 204 |
| Negatif 1 | ID menu bukan angka | 400 |
| Negatif 2 | Menu dengan ID tersebut tidak ditemukan | 404 |
| Server | Database gagal menghapus data | 500 |

## 3. Assertion Pengujian

Setiap kasus uji diperiksa menggunakan assertion berikut:

| Assertion | Keterangan |
|---|---|
| Status | Memastikan status HTTP sesuai hasil yang diharapkan. |
| Code | Memastikan kode error sesuai jenis kesalahan. |
| Details | Memeriksa rincian kesalahan apabila tersedia. |
| RequestId | Memastikan setiap request memiliki identitas untuk pelacakan. |

## 4. Kesimpulan

Peta kasus uji ini mencakup lima endpoint REST API Baloh Kopi Adhikari dengan skenario positif, negatif dari client, dan kondisi server atau database. Peta ini menjadi dasar penyusunan koleksi Postman agar pengujian dapat dijalankan kembali secara terstruktur.