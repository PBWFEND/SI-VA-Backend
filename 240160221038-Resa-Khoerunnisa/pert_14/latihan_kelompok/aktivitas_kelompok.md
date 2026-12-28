# LATIHAN KELOMPOK PERTEMUAN 14
## Dokumentasi API dan Integrasi Client

**Studi Kasus:** Sistem Informasi Baloh Kopi Adhikari

### Identitas Kelompok
1. Aldi Restu Fauzi (240160221001)
2. Resa Khoerunnisa (240160221038)
3. Khoerunnisa Sholeha (240160221018)

### 1. Tujuan
Latihan kelompok ini bertujuan menyusun dokumentasi API REST menggunakan OpenAPI berdasarkan endpoint dan hasil pengujian REST API Baloh Kopi Adhikari pada Pertemuan 13.

### 2. Endpoint API
Dokumentasi API mencakup lima endpoint berikut:

| No. | Method | Endpoint | Fungsi |
|---|---|---|---|
| 1 | GET | `/menu` | Mengambil seluruh daftar menu |
| 2 | POST | `/menu` | Menambahkan menu |
| 3 | GET | `/menu/:id` | Mengambil detail menu |
| 4 | PATCH | `/menu/:id` | Memperbarui menu |
| 5 | DELETE | `/menu/:id` | Menghapus menu |

### 3. Dokumentasi API
Dokumentasi disusun menggunakan OpenAPI dengan mencantumkan ringkasan endpoint, parameter, request body, kemungkinan status response, serta contoh data. Skema yang memiliki struktur berulang dikelompokkan pada bagian `components.schemas` dan digunakan kembali melalui `$ref`.

### 4. Bukti Pengujian
Bukti pengujian API menggunakan Postman disimpan pada folder `bukti`. Screenshot digunakan sebagai dokumentasi pengujian endpoint Baloh Kopi Adhikari.

### 5. Kesimpulan
Melalui latihan kelompok ini, dokumentasi API Baloh Kopi Adhikari disusun berdasarkan endpoint REST API yang telah diuji pada Pertemuan 13. Dokumentasi tersebut menjadi acuan agar penggunaan API lebih jelas dan memudahkan integrasi dengan client.