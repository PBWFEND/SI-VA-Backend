# Latihan Individu Pertemuan 9

**Nama:** Marsya Nurdrianti  
**NIM:** 240160221022  
**Studi kasus:** Sistem Informasi Absensi Mahasiswa

## Isi folder

- `latihan-9.ts`: validasi NIM, hashing password, dan verifikasi password.
- `test-latihan-9.ts`: pengujian otomatis.

## Implementasi

Latihan ini menggunakan Web Crypto API (`crypto.subtle`) dengan PBKDF2-SHA256 untuk membuat password hash. Setiap password diberi salt acak 16 byte. Password asli tidak disimpan.

Format hash yang disimpan:
`pbkdf2$120000$saltHex$hashHex`

NIM divalidasi sebagai string berisi 8 sampai 20 digit angka. NIM dan email diperiksa agar tidak digunakan ganda pada simulasi data pengguna.

Response login hanya mengembalikan ID, NIM, nama, dan email. Password dan passwordHash tidak disertakan.

## Skenario pengujian

1. NIM valid.
2. NIM mengandung huruf.
3. NIM terlalu pendek.
4. NIM bertipe number.
5. NIM mengandung simbol.
6. NIM duplikat.
7. Email duplikat.
8. Login dengan password benar.
9. Login dengan password salah.
10. Email tidak terdaftar.
11. Tipe email keliru.
12. Password/hash tidak dikirim pada response.
13. Salt/hash berbeda untuk password yang sama.

## Cara menjalankan

Gunakan Node.js versi 22.12 atau lebih baru. Buka terminal pada folder ini dan jalankan:

```bash
node --experimental-strip-types test-latihan-9.ts
```

Jika Node.js yang digunakan sudah mendukung TypeScript type stripping secara default, dapat dicoba:

```bash
node test-latihan-9.ts
```

Pengujian menggunakan data pengguna simulasi (mock database), bukan database produksi.

## Jawaban pertanyaan latihan

### 1. NIM sebagai identitas unik kedua
NIM menjadi identitas mahasiswa selain email. NIM harus berupa string angka dengan panjang 8–20 digit dan tidak boleh sama dengan NIM pengguna lain. Pada database sungguhan, tambahkan constraint UNIQUE untuk kolom NIM dan email.

### 2. Pengujian login
Login benar menghasilkan status 200. Password salah atau email tidak terdaftar menghasilkan status 401. Tipe input yang keliru menghasilkan status 400.

### 3. Hash tidak boleh dikirim dalam response
Password hash merupakan data sensitif. Jika bocor, hash dapat digunakan untuk percobaan menebak password secara offline. Karena itu response hanya berisi profil publik dan tidak menyertakan password atau passwordHash.

### 4. Sequence proses register dan login
```mermaid
sequenceDiagram
    actor Mahasiswa
    participant API as Server
    participant Crypto as Web Crypto API
    participant DB as Database

    Mahasiswa->>API: Register (NIM, email, password)
    API->>API: Validasi input
    API->>Crypto: Buat salt acak
    Crypto-->>API: Salt
    API->>Crypto: PBKDF2(password, salt)
    Crypto-->>API: Password hash
    API->>DB: Simpan profil dan passwordHash
    DB-->>API: Berhasil
    API-->>Mahasiswa: Profil publik

    Mahasiswa->>API: Login (email, password)
    API->>DB: Cari akun berdasarkan email
    DB-->>API: Profil dan passwordHash
    API->>API: Ambil salt dari hash
    API->>Crypto: Hitung ulang PBKDF2
    Crypto-->>API: Hash hasil perhitungan
    API->>API: Bandingkan hash
    alt Password cocok
        API-->>Mahasiswa: 200 Login berhasil
    else Password salah
        API-->>Mahasiswa: 401 Login gagal
    end
```

## Kesimpulan

Validasi NIM dan email membantu menjaga identitas pengguna tetap unik. Password diproses dengan salt dan PBKDF2 sebelum disimpan. Saat login, server menghitung ulang hash untuk memeriksa password. Data password dan passwordHash tidak dikirim kepada client.
