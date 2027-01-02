# LATIHAN INDIVIDU – PERTEMUAN 9
## Pengembangan Authentication API dengan Validasi NIM

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Backend

## 1. Deskripsi

Latihan individu ini merupakan pengembangan dari Authentication API pada Pertemuan 9. Pengembangan dilakukan dengan menambahkan NIM sebagai identitas pengguna selain email.

Sistem menyediakan fitur registrasi dan login dengan validasi data, penyimpanan password dalam bentuk hash menggunakan algoritma Scrypt, serta verifikasi password saat pengguna melakukan login.

## 2. Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- SQLite
- Better SQLite3
- Postman dan PowerShell untuk pengujian API

## 3. Fitur yang Dikembangkan

1. Registrasi pengguna menggunakan nama, NIM, email, dan password.
2. Validasi NIM harus berupa string yang terdiri dari 12 angka.
3. NIM dan email tidak boleh digunakan lebih dari satu kali.
4. Password diproses menggunakan algoritma Scrypt.
5. Salt dibuat secara acak menggunakan `randomBytes(16)`.
6. Login menggunakan email dan password.
7. Verifikasi password menggunakan `timingSafeEqual`.
8. Response API tidak menampilkan password maupun password hash.
9. Penanganan data tidak valid dan akun yang sudah terdaftar.

## 4. Struktur Folder

```text
latihan_individu/
├── prisma/
│   ├── generated/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   └── auth.controller.ts
│   ├── routes/
│   │   └── auth.routes.ts
│   └── service/
│       └── auth.service.ts
├── .env
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── package.json
├── prisma.config.ts
├── server.ts
├── tsconfig.json
└── README.md
```

## 5. Cara Menjalankan Program

Pastikan Node.js sudah terpasang.

Jalankan perintah berikut melalui terminal pada folder `latihan_individu`.

**Menginstal dependency:**

```bash
npm install
```

**Membuat file `.env` berdasarkan `.env.example`:**

Isi file `.env`:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3009
```

**Membuat Prisma Client:**

```bash
npx prisma generate
```

**Menjalankan migrasi database:**

```bash
npx prisma migrate dev --name init
```

**Menjalankan server:**

```bash
npm start
```

Server berjalan pada:

```text
http://localhost:3009
```

Pengecekan server:

```text
GET http://localhost:3009/health
```

## 6. Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa status server |
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |

### A. Registrasi Pengguna

Endpoint:

```text
POST /auth/register
```

Contoh request:

```json
{
  "nama": "Winda Nurhidayah",
  "nim": "240160221047",
  "email": "winda@gmail.com",
  "password": "winda12345"
}
```

Jika berhasil, sistem mengembalikan status HTTP 201 dan data profil pengguna tanpa password hash.

### B. Login Pengguna

Endpoint:

```text
POST /auth/login
```

Contoh request:

```json
{
  "email": "winda@gmail.com",
  "password": "winda12345"
}
```

Jika email dan password sesuai, sistem mengembalikan status HTTP 200 dengan informasi profil pengguna.

## 7. Hasil Pengujian API

Pengujian dilakukan untuk memastikan fitur registrasi, login, dan validasi berjalan sesuai kebutuhan.

| No. | Skenario Pengujian | Hasil yang Diharapkan | Status |
|---|---|---|---|
| 1 | Registrasi dengan data valid | Akun berhasil dibuat (201) | Berhasil |
| 2 | Login dengan password benar | Login berhasil (200) | Berhasil |
| 3 | Login dengan password salah | Login ditolak (401) | Berhasil |
| 4 | Login menggunakan email tidak terdaftar | Login ditolak (401) | Berhasil |
| 5 | Registrasi dengan NIM kurang dari 12 angka | Validasi gagal (400) | Berhasil |
| 6 | Registrasi dengan NIM bertipe angka | Validasi gagal (400) | Berhasil |
| 7 | Registrasi dengan password bertipe angka | Validasi gagal (400) | Berhasil |
| 8 | Registrasi menggunakan NIM yang sudah terdaftar | Registrasi ditolak (409) | Berhasil |

## 8. Keamanan Password

Password pengguna tidak disimpan dalam bentuk teks biasa, tetapi diproses menggunakan algoritma Scrypt.

Sistem membuat salt secara acak menggunakan `randomBytes(16)`, kemudian menggabungkannya dengan password untuk menghasilkan derived key. Salt dan hasil hash disimpan dalam database agar dapat digunakan kembali saat proses verifikasi login.

Password hash tidak dikembalikan dalam response API karena merupakan informasi sensitif. Walaupun sudah berbentuk hash, informasi tersebut tetap harus dilindungi agar tidak disalahgunakan. Oleh karena itu, sistem hanya mengembalikan data profil pengguna seperti ID, nama, NIM, email, dan tanggal pembuatan akun.

## 9. Diagram Sequence

### A. Proses Pembuatan Salt dan Hash Password

Diagram berikut menjelaskan proses pembuatan salt dan hash saat pengguna melakukan registrasi.

```mermaid
sequenceDiagram
    actor Mahasiswa
    participant Controller
    participant Service
    participant Crypto
    participant Database

    Mahasiswa->>Controller: Mengirim data registrasi
    Controller->>Controller: Validasi data
    Controller->>Service: buatAkun(data)
    Service->>Crypto: randomBytes(16)
    Crypto-->>Service: Salt acak
    Service->>Crypto: Scrypt(password, salt)
    Crypto-->>Service: Derived key
    Service->>Service: Membentuk passwordHash
    Service->>Database: Menyimpan data akun
    Database-->>Service: Akun tersimpan
    Service-->>Controller: Profil tanpa hash
    Controller-->>Mahasiswa: Registrasi berhasil
```

### B. Proses Verifikasi Login

Diagram berikut menjelaskan proses pemeriksaan password saat pengguna melakukan login.

```mermaid
sequenceDiagram
    actor Mahasiswa
    participant Controller
    participant Service
    participant Database
    participant Crypto

    Mahasiswa->>Controller: Mengirim email dan password
    Controller->>Service: autentikasi(email, password)
    Service->>Database: Mencari akun berdasarkan email
    Database-->>Service: Data pengguna dan passwordHash
    Service->>Crypto: Scrypt(password, salt)
    Crypto-->>Service: Derived key baru
    Service->>Service: Membandingkan hash

    alt Password sesuai
        Service-->>Controller: Profil pengguna
        Controller-->>Mahasiswa: Login berhasil
    else Password tidak sesuai
        Service-->>Controller: Login gagal
        Controller-->>Mahasiswa: Email atau password tidak sesuai
    end
```

## 10. Kesimpulan

Berdasarkan latihan individu yang telah dilakukan, Authentication API berhasil dikembangkan dengan menambahkan NIM sebagai identitas unik pengguna. Sistem dapat melakukan registrasi, login, validasi data, serta mencegah penggunaan email dan NIM yang sama.

Penerapan algoritma Scrypt dan salt membantu melindungi password pengguna, sedangkan penggunaan `timingSafeEqual` digunakan untuk membandingkan hasil hash saat proses login. Dengan demikian, fitur authentication dapat berjalan sesuai kebutuhan dan memperhatikan keamanan data pengguna.

## 11. Pengujian API Menggunakan CURL

Pengujian dilakukan melalui terminal PowerShell menggunakan perintah CURL untuk memastikan setiap endpoint berjalan sesuai fungsinya.

### A. Mengecek Status Server

```powershell
curl.exe http://localhost:3009/health
```

### B. Registrasi Pengguna Berhasil

```powershell
curl.exe -X POST "http://localhost:3009/auth/register" `
  -H "Content-Type: application/json" `
  -d '{"nama":"Winda Nurhidayah","nim":"240160221047","email":"winda@gmail.com","password":"winda12345"}'
```

### C. Login Berhasil

```powershell
curl.exe -X POST "http://localhost:3009/auth/login" `
  -H "Content-Type: application/json" `
  -d '{"email":"winda@gmail.com","password":"winda12345"}'
```

### D. Login dengan Password Salah

```powershell
curl.exe -X POST "http://localhost:3009/auth/login" `
  -H "Content-Type: application/json" `
  -d '{"email":"winda@gmail.com","password":"passwordsalah"}'
```

### E. Login dengan Email Tidak Terdaftar

```powershell
curl.exe -X POST "http://localhost:3009/auth/login" `
  -H "Content-Type: application/json" `
  -d '{"email":"tidakterdaftar@gmail.com","password":"winda12345"}'
```

### F. Registrasi dengan NIM Tidak Valid

```powershell
curl.exe -X POST "http://localhost:3009/auth/register" `
  -H "Content-Type: application/json" `
  -d '{"nama":"Mahasiswa Tes","nim":"12345","email":"tesnim@gmail.com","password":"password123"}'
```

### G. Registrasi dengan NIM Bertipe Angka

```powershell
curl.exe -X POST "http://localhost:3009/auth/register" `
  -H "Content-Type: application/json" `
  -d '{"nama":"Mahasiswa Tes","nim":240160221048,"email":"tesangka@gmail.com","password":"password123"}'
```

### H. Registrasi dengan Password Bertipe Angka

```powershell
curl.exe -X POST "http://localhost:3009/auth/register" `
  -H "Content-Type: application/json" `
  -d '{"nama":"Mahasiswa Tes","nim":"240160221049","email":"tespassword@gmail.com","password":12345678}'
```

### I. Registrasi dengan NIM yang Sudah Terdaftar

```powershell
curl.exe -X POST "http://localhost:3009/auth/register" `
  -H "Content-Type: application/json" `
  -d '{"nama":"Mahasiswa Kedua","nim":"240160221047","email":"mahasiswakedua@gmail.com","password":"password123"}'
```

Pengujian menunjukkan bahwa sistem dapat menerima data registrasi dan login yang valid serta menolak permintaan dengan data yang tidak sesuai dengan aturan validasi.