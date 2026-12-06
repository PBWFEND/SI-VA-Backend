# AKTIVITAS KELOMPOK — PERTEMUAN 9
## Perancangan Alur Authentication: Register, Login, dan Password Hashing

## Anggota Kelompok 6

1. Dadika Yudiana — 240160221006
2. Faatin Ashri Widiatin — 240160221011
3. Marsya Nurdrianti — 240160221022

## 1. Deskripsi Aktivitas

Aktivitas kelompok Pertemuan 9 berfokus pada perancangan mekanisme autentikasi (*authentication*) pada backend RESTful API. Autentikasi merupakan proses untuk memastikan identitas pengguna sebelum pengguna dapat mengakses layanan sistem.

Perancangan ini disesuaikan dengan studi kasus kelompok, yaitu **Sistem Informasi Perpustakaan**.

Dalam sistem informasi perpustakaan, autentikasi diperlukan untuk:

1. Memastikan bahwa pengguna yang mengakses sistem merupakan pengguna yang telah terdaftar.
2. Melindungi data akun anggota dan petugas perpustakaan.
3. Membatasi akses sistem agar hanya pengguna yang berhasil melakukan login yang dapat melanjutkan ke fitur sesuai hak aksesnya.
4. Menjaga keamanan kata sandi agar tidak tersimpan dalam bentuk teks asli di database.

---

## 2. Rancangan Tabel Input dan Kontrak Endpoint

Layanan autentikasi dirancang menggunakan dua endpoint utama:

1. `POST /auth/register` — Pendaftaran akun pengguna perpustakaan.
2. `POST /auth/login` — Proses autentikasi pengguna yang telah terdaftar.

### 2.1 Spesifikasi Input Endpoint Register (`POST /auth/register`)

| Field | Tipe Data | Wajib / Opsional | Batasan dan Format | Keterangan |
|---|:---:|:---:|---|---|
| `nama` | String | Wajib | Tidak boleh kosong atau hanya berisi spasi | Nama lengkap pengguna perpustakaan |
| `email` | String | Wajib | Format email valid dan unik di database | Identitas akun untuk login |
| `password` | String | Wajib | Minimal 8 karakter | Kata sandi akun pengguna |

### 2.2 Spesifikasi Input Endpoint Login (`POST /auth/login`)

| Field | Tipe Data | Wajib / Opsional | Batasan dan Format | Keterangan |
|---|:---:|:---:|---|---|
| `email` | String | Wajib | Format email valid dan tidak kosong | Identitas akun pengguna |
| `password` | String | Wajib | Tidak boleh kosong | Kata sandi untuk memverifikasi akun |

---

## 3. Gerbang Validasi Input

Sebelum data diproses, server melakukan beberapa validasi untuk menjaga keamanan dan konsistensi data.

1. **Validasi Tipe Data**
   - Memastikan `nama`, `email`, dan `password` memiliki tipe data string.
   - Input dengan tipe data yang tidak sesuai akan ditolak.
   - Kesalahan validasi menghasilkan HTTP `400 Bad Request`.

2. **Validasi Nama**
   - Nama tidak boleh kosong.
   - Spasi di awal dan akhir nama dibersihkan menggunakan `trim()`.

3. **Validasi Format Email**
   - Email harus memiliki format yang valid.
   - Email dinormalisasi menjadi huruf kecil.
   - Email harus unik dan tidak boleh digunakan oleh akun lain.

4. **Validasi Password**
   - Password wajib diisi.
   - Password minimal terdiri dari 8 karakter.
   - Password tidak disimpan dalam bentuk teks asli.

5. **Pencegahan Duplikasi Email**
   - Sistem memeriksa keunikan email melalui database.
   - Jika email sudah terdaftar, server memberikan HTTP `409 Conflict`.

6. **Perlindungan Data Sensitif**
   - Password dan hash password tidak boleh disertakan dalam response API.
   - Data pengguna yang dikembalikan hanya berupa informasi profil publik.

---

## 4. Operasi Database dan Pengelolaan Password Hashing

### 4.1 Operasi Database pada Register

Ketika pengguna melakukan pendaftaran, sistem menjalankan tahapan berikut:

1. Menerima data nama, email, dan password dari pengguna.
2. Melakukan validasi terhadap seluruh input.
3. Memeriksa apakah email sudah digunakan.
4. Mengubah password menjadi hash menggunakan algoritma `scrypt`.
5. Menyimpan data pengguna ke dalam database.
6. Mengembalikan informasi profil pengguna tanpa menyertakan password maupun hash password.

### 4.2 Algoritma Password Hashing `scrypt`

Sistem menggunakan algoritma `scrypt` dari modul bawaan Node.js, yaitu `node:crypto`, untuk mengamankan password.

Tahapan hashing:

1. **Pembuatan Salt**

   Server menghasilkan salt acak menggunakan `randomBytes(16)`.

2. **Proses Hashing**

   Password diproses menggunakan fungsi `scrypt` bersama salt yang telah dibuat.

3. **Penyimpanan Hash**

   Hasil hashing disimpan ke dalam database, bukan password asli.

   Format penyimpanan:

   ```text
   scrypt$<salt-hex>$<derived-key-hex>
   ```

4. **Verifikasi Password**

   Ketika pengguna login, server menghitung ulang hash berdasarkan password yang dimasukkan dan salt yang tersimpan.

5. **Perbandingan Hash**

   Hasil perhitungan dibandingkan menggunakan `timingSafeEqual()` untuk melakukan perbandingan secara aman.

### 4.3 Operasi Database pada Login

Saat pengguna melakukan login:

1. Server menerima email dan password.
2. Server memvalidasi tipe data dan format input.
3. Database mencari akun berdasarkan email.
4. Jika akun ditemukan, server memverifikasi password dengan hash yang tersimpan.
5. Jika password benar, server mengembalikan profil pengguna.
6. Jika email tidak ditemukan atau password salah, server memberikan response `401 Unauthorized` dengan pesan yang sama.

---

## 5. Respons Sistem dan Penanganan Kegagalan

Sistem menggunakan HTTP status code untuk membedakan hasil proses autentikasi.

| Skenario | Status Code | Response | Keterangan |
|---|:---:|---|---|
| Registrasi berhasil | `201 Created` | `{"success":true,"message":"Registrasi berhasil","data":{"id":1,"nama":"Pengguna","email":"pengguna@example.com"}}` | Akun berhasil dibuat dan hanya mengembalikan profil publik. |
| Input tidak valid | `400 Bad Request` | `{"success":false,"message":"Format email tidak valid"}` | Input tidak memenuhi ketentuan validasi. |
| Email sudah terdaftar | `409 Conflict` | `{"success":false,"message":"Email sudah terdaftar"}` | Mencegah penggunaan email yang sama pada beberapa akun. |
| Login berhasil | `200 OK` | `{"success":true,"message":"Login berhasil","data":{"id":1,"nama":"Pengguna","email":"pengguna@example.com"}}` | Identitas pengguna berhasil diverifikasi. |
| Email atau password salah | `401 Unauthorized` | `{"success":false,"message":"Email atau password salah"}` | Menggunakan pesan umum agar tidak membocorkan keberadaan email dalam database. |
| Kesalahan internal | `500 Internal Server Error` | `{"success":false,"message":"Terjadi kesalahan pada server"}` | Detail kesalahan teknis tidak ditampilkan kepada pengguna. |

**Catatan keamanan:** Password dan hash password tidak pernah disertakan dalam response sukses maupun response gagal.

---

## 6. Diagram Alur Authentication

Diagram berikut menggambarkan komunikasi pengguna, client, Express API, dan database SQLite dalam proses register dan login pada Sistem Informasi Perpustakaan.

### 6.1 Alur Register

```mermaid
sequenceDiagram
    actor Pengguna
    participant Client as Client
    participant API as Express API
    participant DB as Database SQLite

    Pengguna->>Client: Mengisi nama, email, password
    Client->>API: POST /auth/register
    API->>API: Validasi input

    alt Input tidak valid
        API-->>Client: 400 Bad Request
    else Input valid
        API->>API: Normalisasi email
        API->>DB: Periksa email
        alt Email sudah terdaftar
            DB-->>API: Email ditemukan
            API-->>Client: 409 Conflict
        else Email tersedia
            API->>API: Generate salt dan hash scrypt
            API->>DB: Simpan data pengguna
            DB-->>API: Data berhasil disimpan
            API-->>Client: 201 Created (profil publik)
        end
    end
```

### 6.2 Alur Login

```mermaid
sequenceDiagram
    actor Pengguna
    participant Client as Client
    participant API as Express API
    participant DB as Database SQLite

    Pengguna->>Client: Mengisi email dan password
    Client->>API: POST /auth/login
    API->>API: Validasi input
    API->>DB: Cari pengguna berdasarkan email

    alt Email tidak ditemukan
        DB-->>API: Data tidak ditemukan
        API-->>Client: 401 Unauthorized
    else Email ditemukan
        DB-->>API: Data pengguna dan hash password
        API->>API: Verifikasi password dengan scrypt
        alt Password salah
            API-->>Client: 401 Unauthorized
        else Password benar
            API-->>Client: 200 OK (profil publik)
        end
    end
```

---

## 7. Tinjauan Keamanan: Pertukaran Rancangan Antarkelompok

Dalam kegiatan pertukaran rancangan, beberapa aspek keamanan yang perlu diperiksa adalah:

| Aspek Pemeriksaan | Potensi Masalah | Solusi |
|---|---|---|
| Kebocoran password | Password asli ikut dikirim dalam response | Jangan mengembalikan password dalam response API |
| Kebocoran hash | Hash password dapat dilihat oleh client | Batasi field database yang dikembalikan menggunakan pemilihan field |
| Email duplikat | Satu email digunakan untuk beberapa akun | Gunakan unique constraint pada kolom email |
| Pesan login | Sistem membedakan pesan email tidak ditemukan dan password salah | Gunakan pesan umum "Email atau password salah" |
| Authentication dan Authorization | Pengguna yang berhasil login dianggap otomatis memiliki semua hak akses | Pisahkan proses verifikasi identitas dan pemeriksaan hak akses |

### 7.1 Perbedaan Authentication dan Authorization

| Authentication | Authorization |
|---|---|
| Memastikan identitas pengguna | Memastikan hak akses pengguna |
| Memverifikasi email dan password | Memeriksa role atau permission |
| Dilakukan saat pengguna login | Dilakukan saat pengguna mengakses fitur tertentu |
| Contoh: Anggota berhasil login ke sistem perpustakaan | Contoh: Petugas memiliki hak mengelola data buku, sedangkan anggota memiliki hak melihat katalog |

Pada Sistem Informasi Perpustakaan, authentication digunakan untuk memastikan bahwa pengguna merupakan anggota atau petugas yang sah. Sementara itu, authorization digunakan untuk membatasi fitur sesuai peran pengguna.

Informasi role atau hak akses tidak boleh ditentukan secara bebas melalui proses register publik. Penetapan hak akses harus dikendalikan oleh sistem atau pihak yang berwenang.

---

## 8. Kesimpulan dan Tinjauan Desain

Berdasarkan aktivitas kelompok Pertemuan 9, dapat disimpulkan bahwa perancangan authentication merupakan bagian penting dalam menjaga keamanan Sistem Informasi Perpustakaan.

Beberapa hal penting yang harus diperhatikan adalah:

1. **Validasi Input:** Seluruh data register dan login harus divalidasi sebelum diproses oleh server.
2. **Keamanan Password:** Password harus disimpan dalam bentuk hash menggunakan algoritma `scrypt` dan salt acak.
3. **Pencegahan Email Duplikat:** Database harus menerapkan aturan unik pada kolom email.
4. **Perlindungan Informasi:** Response API tidak boleh membocorkan password maupun hash password.
5. **Pesan Login yang Aman:** Kesalahan email dan password menggunakan pesan yang seragam untuk mengurangi risiko enumerasi pengguna.
6. **Pemisahan Authentication dan Authorization:** Authentication berfungsi memverifikasi identitas, sedangkan authorization mengatur hak akses pengguna terhadap fitur perpustakaan.

Dengan rancangan ini, sistem autentikasi diharapkan dapat menjadi dasar keamanan bagi pengembangan Sistem Informasi Perpustakaan.