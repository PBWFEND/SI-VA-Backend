# Latihan Individu — Pertemuan 9
## Authentication: Register, Login, dan Password Hashing

**Nama Mahasiswa:** Khoirunnisa Sholeha  
**NIM:** 240160221018  
**Kelas:** SI-VA  
**Studi Kasus:** Sistem Informasi Absensi Organisasi

---

## 1. Tujuan Latihan

Memperluas fitur authentication Pertemuan 9 agar mendukung identitas unik kedua (`nim`), memastikan validasi tipe dan format masukan berjalan ketat (termasuk saat tipe field keliru), memahami alasan `passwordHash` tidak boleh dikembalikan ke client, serta memodelkan alur pembuatan salt dan verifikasi login menggunakan `scrypt`.

---

## 2. Ringkasan Instruksi Asli Dosen (`09-Pertemuan-9.md` Bagian 19)

1. Tambahkan `nim` sebagai identitas unik kedua dan validasi formatnya.
2. Uji login benar/salah, email tidak terdaftar, serta tipe field keliru.
3. Jelaskan mengapa hash tidak boleh menjadi pengganti password pada response.
4. Gambar sequence pembuatan salt dan verifikasi login.
5. *(Pendukung)* Jawab pertanyaan Kuis Formatif Bagian 21.

---

## 3. Implementasi yang Dilakukan

- **Unique Constraint & Validasi `nim`:** Model `Pengguna` mendefinisikan `nim String? @unique`; `handlerRegister` memvalidasi `nim` opsional menggunakan `/^\d{8,20}$/` (string angka 8–20 digit), sedangkan `authService.register` menangkap Prisma `P2002` menjadi HTTP `409 Conflict` untuk duplikasi `email` maupun `nim`.
- **Validasi Tipe Field & Non-Objek JSON:** `handlerRegister` dan `handlerLogin` memvalidasi `req.body` harus berupa objek JSON non-array, setiap field diperiksa bertipe `string` sebelum `.trim()` (menolak angka/boolean/objek dengan `400 Bad Request`), serta menolak field terlarang seperti `role`.
- **Pengujian Tipe Field Keliru:** Menambahkan kasus uji HTTP nyata di `tests/p9.test.ts` untuk `nama: 12345`, `nim: 240160221018` (bertipe number), `password: true`, array body `["bukan-objek-json"]` pada `/auth/register`, serta `email: 12345`, `password: { nested: true }`, dan array body pada `/auth/login`.

---

## 4. Lokasi File Implementasi

- Schema Prisma: [schema.prisma](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-9/Tugas-Authentication/prisma/schema.prisma)
- Controller Validasi Auth: [auth.controller.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-9/Tugas-Authentication/src/controller/auth.controller.ts)
- Service Hashing & DB: [auth.service.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-9/Tugas-Authentication/src/service/auth.service.ts)
- Test Suite Otomatis: [p9.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-9/Tugas-Authentication/tests/p9.test.ts)

---

## 5. Mengapa Hash Tidak Boleh Menggantikan Password pada Response

`passwordHash` tetap merupakan data sensitif keamanan karena:

1. Jika bocor ke client atau log, penyerang dapat melakukan serangan *offline brute-force* / *dictionary attack* tanpa terkena pembatasan server.
2. Client tidak memerlukan `passwordHash` untuk menampilkan profil atau menjalankan fitur aplikasi apa pun.
3. Mengirim hash membuka informasi tentang algoritma (`scrypt`), salt, serta panjang kunci yang digunakan server.

---

## 6. Diagram Sequence Pembuatan Salt dan Verifikasi Login

```mermaid
sequenceDiagram
    participant C as Client
    participant Ctrl as AuthController
    participant Svc as AuthService
    participant Crypto as node:crypto (scrypt)
    participant DB as SQLite (Prisma)

    Note over C,DB: Alur Register
    C->>Ctrl: POST /auth/register (nama, email, nim, password)
    Ctrl->>Ctrl: Validasi tipe string, format, panjang, allowlist
    Ctrl->>Svc: register(payload)
    Svc->>Crypto: randomBytes(16) -> salt
    Svc->>Crypto: scrypt(password, salt, 64) -> derivedKey
    Svc->>DB: INSERT pengguna (passwordHash = scrypt$salt$key)
    DB-->>Svc: record tersimpan
    Svc-->>Ctrl: profil publik via PUBLIC_SELECT (tanpa passwordHash)
    Ctrl-->>C: 201 Created

    Note over C,DB: Alur Login
    C->>Ctrl: POST /auth/login (email, password)
    Ctrl->>Ctrl: Validasi tipe string & format email
    Ctrl->>Svc: login(email, password)
    Svc->>DB: SELECT pengguna WHERE email = ?
    DB-->>Svc: pengguna + passwordHash
    Svc->>Svc: parse salt & expectedKey tersimpan
    Svc->>Crypto: scrypt(inputPassword, salt, 64) -> candidateKey
    Svc->>Crypto: timingSafeEqual(candidateKey, expectedKey)
    alt Cocok
        Svc-->>Ctrl: profil publik
        Ctrl-->>C: 200 OK
    else Tidak cocok / email tidak ada
        Svc-->>Ctrl: AuthError (401)
        Ctrl-->>C: 401 Unauthorized ("Email atau password salah")
    end
```

---

## 7. Cara Menjalankan Pengujian

```powershell
cd D:\Khoirunnisa\SI-VA-Backend\KhoirunnisaSholeha_240160221018\Pertemuan-9\Tugas-Authentication
npm run typecheck
npm test
```

---

## 8. Bukti Output Aktual

```text
> pertemuan-9-authentication-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-9-authentication-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 9 - Password Hashing (scrypt + salt)
  ✔ menghasilkan salt acak unik untuk password yang sama dan memverifikasi dengan timingSafeEqual (668.8198ms)
✔ Pertemuan 9 - Password Hashing (scrypt + salt) (687.4801ms)
▶ Pertemuan 9 - System & Health Endpoints
  ✔ GET / dan GET /api/health merespons 200 serta route tak dikenal merespons 404 (146.6732ms)
✔ Pertemuan 9 - System & Health Endpoints (148.2033ms)
▶ Pertemuan 9 - Authentication (/auth/register & /auth/login)
  ✔ POST /auth/register berhasil menyimpan hash scrypt dan mengembalikan profil publik tanpa passwordHash (287.0733ms)
  ✔ POST /auth/register mendukung nim opsional dan menolak email atau NIM duplikat (409) (440.8509ms)
  ✔ POST /auth/register menolak input tidak valid dan field terlarang seperti role (400) (50.5475ms)
  ✔ POST /auth/login menolak tipe field keliru maupun body bukan objek JSON (400) (16.6368ms)
  ✔ POST /auth/login mengembalikan 200 tanpa hash dan pesan 401 identik untuk password salah atau akun tak ada (405.7505ms)
✔ Pertemuan 9 - Authentication (/auth/register & /auth/login) (1202.2586ms)
▶ Pertemuan 9 - CRUD Anggota (Pemulihan dari Pertemuan 8)
  ✔ mendukung GET list, GET by ID, POST, PATCH, dan DELETE beserta kasus error 400/404/409 (218.0976ms)
  ✔ DELETE /anggota/:id mengembalikan 409 jika anggota masih direferensikan data absensi (54.7605ms)
✔ Pertemuan 9 - CRUD Anggota (Pemulihan dari Pertemuan 8) (274.0189ms)
▶ Pertemuan 9 - CRUD Absensi (Pemulihan dari Pertemuan 8)
  ✔ mendukung POST, GET dengan filter, GET by ID, PATCH, dan DELETE beserta kasus error 400/404/409 (164.4626ms)
✔ Pertemuan 9 - CRUD Absensi (Pemulihan dari Pertemuan 8) (164.806ms)
ℹ tests 10
ℹ suites 5
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 5282.2306
```

---

## 9. Penjelasan Hasil & Kesimpulan

- Seluruh 10 test pada 5 suite lulus (`fail 0`, `typecheck` 0 error) menggunakan database SQLite sementara terisolasi.
- Input dengan format NIM tidak valid, duplikasi `email`/`nim` (`409`), tipe data keliru (`nama: 12345`, `nim: 240160221018`, `password: true`, array JSON), maupun kredensial login salah/tidak terdaftar (`401` dengan pesan identik) bekerja konsisten tanpa kebocoran `passwordHash`.
- **Status Latihan Individu Pertemuan 9:** **PASS**.

---

## Lampiran: Jawaban Kuis Formatif

1. **Authentication vs Authorization:** Authentication memverifikasi *siapa* pengguna (email & password / token); authorization menentukan *apa* yang boleh diakses berdasarkan role/permission.
2. **Fungsi salt:** Nilai acak unik per akun agar dua password sama tidak menghasilkan hash sama dan menggagalkan *rainbow table*.
3. **Mengapa tidak plaintext:** Kebocoran database akan langsung mengekspos seluruh password pengguna.
4. **Mengapa pesan login umum:** Mencegah *user enumeration* sehingga pihak luar tidak tahu email mana yang terdaftar.
5. **Perbedaan session dan token:** Session menyimpan status login di server (umumnya memakai session cookie), sedangkan token (seperti JWT) membawa klaim yang diverifikasi secara *stateless* melalui header `Authorization: Bearer <token>`.
