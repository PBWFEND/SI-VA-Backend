# Latihan Individu — Pertemuan 9: Authentication

**Mahasiswa:** Faishal Rizky Fadhilah  
**NIM:** `240160221013`  
**Kelas:** SI-VA  
**Proyek Implementasi:** [`../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/README.md)

Dokumentasi indeks dan ringkasan untuk empat butir **Latihan Individu Pertemuan 9 (§19)**. Setiap latihan memiliki artefak terpisah (memanfaatkan implementasi aktual mini project UTS P8 tanpa duplikasi kode):

| Latihan | Artefak Terpisah | Jenis |
| :-: | :--- | :--- |
| **1** | [`latihan-1-validasi-nim.test.ts`](./latihan-1-validasi-nim.test.ts) | Test otomatis validasi format NIM & duplikasi (`node:test`) |
| **2** | [`latihan-2-uji-login.test.ts`](./latihan-2-uji-login.test.ts) | Test otomatis login benar/salah/tidak terdaftar/tipe keliru |
| **3** | [`latihan-3-alasan-hash-sensitif.md`](./latihan-3-alasan-hash-sensitif.md) | Penjelasan tertulis mengapa hash tidak boleh dikirim di response |
| **4** | [`latihan-4-sequence-salt-login.mmd`](./latihan-4-sequence-salt-login.mmd) | File diagram Mermaid `sequenceDiagram` terpisah |

Menjalankan test Latihan 1 dan Latihan 2 langsung dari folder ini:
```bash
cd Pertemuan-9/Latihan-Individu
node --test --experimental-strip-types latihan-1-validasi-nim.test.ts latihan-2-uji-login.test.ts
```
Hasil verifikasi aktual: **`tests 6 | suites 2 | pass 6 | fail 0`**.

---

## Latihan 1 — Menambahkan `nim` sebagai Identitas Unik Kedua dan Validasi Formatnya

### Alasan
Pada domain Manajemen Data Mahasiswa, email dapat berubah atau dimiliki secara terpisah dari identitas akademik. Menambahkan `nim` sebagai identitas unik kedua mencegah satu mahasiswa mendaftarkan beberapa akun berbeda dengan NIM yang sama.

### Implementasi Aktual pada Proyek
1. **Schema Prisma** ([`prisma/schema.prisma`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/prisma/schema.prisma)):
   ```prisma
   model Pengguna {
     id           Int      @id @default(autoincrement())
     nama         String
     email        String   @unique
     nim          String   @unique
     passwordHash String
     createdAt    DateTime @default(now())

     @@map("pengguna")
   }
   ```
2. **Migration SQL** ([`prisma/migrations/20261230053936_add_pengguna/migration.sql`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/prisma/migrations/20261230053936_add_pengguna/migration.sql)):
   ```sql
   CREATE UNIQUE INDEX "pengguna_email_key" ON "pengguna"("email");
   CREATE UNIQUE INDEX "pengguna_nim_key" ON "pengguna"("nim");
   ```
3. **Validasi Controller** ([`src/controller/auth.controller.ts`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/src/controller/auth.controller.ts)):
   - Pola validasi: `const NIM_PATTERN = /^\d{12}$/;`
   - `nim` wajib bertipe `string` dan tepat 12 digit angka setelah `trim()`.
   - Jika tidak sesuai, dikembalikan `400 Bad Request` dengan pesan `"Field 'nim' wajib berupa string tepat 12 digit angka"`.
4. **Service & Penanganan Duplikat** ([`src/service/auth.service.ts`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/src/service/auth.service.ts)):
   - `nim` disimpan dengan `nim.trim()`.
   - Pelanggaran *unique constraint* Prisma (`P2002`) untuk `email` maupun `nim` ditangkap dan dilempar sebagai `ConflictError("Email atau NIM sudah terdaftar")` → `409 Conflict`.

### Contoh Input Valid dan Tidak Valid
| Contoh Input `nim` | Status | Keterangan |
| :--- | :---: | :--- |
| `"240160221013"` | Valid | String tepat 12 digit angka |
| `"24016"` | Ditolak (`400`) | Kurang dari 12 digit |
| `"24016022101A"` | Ditolak (`400`) | Mengandung huruf |
| `240160221013` *(number)* | Ditolak (`400`) | Tipe data keliru (bukan string) |
| `"240160221013"` *(sudah terdaftar)* | Ditolak (`409`) | Melanggar unique constraint `pengguna_nim_key` |

---

## Latihan 2 — Pengujian Login Benar/Salah, Email Tidak Terdaftar, dan Tipe Field Keliru

Pengujian disimpan secara **permanen** pada [`tests/auth.test.ts`](../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/tests/auth.test.ts) menggunakan modul bawaan `node:test` dan `node:assert/strict` (tanpa dependency tambahan).

### Perintah Menjalankan
```bash
cd Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah
node --test --experimental-strip-types tests/auth.test.ts
```

### Hasil Pengujian Aktual (`POST /auth/login`)
| Skenario | Request Payload | Expected | Actual | Hasil |
| :--- | :--- | :---: | :---: | :---: |
| Login kredensial benar | `{ "email": "  TEST-P9-AUTH@example.com ", "password": "<password-uji>" }` | `200` | `200` | **PASS** |
| Login password salah (termasuk < 8 karakter) | `{ "email": "test-p9-auth@example.com", "password": "salah" }` | `401` | `401` | **PASS** |
| Login email tidak terdaftar | `{ "email": "tidak-terdaftar-p9@example.com", "password": "<password-uji>" }` | `401` | `401` | **PASS** |
| Login password kosong | `{ "email": "test-p9-auth@example.com", "password": "" }` | `400` | `400` | **PASS** |
| Login email format tidak valid | `{ "email": "salah-format", "password": "<password-uji>" }` | `400` | `400` | **PASS** |
| Login tipe field keliru | `{ "email": 12345, "password": true }` | `400` | `400` | **PASS** |
| Login body `null` | `null` | `400` | `400` | **PASS** |

- Pesan `401` untuk password salah dan email tidak terdaftar **identik**: `"Email atau password tidak sesuai"`.
- Seluruh suite `tests/auth.test.ts` (14 test / 4 suite, termasuk hashing, register, penyimpanan hash di database, login, keamanan response, dan regresi P8) lulus **14/14 (0 gagal)**.

---

## Latihan 3 — Mengapa Hash Tidak Boleh Menjadi Pengganti Password pada Response?

1. **Perbedaan Password Plaintext dan Password Hash:**
   - *Password plaintext* adalah kata sandi asli yang diketik pengguna.
   - *Password hash* adalah hasil transformasi satu arah dari password (ditambah salt acak) menggunakan algoritma *key derivation* seperti `scrypt`. Hash tidak dirancang untuk dikembalikan menjadi password asli secara langsung.
2. **Fungsi Salt:**
   - Salt adalah nilai acak unik (`randomBytes(16)`) yang dibuat berbeda untuk setiap akun. Salt memastikan dua pengguna dengan password sama menghasilkan hash berbeda dan mencegah serangan *rainbow table*.
3. **Fungsi `scrypt`:**
   - `scrypt` sengaja membutuhkan biaya CPU dan memori lebih tinggi dibanding hash cepat seperti SHA-256 sehingga memperlambat upaya tebakan password (*brute-force*).
4. **Mengapa Hash Tetap Informasi Sensitif:**
   - Meskipun tidak berupa plaintext, *password hash* adalah kredensial verifikasi milik server.
   - Jika hash bocor ke client, penyerang dapat melakukan serangan **offline brute-force / dictionary attack** terhadap hash tersebut tanpa terkena batas kecepatan server.
   - Hash juga tidak pernah dibutuhkan oleh client/frontend; proses verifikasi hanya dilakukan di backend.
5. **Mengapa Tidak Boleh Masuk Log:**
   - Log server sering tersimpan lebih lama, dibagikan ke banyak tim, atau dikirim ke sistem monitoring. Menyimpan `password` maupun `passwordHash` di log memperbesar permukaan kebocoran kredensial.

### Contoh Response Aman dari Implementasi Aktual
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Pengguna Uji P9",
    "email": "test-p9-auth@example.com",
    "nim": "240160229701",
    "createdAt": "2026-12-30T06:52:47.000Z"
  }
}
```
Tidak terdapat field `password`, `passwordHash`, salt, maupun token JWT pada response.

---

## Latihan 4 — Sequence Diagram Pembuatan Salt dan Verifikasi Login

```mermaid
sequenceDiagram
    actor Client
    participant Ctrl as auth.controller.ts
    participant Svc as auth.service.ts
    participant Crypto as node:crypto
    participant DB as SQLite (Prisma)

    Note over Client,DB: Proses 1 — Registrasi (POST /auth/register)
    Client->>Ctrl: POST /auth/register {nama, email, nim, password}
    Ctrl->>Ctrl: Validasi body, nama, email, nim (12 digit), password (>= 8)
    alt Validasi gagal
        Ctrl-->>Client: 400 Bad Request {success: false, errors}
    else Validasi lulus
        Ctrl->>Svc: buatAkun({nama, email, nim, password})
        Svc->>Crypto: randomBytes(16) -> salt
        Svc->>Crypto: scrypt(password, salt, 64) -> derivedKey
        Svc->>Svc: Format "scrypt$<salt-hex>$<derived-key-hex>"
        Svc->>DB: prisma.pengguna.create(..., select profil publik)
        alt Duplikat email / nim (P2002)
            DB-->>Svc: Prisma Error P2002
            Svc-->>Ctrl: throw ConflictError (409)
            Ctrl-->>Client: 409 Conflict (melalui error handler app.ts)
        else Berhasil disimpan
            DB-->>Svc: {id, nama, email, nim, createdAt}
            Svc-->>Ctrl: ProfilPublik (tanpa passwordHash)
            Ctrl-->>Client: 201 Created {success: true, data}
        end
    end

    Note over Client,DB: Proses 2 — Login (POST /auth/login)
    Client->>Ctrl: POST /auth/login {email, password}
    Ctrl->>Ctrl: Validasi body, email, password (non-kosong)
    alt Validasi gagal
        Ctrl-->>Client: 400 Bad Request {success: false, errors}
    else Validasi lulus
        Ctrl->>Svc: autentikasi(email, password)
        Svc->>DB: prisma.pengguna.findUnique({where: {email}})
        alt Pengguna tidak ditemukan
            DB-->>Svc: null
            Svc-->>Ctrl: null
            Ctrl-->>Client: 401 Unauthorized "Email atau password tidak sesuai"
        else Pengguna ditemukan
            DB-->>Svc: {id, nama, email, nim, passwordHash, createdAt}
            Svc->>Svc: Validasi format & split "scrypt$<salt>$<key>"
            Svc->>Crypto: scrypt(password, salt, 64) -> actualKey
            Svc->>Crypto: timingSafeEqual(actualKey, expectedKey)
            alt Password salah / hash tidak valid
                Svc-->>Ctrl: null
                Ctrl-->>Client: 401 Unauthorized "Email atau password tidak sesuai"
            else Password cocok
                Svc-->>Ctrl: ProfilPublik (tanpa passwordHash)
                Ctrl-->>Client: 200 OK {success: true, data}
            end
        end
    end
```

### Penjelasan Alur
- Pada **registrasi**, salt acak 16 byte dibuat unik setiap kali `hashPassword` dipanggil, lalu disimpan bersama derived key 64 byte dalam satu string berformat `scrypt$<salt-hex>$<derived-key-hex>`.
- Pada **login**, server mengambil salt dari `passwordHash` tersimpan, menurunkan ulang derived key dari password kandidat dengan `scrypt`, lalu membandingkan kedua buffer menggunakan `timingSafeEqual` agar waktu perbandingan konstan.
- Jika email tidak ditemukan atau password salah, `autentikasi` mengembalikan `null` dan controller mengirim pesan `401` yang identik.
