# LATIHAN INDIVIDU PERTEMUAN 9

## Authentication: Register, Login, dan Password Hashing
**IDENTITAS MAHASISWA**

Nama: Resa Khoerunnisa
NIM: 240160221038
Program Studi: Sistem Informasi
Fakultas: Teknologi Informasi
Universitas: Universitas Sebelas April
Mata Kuliah: Pemrograman Backend
Tugas: Latihan Individu Pertemuan 9
Proyek: Sistem Informasi Manajemen Baloh Kopi Adhikari

---

## 1. Menambahkan `nim` sebagai Identitas Unik Kedua dan Validasi Formatnya

Pada sistem informasi manajemen Baloh Kopi Adhikari, data pengguna digunakan untuk mengidentifikasi setiap orang yang memiliki akun. Selain menggunakan email sebagai identitas utama, pada latihan ini ditambahkan field `nim` sebagai identitas unik kedua.

NIM harus terdiri dari 12 digit angka dan tidak boleh sama dengan NIM pengguna lainnya. Penambahan NIM bertujuan untuk melatih penerapan identitas unik serta validasi data pada proses registrasi pengguna.

Aturan validasi NIM yang diterapkan adalah:

- NIM wajib diisi.
- NIM harus terdiri dari 12 digit angka.
- NIM tidak boleh mengandung huruf atau karakter khusus.
- NIM tidak boleh digunakan oleh pengguna lain.

Contoh kode validasi NIM:

```typescript
const validasiNIM = (nim: unknown): boolean => {
    return typeof nim === "string" && /^\d{12}$/.test(nim);
};
```

Contoh hasil validasi:

| No. | NIM | Hasil Validasi |
|---|---|---|
| 1 | 240160221038 | Valid |
| 2 | 123456789012 | Valid |
| 3 | 12345 | Tidak Valid |
| 4 | 24016022AB38 | Tidak Valid |
| 5 | 1234567890123 | Tidak Valid |

Dengan adanya validasi tersebut, sistem dapat memastikan bahwa NIM yang dimasukkan sesuai dengan format yang telah ditentukan. Sistem juga melakukan pemeriksaan agar NIM tidak digunakan lebih dari satu pengguna.

## 2. Pengujian Login dan Validasi Input

Pengujian dilakukan untuk memastikan bahwa proses registrasi, login, dan validasi input berjalan sesuai dengan ketentuan. Pengujian mencakup login menggunakan data yang benar, password yang salah, email yang belum terdaftar, serta tipe data yang tidak sesuai.

Berikut skenario pengujian yang dilakukan:

| No. | Skenario Pengujian | Hasil yang Diharapkan | Status HTTP |
|---|---|---|---|
| 1 | Login menggunakan email dan password yang benar | Login berhasil dan menampilkan profil publik pengguna | 200 OK |
| 2 | Login menggunakan password yang salah | Sistem menolak proses login | 401 Unauthorized |
| 3 | Login menggunakan email yang belum terdaftar | Sistem menampilkan pesan email atau password salah | 401 Unauthorized |
| 4 | Mengirim email dengan tipe data angka | Sistem menolak input karena tipe data tidak sesuai | 400 Bad Request |
| 5 | Mengirim password dengan tipe data angka | Sistem menolak input karena tipe data tidak sesuai | 400 Bad Request |
| 6 | Mendaftarkan NIM dengan format yang salah | Sistem menolak data NIM | 400 Bad Request |
| 7 | Mendaftarkan NIM yang sudah digunakan | Sistem menolak karena NIM sudah terdaftar | 409 Conflict |

### Hasil Pengujian

Pengujian dilakukan menggunakan file `test-latihan.ts` dengan perintah:

```bash
node --experimental-strip-types --test test-latihan.ts
```

Berdasarkan hasil pengujian, diperoleh hasil sebagai berikut:

| Keterangan | Jumlah |
|---|---:|
| Total Pengujian | 12 |
| Pengujian Berhasil | 12 |
| Pengujian Gagal | 0 |

Seluruh pengujian berhasil dijalankan. Hal ini menunjukkan bahwa fungsi validasi NIM, validasi email, validasi password, registrasi, login, serta perlindungan informasi pengguna telah berjalan sesuai dengan skenario pengujian pada latihan individu.

## 3. Alasan Hash Tidak Boleh Menjadi Pengganti Password pada Response

Hash password merupakan hasil pengolahan password menggunakan algoritma kriptografi satu arah. Proses ini bertujuan untuk melindungi password agar tidak disimpan secara langsung dalam bentuk teks asli di dalam database.

Hash password tidak boleh dikirim sebagai pengganti password pada response API karena hash tetap termasuk informasi sensitif. Jika hash diketahui oleh pihak yang tidak bertanggung jawab, informasi tersebut dapat digunakan untuk melakukan percobaan menebak password secara offline.

Oleh karena itu, response API sebaiknya hanya menampilkan informasi pengguna yang diperlukan, seperti ID, nama, email, dan NIM. Password maupun password hash tidak boleh disertakan dalam response.

Pada pengerjaan ini, data pengguna yang dikembalikan setelah registrasi maupun login hanya berupa profil publik. Dengan demikian, informasi password dan hash tetap terlindungi.

## 4. Sequence Pembuatan Salt dan Verifikasi Login

Salt merupakan nilai acak yang dibuat untuk setiap password sebelum proses hashing dilakukan. Salt digunakan agar password yang sama dapat menghasilkan hash yang berbeda.

Pada proses registrasi, sistem membuat salt secara acak menggunakan `randomBytes()`. Selanjutnya, password diproses menggunakan algoritma `scrypt` bersama salt tersebut. Hasilnya disimpan dalam format:

```text
scrypt$<salt-hex>$<derived-key-hex>
```

Dengan format tersebut, salt dan derived key disimpan bersama dalam satu nilai `passwordHash`.

Pada proses login, sistem mengambil data pengguna berdasarkan email. Selanjutnya, salt yang terdapat di dalam password hash digunakan kembali untuk menghitung derived key dari password yang dimasukkan. Hasil perhitungan kemudian dibandingkan dengan derived key yang tersimpan menggunakan `timingSafeEqual()`.

### A. Sequence Diagram Pembuatan Salt dan Hash

Pada proses registrasi, pengguna mengirimkan data berupa nama, email, NIM, dan password. Sistem melakukan validasi data, memeriksa apakah email dan NIM sudah digunakan, kemudian membuat salt dan menghitung hash password menggunakan `scrypt`. Setelah itu, data pengguna disimpan ke dalam penyimpanan data.

```mermaid
sequenceDiagram
    actor Pengguna
    participant Sistem
    participant Scrypt
    participant Database

    Pengguna->>Sistem: Mengirim data registrasi
    Note over Pengguna,Sistem: Nama, email, NIM, dan password
    Sistem->>Sistem: Validasi data
    Sistem->>Database: Memeriksa email dan NIM
    Database-->>Sistem: Hasil pemeriksaan
    Sistem->>Scrypt: Membuat salt secara acak
    Scrypt-->>Sistem: Menghasilkan salt
    Sistem->>Scrypt: Menghitung hash password dengan salt
    Scrypt-->>Sistem: Menghasilkan derived key
    Sistem->>Sistem: Membentuk format scrypt$salt$derivedKey
    Sistem->>Database: Menyimpan data pengguna dan passwordHash
    Database-->>Sistem: Data berhasil disimpan
    Sistem-->>Pengguna: Registrasi berhasil
```

### B. Sequence Diagram Verifikasi Login

Pada proses login, pengguna memasukkan email dan password. Sistem mencari data pengguna berdasarkan email, kemudian mengambil salt dan derived key dari password hash yang tersimpan. Sistem menghitung ulang derived key dan membandingkannya dengan data yang ada. Jika sesuai, login berhasil. Jika tidak sesuai, sistem menolak proses login.

```mermaid
sequenceDiagram
    actor Pengguna
    participant Sistem
    participant Database
    participant Scrypt

    Pengguna->>Sistem: Mengirim email dan password
    Sistem->>Database: Mencari pengguna berdasarkan email
    Database-->>Sistem: Mengirim data pengguna dan passwordHash
    Sistem->>Sistem: Mengambil salt dan derived key
    Sistem->>Scrypt: Menghitung ulang derived key
    Scrypt-->>Sistem: Menghasilkan derived key baru
    Sistem->>Sistem: Membandingkan derived key dengan timingSafeEqual

    alt Password benar
        Sistem-->>Pengguna: Login berhasil dan menampilkan profil publik
    else Password salah
        Sistem-->>Pengguna: Email atau password tidak sesuai
    end
```

## Kesimpulan

Berdasarkan latihan individu Pertemuan 9, penambahan NIM sebagai identitas unik kedua dapat membantu melatih pengelolaan identitas pengguna dan validasi data pada proses registrasi. Pengujian login juga dilakukan untuk memastikan sistem dapat menerima data yang benar dan menolak data yang tidak sesuai.

Selain itu, penggunaan salt dan algoritma `scrypt` berfungsi untuk melindungi password agar tidak disimpan dalam bentuk teks asli. Proses verifikasi login dilakukan dengan menghitung ulang derived key dan membandingkannya dengan hash yang tersimpan.

Hasil pengujian menunjukkan bahwa 12 pengujian berhasil dan tidak terdapat pengujian yang gagal. Dengan demikian, latihan individu ini telah menerapkan dasar-dasar authentication, validasi input, serta perlindungan password sesuai materi Pertemuan 9.