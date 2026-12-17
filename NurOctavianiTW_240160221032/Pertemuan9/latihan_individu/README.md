# Latihan Individu — Pertemuan 9
## Validasi NIM Unik, Pengujian Authentication, Keamanan Hash, dan Sequence Verifikasi

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Studi Kasus:** Sistem Informasi Perpustakaan

---

## 1. Penambahan `nim` sebagai Identitas Unik Kedua

Pada implementasi `tugas_authentication`, model `Pengguna` di `prisma/schema.prisma` mendefinisikan `nim` dan `email` sebagai field unik (`@unique`):

- **Aturan validasi format NIM:** string, setelah `trim()` hanya terdiri dari angka dengan panjang 8 sampai 15 digit (`/^\d{8,15}$/`).
- **Aturan keunikan:** apabila `nim` atau `email` sudah digunakan akun lain, database menolak dengan kode Prisma `P2002` dan API mengembalikan `409 Conflict` (`"Email atau NIM sudah terdaftar"`).

---

## 2. Mengapa Password Hash Tidak Boleh Dikirim dalam Response

1. **Membuka permukaan serangan offline:** Meskipun hash satu arah tidak dapat dibalik secara langsung, apabila nilai `scrypt$salt$hash` dikirimkan melalui API response, pihak yang mencegat atau mengakses response dapat melakukan *brute-force* atau *dictionary attack* secara offline tanpa batasan server.
2. **Mengungkap skema penyimpanan internal:** Format hash memberi informasi kepada pihak luar mengenai algoritma (`scrypt`), panjang salt, dan struktur penyimpanan kredensial di backend.
3. **Prinsip *least privilege* data:** Client hanya memerlukan profil publik (`id`, `nim`, `nama`, `email`, `role`) untuk menampilkan informasi akun, bukan artefak verifikasi kriptografi.

---

## 3. Sequence Diagram Pembuatan Salt dan Verifikasi Login

```mermaid
sequenceDiagram
    actor User as Pengguna
    participant Ctrl as AuthController
    participant Svc as AuthService
    participant Crypto as node:crypto (scrypt)
    participant DB as SQLite / Prisma

    Note over User,DB: Alur Register (Pembuatan Salt & Hash)
    User->>Ctrl: POST /auth/register {nim, nama, email, password}
    Ctrl->>Ctrl: Validasi tipe, format NIM/email, panjang password, tolak role publik
    Ctrl->>Svc: register(payload)
    Svc->>Crypto: randomBytes(16) -> saltHex
    Svc->>Crypto: scrypt(password, salt, 64) -> derivedKeyHex
    Svc->>Svc: Format "scrypt$" + saltHex + "$" + derivedKeyHex
    Svc->>DB: prisma.pengguna.create({nim, nama, email, passwordHash, role: "anggota"})
    DB-->>Svc: Record Pengguna (atau P2002 -> 409)
    Svc-->>Ctrl: Profil publik (tanpa passwordHash)
    Ctrl-->>User: 201 Created + profil publik

    Note over User,DB: Alur Login (Verifikasi Salt & timingSafeEqual)
    User->>Ctrl: POST /auth/login {email, password}
    Ctrl->>Ctrl: Validasi tipe dan format email
    Ctrl->>Svc: login(email, password)
    Svc->>DB: prisma.pengguna.findUnique({where: {email}})
    DB-->>Svc: Data Pengguna + passwordHash (atau null)
    Svc->>Svc: Pisah prefix "scrypt", saltHex, storedHashHex
    Svc->>Crypto: scrypt(inputPassword, salt, 64) -> derivedKeyBuffer
    Svc->>Crypto: timingSafeEqual(derivedKeyBuffer, storedHashBuffer)
    Crypto-->>Svc: true / false
    Svc-->>Ctrl: Profil publik jika cocok, null/401 jika tidak
    Ctrl-->>User: 200 OK (atau 401 "Email atau password salah")
```

---

## 4. Skenario Uji dan Hasil Pengujian Aktual

Pengujian dijalankan terhadap project `Pertemuan9/tugas_authentication/` pada port `3009` setelah migrasi database SQLite.

| No | Skenario Uji | Status Aktual | Ringkasan Hasil Aktual |
| :-: | :--- | :---: | :--- |
| 1 | Register valid dengan NIM `240160221032` | `201 Created` | Mengembalikan `{ id, nim, nama, email, role: "anggota" }`, tanpa `passwordHash`. |
| 2 | Register ulang dengan NIM sama (`240160221032`) dan email berbeda | `409 Conflict` | Ditolak karena unique constraint `nim`. |
| 3 | Register dengan format NIM tidak valid (`"ABC-123"`) | `400 Bad Request` | Ditolak dengan pesan validasi format NIM (8–15 digit angka). |
| 4 | Register dengan field `role: "admin"` dari publik | `400 Bad Request` | Ditolak karena field `role` tidak diizinkan pada registrasi publik. |
| 5 | Login kredensial benar | `200 OK` | Verifikasi `scrypt` + `timingSafeEqual` berhasil, mengembalikan profil publik. |
| 6 | Login password salah | `401 Unauthorized` | Pesan umum `"Email atau password salah"`. |
| 7 | Login email tidak terdaftar | `401 Unauthorized` | Pesan umum `"Email atau password salah"` (identik dengan password salah). |
| 8 | Login dengan tipe input salah (`password: 12345678`) | `400 Bad Request` | Ditolak validasi tipe input sebelum menyentuh database. |

> Detail keluaran aktual JSON dari pengujian tersimpan pada bagian Hasil Pengujian di [README.md](../tugas_authentication/README.md).
