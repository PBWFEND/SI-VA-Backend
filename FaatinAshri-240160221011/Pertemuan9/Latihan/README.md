# Pertemuan 9 — Implementasi Authentication API dengan Node.js, Express, Prisma, dan SQLite

**Nama:** Faatin Ashri Widiatin

**NPM:** 240160221011

### 1. Deskripsi

Project ini merupakan latihan individu Pertemuan 9 yang membahas implementasi autentikasi pengguna menggunakan Node.js, Express, Prisma, dan SQLite.

Fitur utama:
- Registrasi akun pengguna.
- Login menggunakan email dan password.
- Penyimpanan password dalam bentuk hash menggunakan `scrypt`.
- Penggunaan salt acak untuk setiap password.
- Verifikasi password menggunakan `timingSafeEqual`.
- Validasi input dan NIM sebagai identitas unik kedua.
- Perlindungan informasi sensitif agar password dan password hash tidak dikirim dalam response.

### 2. Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- SQLite
- Node.js Crypto


### 3. Cara Menjalankan Project

Pastikan terminal berada di folder `Latihan`.

Install dependency:

```bash
npm install
```

Jalankan migrasi database:

```bash
npx prisma migrate dev --name tambah_nim
```

Generate Prisma Client:

```bash
npx prisma generate
```

Jalankan server:

```bash
npm run dev
```

Jika berhasil, terminal menampilkan:

```text
Authentication API berjalan di http://localhost:3009
```

### 4. Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |

#### A. Register

Contoh request:

```json
{
  "nama": "Nama Pengguna",
  "nim": "123456789012",
  "email": "pengguna@example.com",
  "password": "rahasia123"
}
```

Response berhasil:
- HTTP 201 Created
- Akun berhasil dibuat.
- Data profil publik ditampilkan tanpa password dan password hash.

#### B. Login

Contoh request:

```json
{
  "email": "pengguna@example.com",
  "password": "rahasia123"
}
```

Response berhasil:
- HTTP 200 OK
- Login berhasil.
- Data profil pengguna ditampilkan tanpa informasi password.

### 5. Implementasi Keamanan Password

Password tidak disimpan secara langsung di database. Sistem menggunakan algoritma `scrypt` dari modul `node:crypto`.

Proses hashing:
1. Sistem membuat salt acak menggunakan `randomBytes(16)`.
2. Password dan salt diproses menggunakan algoritma `scrypt`.
3. Hasil derivasi disimpan dalam format:

```text
scrypt$<salt-hex>$<derived-key-hex>
```

4. Saat login, sistem mengambil salt dan hash dari database.
5. Password yang dimasukkan diproses kembali menggunakan salt yang sama.
6. Hasilnya dibandingkan menggunakan `timingSafeEqual`.

Dengan demikian, sistem tidak perlu menyimpan password asli pengguna.

### 6. Hasil Pengujian

Pengujian dilakukan menggunakan perintah `curl` melalui terminal.

| No. | Skenario Pengujian | Hasil HTTP | Keterangan |
|---|---|---|---|
| 1 | Registrasi akun baru | 201 | Berhasil |
| 2 | Login dengan password benar | 200 | Berhasil |
| 3 | Login dengan password salah | 401 | Ditolak |
| 4 | Login menggunakan email tidak terdaftar | 401 | Ditolak |
| 5 | Registrasi menggunakan NIM duplikat | 409 | Ditolak |
| 6 | Registrasi dengan format NIM tidak valid | 400 | Ditolak |
| 7 | Registrasi dengan tipe data NIM yang salah | 400 | Ditolak |

### 7. Jawaban Pertanyaan Individu

**Jelaskan mengapa hash tidak boleh menjadi pengganti password pada response**

Hash password tidak boleh dikirim sebagai pengganti password pada response karena hash tetap merupakan informasi sensitif. Jika hash tersebut bocor, pihak yang tidak bertanggung jawab dapat melakukan serangan offline untuk menebak password asli pengguna.

Oleh karena itu, hash password hanya boleh disimpan di database untuk keperluan verifikasi saat login dan tidak boleh ditampilkan dalam response API. Response cukup mengembalikan informasi publik pengguna seperti ID, nama, NIM, email, dan tanggal pembuatan akun.

### 8. Sequence Diagram

#### A. Proses Registrasi

```mermaid
sequenceDiagram
    actor User
    participant API as Auth API
    participant Service as Auth Service
    participant Crypto as Node Crypto
    participant DB as SQLite Database

    User->>API: POST /auth/register
    API->>API: Validasi nama, NIM, email, password
    API->>Service: buatAkun()
    Service->>Crypto: randomBytes(16)
    Crypto-->>Service: Salt acak
    Service->>Crypto: scrypt(password, salt)
    Crypto-->>Service: Derived key
    Service->>DB: Simpan nama, NIM, email, passwordHash
    DB-->>Service: Data pengguna
    Service-->>API: Profil publik
    API-->>User: 201 Created
```

#### B. Proses Login

```mermaid
sequenceDiagram
    actor User
    participant API as Auth API
    participant Service as Auth Service
    participant Crypto as Node Crypto
    participant DB as SQLite Database

    User->>API: POST /auth/login
    API->>API: Validasi email dan password
    API->>Service: autentikasi()
    Service->>DB: Cari pengguna berdasarkan email
    DB-->>Service: Data pengguna dan passwordHash
    Service->>Crypto: scrypt(password, salt)
    Crypto-->>Service: Derived key
    Service->>Service: timingSafeEqual()
    alt Password cocok
        Service-->>API: Profil publik
        API-->>User: 200 Login berhasil
    else Password tidak cocok
        Service-->>API: null
        API-->>User: 401 Email atau password tidak sesuai
    end
```

### 9. Bukti Pengujian

Pengujian dilakukan menggunakan perintah `curl` melalui terminal. Berikut perintah dan hasil dari setiap skenario pengujian.

#### 1. Register akun baru

**Perintah:**

```bash
curl -X POST http://localhost:3009/auth/register \
-H "Content-Type: application/json" \
-d '{
  "nama": "Faatin Ashri",
  "nim": "240160221011",
  "email": "faatin@gmail.com",
  "password": "rahasia123"
}'
```

**Hasil:**

```json
{
  "success": true,
  "message": "Akun berhasil dibuat",
  "data": {
    "id": 1,
    "nama": "Faatin Ashri",
    "nim": "240160221011",
    "email": "faatin@gmail.com",
    "createdAt": "2026-11-20T13:27:08.331Z"
  }
}
```

**Keterangan:** Berhasil membuat akun baru dengan status HTTP 201 Created. Password dan password hash tidak ditampilkan.

#### 2. Login dengan password benar

**Perintah:**

```bash
curl -X POST http://localhost:3009/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "faatin@gmail.com",
  "password": "rahasia123"
}'
```

**Hasil:**

```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Faatin Ashri",
    "nim": "240160221011",
    "email": "faatin@gmail.com",
    "createdAt": "2026-11-20T13:27:08.331Z"
  }
}
```

**Keterangan:** Login berhasil dengan status HTTP 200 OK.

#### 3. Login dengan password salah

**Perintah:**

```bash
curl -X POST http://localhost:3009/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "faatin@gmail.com",
  "password": "salah12345"
}'
```

**Hasil:**

```json
{
  "success": false,
  "message": "Email atau password tidak sesuai"
}
```

**Keterangan:** Login ditolak dengan status HTTP 401 Unauthorized.

#### 4. Login menggunakan email tidak terdaftar

**Perintah:**

```bash
curl -i -X POST http://localhost:3009/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "tidakterdaftar@gmail.com",
  "password": "rahasia123"
}'
```

**Hasil:**

```text
HTTP/1.1 401 Unauthorized

{"success":false,"message":"Email atau password tidak sesuai"}
```

**Keterangan:** Login ditolak dengan status HTTP 401 Unauthorized. Pesan kesalahan sama dengan ketika password salah.

#### 5. Register menggunakan NIM duplikat

**Perintah:**

```bash
curl -i -X POST http://localhost:3009/auth/register \
-H "Content-Type: application/json" \
-d '{
  "nama": "Pengguna Kedua",
  "nim": "240160221011",
  "email": "pengguna2@gmail.com",
  "password": "rahasia123"
}'
```

**Hasil:**

```text
HTTP/1.1 409 Conflict

{"success":false,"message":"Email atau NIM sudah terdaftar"}
```

**Keterangan:** Registrasi ditolak karena NIM sudah digunakan oleh akun lain.

#### 6. Register dengan format NIM tidak valid

**Perintah:**

```bash
curl -i -X POST http://localhost:3009/auth/register \
-H "Content-Type: application/json" \
-d '{
  "nama": "Pengguna Tes",
  "nim": "12345",
  "email": "penggunates@gmail.com",
  "password": "rahasia123"
}'
```

**Hasil:**

```text
HTTP/1.1 400 Bad Request

{"success":false,"message":"Validasi gagal","errors":["nim harus terdiri dari 12 digit angka"]}
```

**Keterangan:** Registrasi ditolak karena NIM tidak terdiri dari 12 digit angka.

#### 7. Register dengan tipe data NIM yang salah

**Perintah:**

```bash
curl -i -X POST http://localhost:3009/auth/register \
-H "Content-Type: application/json" \
-d '{
  "nama": "Pengguna Tes",
  "nim": 240160221011,
  "email": "tesangka@gmail.com",
  "password": "rahasia123"
}'
```

**Hasil:**

```text
HTTP/1.1 400 Bad Request

{"success":false,"message":"Validasi gagal","errors":["nim wajib diisi"]}
```

**Keterangan:** Registrasi ditolak karena NIM dikirim sebagai angka, sedangkan sistem mengharapkan string.

### 10. Kesimpulan

Berdasarkan latihan individu Pertemuan 9, telah berhasil dibuat Authentication API dengan fitur registrasi dan login menggunakan Express.js, TypeScript, Prisma, dan SQLite.

Password pengguna telah diamankan menggunakan algoritma `scrypt`, salt acak, serta perbandingan menggunakan `timingSafeEqual`. Sistem juga menerapkan validasi input, keunikan email dan NIM, serta response API yang tidak membocorkan password maupun password hash.
