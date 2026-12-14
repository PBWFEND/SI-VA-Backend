# Latihan Individu Pertemuan 9 — Authentication, Validasi NIM Unik Kedua, dan Verifikasi Hash

**Nama:** Nabilla Natasya Putri  
**NIM:** 240160221029  
**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Proyek Acuan:** [`../tugas-otentikasi/`](../tugas-otentikasi/) (Sistem Informasi Absensi Organisasi/Mahasiswa)  

---

## 1. Tujuan Latihan

1. Menambahkan `nim` sebagai identitas unik kedua pada model `Pengguna` beserta validasi formatnya (`8–15` digit angka).
2. Menguji skenario login berhasil, password salah, email tidak terdaftar, dan tipe field keliru.
3. Menjelaskan secara teknis alasan hash password (`scrypt$salt$key`) tidak boleh dijadikan pengganti password pada response API.
4. Menggambarkan diagram alur pembuatan salt dan verifikasi password saat login.

---

## 2. Penambahan `nim` sebagai Identitas Unik Kedua

Pada [`prisma/schema.prisma`](../tugas-otentikasi/prisma/schema.prisma), model `Pengguna` memiliki dua kolom unik:
- `email String @unique` (wajib diisi saat register dan dipakai untuk login).
- `nim String? @unique` (identitas unik kedua mahasiswa pada domain Sistem Absensi).

Pada [`src/controller/auth.controller.ts`](../tugas-otentikasi/src/controller/auth.controller.ts), apabila field `nim` disertakan saat `POST /auth/register`:
- Tipenya wajib `string`.
- Formatnya divalidasi dengan pola `/^\d{8,15}$/` setelah `.trim()`.
- Jika `nim` sudah terdaftar pada akun lain, unique constraint database memicu Prisma error `P2002` yang dipetakan menjadi status **`409 Conflict`** (`"NIM sudah terdaftar"`).

---

## 3. Mengapa Hash Tidak Boleh Menggantikan Password di Response API

1. **Membocorkan Informasi Kriptografis ke Pihak Luar:** Format hash `scrypt$<saltHex>$<derivedKeyHex>` memuat salt dan hasil derivasi kunci. Mengirimkannya dalam JSON response sama saja dengan mengekspos material serangan *offline brute-force / dictionary attack* jika payload respons disadap, dicatat di log client, atau diakses melalui XSS.
2. **Melanggar Prinsip Minimal Data Exposure:** Client cukup menerima profil publik (`id`, `nama`, `nim`, `email`, `createdAt`). Hash hanya diperlukan oleh server untuk verifikasi kredensial.
3. **Berisiko Jika Terjadi Salah Paham Otorisasi:** Mengembalikan hash membuat seolah-olah hash bisa dikirim balik sebagai token otentikasi, padahal hash bersifat statis per password dan tidak memiliki masa kedaluwarsa (`exp`) maupun tanda tangan sesi/JWT.

---

## 4. Diagram Sequence Pembuatan Salt, Hashing, dan Verifikasi Login

```mermaid
sequenceDiagram
    actor User as Pengguna
    participant Ctrl as auth.controller.ts
    participant Svc as auth.service.ts
    participant Crypto as node:crypto (scrypt)
    participant DB as SQLite (Prisma)

    rect rgb(235, 245, 255)
    Note over User,DB: Alur 1 — Pembuatan Salt & Hash saat Register
    User->>Ctrl: POST /auth/register { nama, nim?, email, password }
    Ctrl->>Ctrl: Validasi tipe, format email, nim, panjang password >= 8
    Ctrl->>Svc: buatAkun(...)
    Svc->>Crypto: randomBytes(16) -> salt
    Svc->>Crypto: scrypt(password, salt, 64) -> derivedKey
    Svc->>Svc: Format "scrypt$" + saltHex + "$" + derivedKeyHex
    Svc->>DB: INSERT INTO pengguna (tanpa return passwordHash)
    DB-->>Svc: Profil publik { id, nama, nim, email, createdAt }
    Svc-->>Ctrl: Profil publik
    Ctrl-->>User: 201 Created + profil publik
    end

    rect rgb(240, 255, 240)
    Note over User,DB: Alur 2 — Verifikasi Password saat Login
    User->>Ctrl: POST /auth/login { email, password }
    Ctrl->>Ctrl: Validasi tipe, format email, panjang password >= 8
    Ctrl->>Svc: autentikasi(email, password)
    Svc->>DB: SELECT * FROM pengguna WHERE email = ?
    DB-->>Svc: Record akun + storedHash
    Svc->>Svc: Pecah storedHash -> algorithm, saltHex, expectedKeyHex
    Svc->>Crypto: scrypt(kandidatPassword, salt, 64) -> actualKey
    Svc->>Crypto: timingSafeEqual(actualKey, expectedKey)
    alt Password cocok
        Svc-->>Ctrl: Profil publik (tanpa passwordHash)
        Ctrl-->>User: 200 OK + profil publik
    else Email tidak ada atau password salah
        Svc-->>Ctrl: null
        Ctrl-->>User: 401 Unauthorized ("Email atau password tidak sesuai")
    end
    end
```

---

## 5. Hasil Pengujian Otomatis (`test-latihan-9.ts`)

Skrip uji [`test-latihan-9.ts`](./test-latihan-9.ts) dijalankan menggunakan perintah:
```powershell
node --experimental-strip-types test-latihan-9.ts
```

Hasil eksekusi aktual (**8/8 PASS**):

| No | Skenario Pengujian | Method | Endpoint | Ekspektasi | Aktual | Status |
|:-:|:---|:---:|---|---:|---:|:---:|
| 1 | Register valid dengan NIM unik | `POST` | `/auth/register` | 201 | 201 | PASS |
| 2 | Register dengan NIM duplikat ditolak | `POST` | `/auth/register` | 409 | 409 | PASS |
| 3 | Register dengan format NIM tidak valid ditolak | `POST` | `/auth/register` | 400 | 400 | PASS |
| 4 | Register dengan tipe field keliru ditolak | `POST` | `/auth/register` | 400 | 400 | PASS |
| 5 | Login kredensial benar | `POST` | `/auth/login` | 200 | 200 | PASS |
| 6 | Login password salah | `POST` | `/auth/login` | 401 | 401 | PASS |
| 7 | Login email tidak terdaftar | `POST` | `/auth/login` | 401 | 401 | PASS |
| 8 | Login tipe field keliru ditolak | `POST` | `/auth/login` | 400 | 400 | PASS |

---

## 6. Jawaban Kuis Formatif Pertemuan 9

1. **Perbedaan Authentication dan Authorization:** Authentication memverifikasi *siapa* pengguna melalui bukti kredensial (misalnya email & password), sedangkan Authorization menentukan *tindakan/resource apa* yang boleh diakses setelah identitas terbukti (misalnya role).
2. **Fungsi Salt pada Password Hashing:** Memastikan password yang sama milik dua akun berbeda tetap menghasilkan hash berbeda dan mencegah serangan *rainbow table* pra-komputasi.
3. **Mengapa Password Tidak Disimpan Plaintext:** Apabila berkas database (`dev.db`) terbaca atau bocor, password asli pengguna dapat langsung diambil dan disalahgunakan.
4. **Mengapa Kegagalan Login Memakai Pesan Umum:** Agar pihak luar tidak dapat membedakan apakah email terdaftar atau tidak (*user enumeration*).
5. **Satu Perbedaan Session dan Token:** Session menyimpan state login di server (diakses lewat session ID pada cookie), sedangkan token (seperti JWT) membawa klaim yang ditandatangani server dan dikirim client pada header `Authorization: Bearer <token>`.

---

## 7. Catatan Pemanfaatan AI

AI Assistant digunakan untuk membantu memvalidasi alur pemeriksaan tipe body JSON, memastikan implementasi `scrypt` + `timingSafeEqual` sesuai dokumentasi Node.js `node:crypto`, serta menyusun skenario pengujian negatif pada `test-latihan-9.ts`. Seluruh hasil kode telah diverifikasi dan diuji langsung terhadap database SQLite lokal.

