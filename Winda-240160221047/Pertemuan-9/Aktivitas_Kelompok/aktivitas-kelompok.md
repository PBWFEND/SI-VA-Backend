# AKTIVITAS KELOMPOK – PERTEMUAN 9
## Perancangan Autentikasi Sistem Informasi Perpustakaan
**Anggota Kelompok 3:**
1. Nur Octaviani T.W
2. Muhammad Khotim
3. Winda Nurhidayah
### 1. Deskripsi Kegiatan

Aktivitas kelompok ini membahas perancangan proses autentikasi pada Sistem Informasi Perpustakaan. Autentikasi digunakan untuk memastikan bahwa pengguna yang mengakses sistem merupakan pengguna yang telah memiliki akun terdaftar.

Pembahasan berfokus pada dua proses utama, yaitu registrasi akun (register) dan login. Kedua proses tersebut dirancang dengan memperhatikan validasi data, keamanan password, serta pengelolaan informasi pengguna di dalam database.

### 2. Tujuan Kegiatan

1. Merancang alur registrasi dan login pada sistem perpustakaan.
2. Menentukan data yang diperlukan dalam proses autentikasi.
3. Memahami validasi data sebelum disimpan ke database.
4. Mengetahui cara menjaga keamanan password pengguna.
5. Menganalisis kemungkinan kesalahan dan risiko keamanan dalam proses autentikasi.

### 3. Rancangan Proses Registrasi

Proses registrasi digunakan untuk membuat akun pengguna baru.

Alur proses:
1. Pengguna mengirimkan nama, email, dan password.
2. Sistem memeriksa kelengkapan dan format data.
3. Sistem memeriksa apakah email sudah terdaftar.
4. Password diproses menggunakan metode hashing.
5. Data pengguna disimpan ke database.
6. Sistem memberikan respons bahwa akun berhasil dibuat.

### 4. Rancangan Proses Login

Proses login digunakan untuk memeriksa identitas pengguna yang ingin masuk ke sistem.

Alur proses:
1. Pengguna memasukkan email dan password.
2. Sistem mencari akun berdasarkan email.
3. Sistem memeriksa kecocokan password dengan hash yang tersimpan.
4. Jika sesuai, sistem memberikan respons login berhasil.
5. Jika tidak sesuai, sistem memberikan pesan bahwa email atau password tidak sesuai.

### 5. Rancangan Validasi Data

| Data | Ketentuan |
|---|---|
| Nama | Tidak boleh kosong |
| Email | Harus menggunakan format email yang valid |
| Password | Berupa teks dan minimal 8 karakter |
| Email terdaftar | Tidak boleh digunakan kembali untuk akun baru |

### 6. Pengelolaan Password

Password pengguna tidak disimpan secara langsung dalam bentuk teks biasa. Sistem menggunakan metode hashing Scrypt dengan salt agar password lebih terlindungi.

Ketika pengguna melakukan login, sistem akan memeriksa password yang dimasukkan dengan hasil hash yang tersimpan di database.

### 7. Rancangan Respons API

| Kondisi | Status HTTP |
|---|---:|
| Registrasi berhasil | 201 |
| Login berhasil | 200 |
| Data tidak valid | 400 |
| Email sudah digunakan | 409 |
| Email atau password tidak sesuai | 401 |
| Terjadi kesalahan server | 500 |

### 8. Analisis Keamanan

Beberapa hal yang perlu diperhatikan dalam perancangan autentikasi:

- Password tidak boleh disimpan dalam bentuk teks biasa.
- Informasi password dan passwordHash tidak boleh ditampilkan dalam respons API.
- Email harus bersifat unik untuk menghindari akun ganda.
- Pesan kesalahan login sebaiknya tidak membedakan apakah email tidak terdaftar atau password salah.
- Data yang diterima harus melalui proses validasi.

### 9. Authentication dan Authorization

Authentication merupakan proses untuk memastikan identitas pengguna melalui email dan password.

Sementara itu, authorization merupakan proses untuk menentukan hak akses pengguna terhadap fitur tertentu dalam sistem.

Keduanya memiliki fungsi berbeda. Authentication memastikan siapa pengguna tersebut, sedangkan authorization menentukan apa saja yang boleh dilakukan pengguna.

### 10. Kesimpulan

Melalui aktivitas kelompok ini, proses autentikasi pada Sistem Informasi Perpustakaan dirancang melalui fitur registrasi dan login. Perancangan tersebut memperhatikan validasi data, pengelolaan password, serta keamanan informasi pengguna agar akses terhadap sistem dapat dikelola dengan lebih baik.