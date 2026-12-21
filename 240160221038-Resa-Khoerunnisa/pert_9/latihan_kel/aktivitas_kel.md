# 18. AKTIVITAS KELOMPOK

## Perancangan Alur Register dan Login pada Sistem Informasi Absensi Organisasi

Studi kasus kelompok : Absensi Organisasi
Anggota kelompok
1. Aldi restu fauzi ( 240160221001 )
2. Resa Khoerunnisa ( 240160221038 )
3.  Khoirunnisa sholeha ( 240160221018 )

### 1. Deskripsi Kasus

Sistem Informasi Absensi Organisasi merupakan sistem yang digunakan untuk membantu pengelolaan kehadiran anggota organisasi. Sistem ini memiliki fitur absensi, jadwal, dan rekapitulasi kehadiran.

Untuk menjaga keamanan sistem, diperlukan fitur register dan login agar pengguna dapat mengakses sistem menggunakan akun masing-masing. Password pengguna harus disimpan dalam bentuk hash sehingga tidak dapat diketahui secara langsung apabila database diakses oleh pihak lain.

### 2. Rancangan Input Register dan Login

| Field | Register | Login |
|---|---|---|
| Nama | Wajib diisi | Tidak diperlukan |
| Email | Wajib diisi | Wajib diisi |
| Password | Wajib diisi | Wajib diisi |

### 3. Tabel Validasi

| No. | Input | Validasi |
|---|---|---|
| 1 | Nama | Tidak boleh kosong |
| 2 | Email | Harus menggunakan format email yang benar |
| 3 | Email | Tidak boleh sudah terdaftar |
| 4 | Password | Tidak boleh kosong dan minimal 8 karakter |
| 5 | Login | Email dan password harus sesuai dengan data akun |

### 4. Operasi Database

| Proses | Operasi Database | Keterangan |
|---|---|---|
| Register | INSERT | Menyimpan data pengguna baru |
| Register | Hashing | Mengubah password menjadi hash menggunakan scrypt |
| Register | SELECT | Memeriksa apakah email sudah terdaftar |
| Login | SELECT | Mencari akun berdasarkan email |
| Login | Verifikasi | Membandingkan password yang dimasukkan dengan password hash |

Struktur tabel pengguna:

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | Integer | Primary key |
| nama | String | Nama pengguna |
| email | String | Email unik |
| passwordHash | String | Password yang sudah di-hash |

### 5. Response Berhasil dan Gagal

**A. Register Berhasil (201 Created)**

```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "id": 1,
    "nama": "Resa Khoerunnisa",
    "email": "resa@example.com"
  }
}
```

**B. Register Gagal karena Email Sudah Digunakan (409 Conflict)**

```json
{
  "success": false,
  "message": "Email sudah terdaftar"
}
```

**C. Register Gagal karena Input Tidak Valid (400 Bad Request)**

```json
{
  "success": false,
  "message": "Data registrasi tidak valid"
}
```

**D. Login Berhasil (200 OK)**

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Resa Khoerunnisa",
    "email": "resa@example.com"
  }
}
```

**E. Login Gagal (401 Unauthorized)**

```json
{
  "success": false,
  "message": "Email atau password salah"
}
```

### 6. Tinjauan Keamanan Sistem

| No. | Potensi Masalah | Solusi |
|---|---|---|
| 1 | Password tersimpan dalam bentuk teks biasa | Menggunakan hashing scrypt |
| 2 | Hash password ikut dikirim ke pengguna | Response hanya menampilkan data profil |
| 3 | Email didaftarkan lebih dari satu kali | Menggunakan validasi dan unique constraint |
| 4 | Pesan login memberikan informasi akun | Menggunakan pesan umum untuk email atau password yang salah |
| 5 | Authentication tercampur dengan authorization | Authentication digunakan untuk memverifikasi identitas, sedangkan authorization mengatur hak akses |

### 7. Kesimpulan

Berdasarkan rancangan tersebut, fitur register dan login diperlukan untuk menjaga keamanan Sistem Informasi Absensi Organisasi. Proses register menggunakan validasi input, email unik, dan password hashing menggunakan scrypt. Sementara itu, proses login digunakan untuk memverifikasi email dan password pengguna.

Dengan adanya rancangan ini, sistem dapat mengelola akun pengguna dengan lebih aman serta mengurangi risiko kebocoran informasi kredensial.

### 8. Hasil Diskusi dan Review Kelompok

Rancangan diperiksa kembali untuk memastikan password tidak disimpan sebagai teks biasa, hash tidak ditampilkan dalam response, email tidak dapat digunakan berulang kali, serta pesan kegagalan login tidak membocorkan informasi akun. Kelompok juga menyepakati bahwa authentication berbeda dengan authorization.