# Aktivitas Kelompok --- Pertemuan 9

## Perancangan Alur Authentication: Register, Login, dan Password Hashing

## Identitas Kelompok

**Kelompok:** 4

**Anggota Kelompok:** 1. Dadika Yudiana 2. Faatin Ashri 3. Marsya
Nurdrianti

------------------------------------------------------------------------

## 1. Deskripsi Aktivitas

Aktivitas kelompok Pertemuan 9 berfokus pada perancangan mekanisme
autentikasi (*authentication*) pada backend RESTful API. Authentication
merupakan proses untuk memverifikasi identitas pengguna sebelum pengguna
dapat mengakses layanan sistem.

Perancangan ini disesuaikan dengan studi kasus kelompok, yaitu **Sistem
Informasi Absensi Mahasiswa**. Pada sistem absensi, authentication
diperlukan untuk memastikan bahwa pengguna yang mengakses sistem
memiliki akun yang terdaftar.

Penerapan authentication pada sistem ini bertujuan untuk:

-   Memastikan mahasiswa menggunakan akun yang terdaftar ketika
    mengakses layanan absensi.
-   Mengurangi risiko penggunaan akun oleh pihak yang tidak berhak.
-   Menjaga data akun mahasiswa agar tidak mudah diketahui pihak lain.
-   Menyimpan password dalam bentuk hash, bukan teks asli.
-   Menjadi dasar sebelum sistem menerapkan pengaturan hak akses
    pengguna.

## 2. Rancangan Tabel Input dan Kontrak Endpoint

Layanan authentication menggunakan dua endpoint utama:

-   `POST /auth/register` --- untuk pendaftaran akun pengguna.
-   `POST /auth/login` --- untuk memverifikasi identitas pengguna yang
    sudah terdaftar.

### 2.1 Spesifikasi Input Endpoint Register (`POST /auth/register`)

  ----------------------------------------------------------------------------
  Field          Tipe Data      Wajib/Opsional   Batasan dan    Keterangan
                                                 Format         
  -------------- -------------- ---------------- -------------- --------------
  nim            String         Wajib            8--20 digit    Nomor Induk
                                                 angka dan unik Mahasiswa
                                                 di database    

  nama           String         Wajib            2--100         Nama lengkap
                                                 karakter dan   mahasiswa
                                                 tidak boleh    
                                                 kosong         

  email          String         Wajib            Format email   Identitas akun
                                                 valid dan unik untuk login
                                                 di database    

  password       String         Wajib            Minimal 8      Password akun
                                                 karakter       yang dikirim
                                                                melalui
                                                                request
  ----------------------------------------------------------------------------

**Catatan:** Field `role` tidak disediakan pada form register publik.
Role ditentukan oleh server, misalnya secara default sebagai
`mahasiswa`, agar pengguna tidak dapat menetapkan hak aksesnya sendiri.

### 2.2 Spesifikasi Input Endpoint Login (`POST /auth/login`)

  ----------------------------------------------------------------------------
  Field          Tipe Data      Wajib/Opsional   Batasan dan    Keterangan
                                                 Format         
  -------------- -------------- ---------------- -------------- --------------
  email          String         Wajib            Format email   Identitas akun
                                                 valid dan      yang akan
                                                 tidak kosong   digunakan
                                                                untuk login

  password       String         Wajib            Tidak boleh    Password untuk
                                                 kosong         verifikasi
                                                                akun
  ----------------------------------------------------------------------------

## 3. Gerbang Validasi Input

Sebelum data diproses, server melakukan validasi terhadap request body.
Validasi ini bertujuan agar data yang masuk sesuai dengan ketentuan
sistem.

1.  **Validasi tipe data:** Memastikan request body berbentuk object dan
    setiap field yang diwajibkan memiliki tipe `string`. Input dengan
    tipe yang tidak sesuai, seperti number, boolean, array, atau null,
    ditolak dengan HTTP 400 Bad Request.
2.  **Pembersihan whitespace:** Menggunakan `trim()` untuk memeriksa
    input yang hanya berisi spasi. Field wajib tidak boleh kosong
    setelah diperiksa.
3.  **Validasi nama:** Nama harus terdiri dari 2--100 karakter dan tidak
    hanya berisi spasi.
4.  **Validasi NIM:** NIM harus berupa angka dengan panjang 8--20 digit.
5.  **Validasi email:** Email harus memiliki format yang benar dan tidak
    boleh kosong.
6.  **Validasi password:** Password minimal terdiri dari 8 karakter.
7.  **Pemeriksaan duplikasi:** NIM dan email harus belum digunakan oleh
    akun lain.
8.  **Perlindungan mass assignment:** Pengguna tidak diperbolehkan
    mengirim atau mengatur field `role` melalui endpoint register
    publik. Penentuan role dilakukan oleh server.

Jika terdapat input yang tidak sesuai, server mengembalikan HTTP 400 Bad
Request dengan pesan kesalahan yang sesuai.

## 4. Operasi Database dan Pengelolaan Password Hashing

### 4.1 Hashing Satu Arah dan Enkripsi Dua Arah

**Enkripsi** merupakan proses mengubah data menjadi bentuk yang tidak
mudah dibaca dan dapat dikembalikan ke bentuk awal menggunakan kunci
dekripsi. Karena password tidak perlu dikembalikan ke bentuk aslinya,
penyimpanan password sebaiknya tidak menggunakan enkripsi dua arah.

**Hashing** merupakan proses mengubah password menjadi nilai hash. Hash
digunakan untuk verifikasi password dan tidak disimpan sebagai password
asli. Ketika pengguna login, server menghitung ulang hash dari password
yang dimasukkan dan membandingkannya dengan hash yang tersimpan.

### 4.2 Algoritma scrypt dan Salt Unik

Sistem menggunakan modul bawaan Node.js `node:crypto` dengan algoritma
`scrypt` untuk mengolah password.

Tahapan proses hashing:

1.  **Pembuatan salt:** Server membuat salt acak menggunakan
    `randomBytes(16)`.
2.  **Proses hashing:** Password diproses bersama salt menggunakan
    fungsi `scrypt`.
3.  **Penyimpanan:** Hasil hashing disimpan ke database, bukan password
    asli.
4.  **Format penyimpanan:** Nilai hash disimpan dengan format:

``` text
scrypt$<salt-hex>$<derived-key-hex>
```

Salt membuat hasil hash berbeda meskipun dua pengguna menggunakan
password yang sama. Dengan demikian, penggunaan salt membantu mengurangi
risiko serangan menggunakan tabel hash yang telah disiapkan sebelumnya.

### 4.3 Verifikasi Kredensial Login

Ketika pengguna melakukan login, sistem menjalankan proses berikut:

1.  Server mencari akun berdasarkan email yang dikirimkan pengguna.
2.  Jika akun tidak ditemukan, server mengembalikan HTTP 401
    Unauthorized dengan pesan umum.
3.  Jika akun ditemukan, server mengambil nilai `passwordHash` dari
    database.
4.  Server memisahkan salt dan derived key dari format hash yang
    tersimpan.
5.  Server menghitung ulang hash berdasarkan password yang dimasukkan
    dan salt tersebut menggunakan `scrypt`.
6.  Hasil perhitungan dibandingkan dengan hash tersimpan menggunakan
    `timingSafeEqual`.
7.  Jika hasilnya cocok, login berhasil. Jika tidak cocok, login
    ditolak.

Penggunaan `timingSafeEqual` membantu mengurangi risiko serangan *timing
attack* pada proses perbandingan hash.

## 5. Respons Sistem dan Penanganan Kegagalan

Sistem memberikan response sesuai hasil proses register dan login.
Response tidak boleh menyertakan password maupun `passwordHash`.

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Skenario          Status Code       Contoh Pesan/Response                                                                                                                                                    Keterangan
  ----------------- ----------------- ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ -----------------
  Pendaftaran       201 Created       `{"success":true,"message":"Pendaftaran akun berhasil","data":{"id":1,"nim":"240160221022","nama":"Marsya Nurdrianti","email":"marsya@email.com","role":"mahasiswa"}}`   Hanya
  berhasil                                                                                                                                                                                                     mengembalikan
                                                                                                                                                                                                               profil publik

  Input tidak valid 400 Bad Request   `{"success":false,"message":"Data yang dimasukkan tidak valid"}`                                                                                                         Menolak input
                                                                                                                                                                                                               yang tidak sesuai
                                                                                                                                                                                                               format

  Email atau NIM    409 Conflict      `{"success":false,"message":"Email atau NIM sudah terdaftar"}`                                                                                                           Mencegah data
  duplikat                                                                                                                                                                                                     akun ganda

  Login berhasil    200 OK            `{"success":true,"message":"Autentikasi berhasil","data":{"id":1,"nim":"240160221022","nama":"Marsya Nurdrianti","email":"marsya@email.com","role":"mahasiswa"}}`        Kredensial
                                                                                                                                                                                                               berhasil
                                                                                                                                                                                                               diverifikasi

  Password salah    401 Unauthorized  `{"success":false,"message":"Email atau kata sandi salah"}`                                                                                                              Pesan seragam
  atau email tidak                                                                                                                                                                                             untuk mengurangi
  ditemukan                                                                                                                                                                                                    risiko user
                                                                                                                                                                                                               enumeration

  Kesalahan         500 Internal      `{"success":false,"message":"Terjadi kesalahan pada server"}`                                                                                                            Detail teknis
  internal          Server Error                                                                                                                                                                               tidak ditampilkan
                                                                                                                                                                                                               kepada client
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

### Prinsip Keamanan Response

-   Password asli tidak boleh dikirim kembali dalam response.
-   `passwordHash` tidak boleh ditampilkan kepada client.
-   Pesan login gagal dibuat sama, baik ketika email tidak ditemukan
    maupun password salah.
-   Detail kesalahan internal hanya dicatat pada log server dan tidak
    ditampilkan kepada pengguna.

## 6. Diagram Alur Authentication (Sequence Diagram)

Diagram berikut menggambarkan komunikasi antara mahasiswa, Express API,
proses hashing, dan database SQLite pada Sistem Informasi Absensi
Mahasiswa.

``` mermaid
sequenceDiagram
    autonumber
    actor Mahasiswa
    participant API as Express API
    participant Crypto as Node.js Crypto
    participant DB as Database SQLite

    rect rgb(235, 245, 255)
        Note over Mahasiswa,DB: Proses Register
        Mahasiswa->>API: POST /auth/register (NIM, nama, email, password)
        API->>API: Validasi tipe, format, dan panjang input
        API->>DB: Periksa NIM dan email
        DB-->>API: Hasil pemeriksaan
        alt Data tidak valid atau duplikat
            API-->>Mahasiswa: 400 atau 409 (registrasi ditolak)
        else Data valid dan belum terdaftar
            API->>Crypto: randomBytes(16)
            Crypto-->>API: Salt acak
            API->>Crypto: scrypt(password, salt)
            Crypto-->>API: Derived key
            API->>DB: Simpan profil dan passwordHash
            DB-->>API: Data berhasil disimpan
            API-->>Mahasiswa: 201 Created (profil publik)
        end
    end

    rect rgb(240, 250, 240)
        Note over Mahasiswa,DB: Proses Login
        Mahasiswa->>API: POST /auth/login (email, password)
        API->>API: Validasi input
        API->>DB: Cari akun berdasarkan email
        DB-->>API: Data akun dan passwordHash
        alt Akun tidak ditemukan
            API-->>Mahasiswa: 401 (Email atau kata sandi salah)
        else Akun ditemukan
            API->>Crypto: Hitung ulang scrypt dengan salt tersimpan
            Crypto-->>API: Derived key hasil perhitungan
            API->>Crypto: timingSafeEqual(hash tersimpan, hash hasil)
            alt Password cocok
                Crypto-->>API: true
                API-->>Mahasiswa: 200 OK (profil publik)
            else Password tidak cocok
                Crypto-->>API: false
                API-->>Mahasiswa: 401 (Email atau kata sandi salah)
            end
        end
    end
```

## 7. Kesimpulan dan Tinjauan Desain

Berdasarkan rancangan authentication pada Sistem Informasi Absensi
Mahasiswa, proses register dan login harus dilengkapi validasi agar data
yang masuk sesuai dengan ketentuan sistem. NIM dan email juga harus
bersifat unik untuk mencegah penggunaan identitas yang sama pada
beberapa akun.

Password disimpan menggunakan algoritma `scrypt` dengan salt acak
sehingga sistem tidak menyimpan password dalam bentuk teks asli. Selain
itu, password dan `passwordHash` tidak boleh disertakan dalam response
API.

Pesan kegagalan login dibuat seragam, yaitu "Email atau kata sandi
salah", untuk mengurangi risiko pihak lain mengetahui apakah suatu email
sudah terdaftar. Authentication juga harus dibedakan dari authorization.
Authentication berfungsi memverifikasi identitas pengguna, sedangkan
authorization mengatur hak akses berdasarkan role.

Dengan rancangan ini, sistem memiliki dasar proses registrasi dan login
yang lebih aman. Pengaturan hak akses terhadap fitur absensi berdasarkan
role pengguna merupakan bagian authorization dan perlu diterapkan pada
proteksi endpoint atau tahap pengembangan berikutnya.
