# Pertemuan 9 - Backend Authentication (Express, TypeScript & Prisma)

**Nama : Rissa Srihandita**
**NPM : 240160221041**

## Cara Menjalankan 

### 1. Instalasi Dependensi

Masuk ke direktori proyek, kemudian jalankan:

``` bash
npm install
```

### 2. Konfigurasi Environment

Buat file `.env` 

``` 
DATABASE_URL="file:./dev.db"
PORT=3000
```

### 3. Migrasi Database Prisma

Jalankan perintah berikut untuk membuat tabel database SQLite dan
menjalankan migrasi:

``` bash
npx prisma migrate dev --name add_nim
```

Jika Prisma Client belum dihasilkan secara otomatis, jalankan:

``` bash
npx prisma generate
```

### 4. Menjalankan Server

Jalankan aplikasi dalam mode development:

``` bash
npm run dev
```

Jika berhasil, server dapat diakses melalui:

``` text
http://localhost:3000
```

## Pengujian API

### 1. Register dengan Data Valid

**Endpoint:** `POST /auth/register`\
**Tujuan:** Menguji pendaftaran pengguna dengan data yang valid.

``` powershell
curl.exe -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d '{\"nama\":\"Rissa Srihandita\",\"nim\":\"240160221041\",\"email\":\"rissa@gmail.com\",\"password\":\"rissa123\"}'
```
![Hasil Pengujian](screenshot/akunbaru.png)
---

### 2. Register dengan NIM Tidak Valid

**Endpoint:** `POST /auth/register`\
**Tujuan:** Menguji validasi NIM menggunakan nilai yang tidak sesuai,
yaitu `ABC123`.

``` powershell
curl.exe -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d '{\"nama\":\"Dita\",\"nim\":\"ABC123\",\"email\":\"dita@gmail.com\",\"password\":\"rahasia123\"}'
```
![Hasil Pengujian](screenshot/formatnimsalah.png)
---

### 3. Login Benar

**Endpoint:** `POST /auth/login`\
**Tujuan:** Menguji login menggunakan email dan password yang telah
terdaftar.

``` powershell
curl.exe -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{\"email\":\"rissa@gmail.com\",\"password\":\"rissa123\"}'
```
![Hasil Pengujian](screenshot/login.png)
---

### 4. Login dengan Password Salah

**Endpoint:** `POST /auth/login`\
**Tujuan:** Memastikan sistem menolak password yang tidak sesuai.

``` powershell
curl.exe -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{\"email\":\"rissa@gmail.com\",\"password\":\"passwordsalah123\"}'
```
![Hasil Pengujian](screenshot/loginpasswordsalah.png)
---
### 5. Login dengan Email yang Tidak Terdaftar

**Endpoint:** `POST /auth/login`\
**Tujuan:** Memastikan sistem menolak email yang tidak ditemukan di
database.

``` powershell
curl.exe -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{\"email\":\"tidakterdaftar@gmail.com\",\"password\":\"rahasia123\"}'
```
![Hasil Pengujian](screenshot/emailtidakada.png)
---

### 6. Login dengan Tipe Data Tidak Valid

**Endpoint:** `POST /auth/login`\
**Tujuan:** Menguji validasi tipe data ketika email dikirim sebagai
angka dan password dikirim sebagai boolean.

``` powershell
curl.exe -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{\"email\":12345,\"password\":true}'
```
![Hasil Pengujian](screenshot/datasalah.png)
---

## Keamanan Password

### Mengapa Hash Password Tidak Boleh Dikirim dalam Response?

Walaupun password telah diubah menjadi hash menggunakan algoritma
`scrypt`, nilai hash tetap tidak boleh dikembalikan dalam response API.
Hal ini dilakukan untuk menjaga keamanan data pengguna.

1.  **Mencegah serangan offline cracking**\
    Jika hash password diperoleh pihak yang tidak bertanggung jawab,
    hash tersebut dapat digunakan untuk melakukan percobaan password
    secara offline melalui serangan brute-force atau dictionary attack.

2.  **Melindungi informasi keamanan**\
    Nilai hash yang disimpan dapat memuat informasi algoritma dan salt.
    Informasi tersebut tidak perlu diketahui oleh client karena tidak
    dibutuhkan untuk proses autentikasi dari sisi pengguna.

3.  **Menerapkan prinsip minimasi data**\
    Client hanya membutuhkan informasi profil pengguna yang diperlukan
    dan status autentikasi. Password maupun hash password bukan bagian
    dari informasi yang perlu dikirimkan.

## Diagram Sequence Register dan Login

Diagram berikut menjelaskan proses pembuatan salt dan hash saat
register, serta proses verifikasi password saat login.

``` mermaid
sequenceDiagram
    participant C as Client
    participant A as Auth Server
    participant N as Node Crypto
    participant D as Database

    rect rgb(235, 245, 255)
        Note over C,D: Proses Register — Pembuatan Salt dan Hash
        C->>A: POST /auth/register (nama, NIM, email, password)
        A->>N: randomBytes(16)
        N-->>A: Salt acak
        A->>N: scrypt(password, salt, 64)
        N-->>A: Derived key
        A->>D: Simpan data pengguna dan hash password
        D-->>A: Data berhasil disimpan
        A-->>C: 201 Created (profil tanpa hash)
    end

    rect rgb(240, 250, 240)
        Note over C,D: Proses Login — Verifikasi Password
        C->>A: POST /auth/login (email, password)
        A->>D: Cari pengguna berdasarkan email
        D-->>A: Data pengguna dan hash tersimpan
        A->>A: Ekstrak salt dan expected key
        A->>N: scrypt(passwordInput, salt, 64)
        N-->>A: Actual key
        A->>A: timingSafeEqual(actualKey, expectedKey)
        alt Password benar
            A-->>C: 200 OK (profil tanpa hash)
        else Password salah atau pengguna tidak ditemukan
            A-->>C: 401 Unauthorized
        end
    end
```