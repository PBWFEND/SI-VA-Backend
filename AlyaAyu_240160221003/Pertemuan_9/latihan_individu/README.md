# Latihan Individu — Pertemuan 9 (Authentication)

- **Nama:** Alya Ayu Meysha
- **NIM:** 240160221003
- **Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)

---

## 1. Penambahan `nim` sebagai Identitas Unik Kedua

- Pada `prisma/schema.prisma`, model `Pengguna` memiliki dua field unik: `nim String @unique` dan `email String @unique`.
- Pada `src/controller/auth.controller.ts`, helper `isValidNim` memvalidasi bahwa `nim` saat `POST /auth/register` wajib berupa string angka 8–15 digit (`/^[0-9]{8,15}$/`).
- Konflik `nim` maupun `email` duplikat ditangkap pada `P2002` dan menghasilkan `409 Conflict`.

## 2. Skenario Pengujian

1. `POST /auth/register` dengan `nim: "240160221003"`, `nama: "Alya Ayu Meysha"`, `email: "alya@example.test"`, `password: "password-kuat-123"` → `201 Created` (mengembalikan `id`, `nim`, `nama`, `email`, `createdAt`, tanpa `passwordHash`).
2. `POST /auth/register` dengan tipe field keliru (misal `nim: 123` atau `password: "123"`) → `400 Bad Request` beserta daftar `errors`.
3. `POST /auth/login` dengan kredensial benar → `200 OK` (mengembalikan profil publik tanpa `passwordHash`).
4. `POST /auth/login` dengan password salah atau email tidak terdaftar → `401 Unauthorized` dengan pesan umum `"Email atau password tidak sesuai"`.

## 3. Mengapa Hash Tidak Boleh Menjadi Pengganti Password pada Response

`passwordHash` tetap merupakan material sensitif kredensial:
- Jika bocor melalui response API, pihak luar dapat melakukan serangan *offline dictionary/brute-force* terhadap hash tersebut.
- Pada algoritma atau konfigurasi yang lemah, hash juga dapat dibandingkan lintas sistem bila pengguna memakai password yang sama.
- Karena itu, API hanya boleh mengembalikan field profil publik (`id`, `nim`, `nama`, `email`, `createdAt`).

## 4. Diagram Sequence Pembuatan Salt dan Verifikasi Login

```mermaid
sequenceDiagram
    actor User
    participant API as Controller & Auth Service
    participant Crypto as node:crypto (scrypt)
    participant DB as SQLite / Prisma

    Note over User,DB: Proses Register (Pembuatan Salt & Hash)
    User->>API: POST /auth/register (nim, nama, email, password)
    API->>Crypto: randomBytes(16) -> salt
    API->>Crypto: scrypt(password, salt, 64) -> derivedKey
    API->>DB: INSERT pengguna (passwordHash = "scrypt$salt$derivedKey")
    DB-->>API: Profil publik (tanpa passwordHash)
    API-->>User: 201 Created + profil publik

    Note over User,DB: Proses Login (Verifikasi Password)
    User->>API: POST /auth/login (email, password)
    API->>DB: findUnique(email) -> record + passwordHash
    API->>API: Split "scrypt$salt$expectedKey"
    API->>Crypto: scrypt(passwordInput, salt, 64) -> actualKey
    API->>Crypto: timingSafeEqual(actualKey, expectedKey)
    alt Cocok
        API-->>User: 200 OK + profil publik
    else Tidak cocok / tidak ditemukan
        API-->>User: 401 Unauthorized ("Email atau password tidak sesuai")
    end
```

## 5. Cara Menjalankan

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npx prisma generate
npm start
```
