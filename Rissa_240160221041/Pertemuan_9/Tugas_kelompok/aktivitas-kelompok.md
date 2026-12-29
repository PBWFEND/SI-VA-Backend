# Aktivitas Kelompok Pertemuan 9 - Perancangan Alur Register & Login

**Domain Sistem:** Sistem Manajemen Perpustakaan  
**Anggota Kelompok:**
- Muhammad Mulky 
- Rissa Srihandita 

---

## 1. Alur Proses Authentication

### A. Alur Register (`POST /auth/register`)

```text
[Client] ──(POST /auth/register)──> [Validasi Input]
                                         │
                          ┌──────────────┴──────────────┐
                       (Gagal)                       (Lolos)
                          ▼                             ▼
                 [400 Bad Request]           [Cek Email Duplikat]
                                                        │
                                         ┌──────────────┴──────────────┐
                                     (Sudah Ada)                   (Belum Ada)
                                         ▼                             ▼
                                  [409 Conflict]             [Hash Password (scrypt)]
                                                                       │
                                                                       ▼
                                                            [Simpan ke DB Pengguna]
                                                                       │
                                                                       ▼
                                                       [201 Created (Tanpa Hash)]
```

### B. Alur Login (`POST /auth/login`)

```text
[Client] ──(POST /auth/login)─────> [Validasi Input]
                                         │
                          ┌──────────────┴──────────────┐
                       (Gagal)                       (Lolos)
                          ▼                             ▼
                 [400 Bad Request]          [Cari Pengguna by Email]
                                                        │
                                         ┌──────────────┴──────────────┐
                                   (Tidak Ditemukan)             (Ditemukan)
                                         │                             ▼
                                         │               [Verifikasi Hash Password]
                                         │               (crypto.timingSafeEqual)
                                         │                             │
                                         │              ┌──────────────┴──────────────┐
                                         │           (Salah)                       (Cocok)
                                         ▼              ▼                             ▼
                                 [401 Unauthorized: "Email atau password salah"]  [200 OK]
```

---

## 2. Tabel Rancangan Endpoint Authentication

| Endpoint | Input (Request Body) | Aturan Validasi | Operasi Database (Prisma) | Response Sukses | Response Gagal |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST /auth/register` | `{ "nama": string, "email": string, "password": string }` | • **`nama`**: wajib diisi (`string`), tidak kosong setelah `trim()`.<br>• **`email`**: wajib diisi, format email valid, dinormalisasi ke huruf kecil (`toLowerCase().trim()`).<br>• **`password`**: wajib diisi, tipe `string`, panjang minimal 8 karakter. | 1. Cek keunikan email (`findUnique`).<br>2. Jika unik, hash password dengan `scrypt` + salt acak 16-byte (`salt:hash`).<br>3. Simpan record baru ke tabel `Pengguna` (`create`) dengan `select` mengecualikan `passwordHash`. | **`201 Created`**<br>`{ "success": true, "message": "Registrasi berhasil", "data": { "id": 1, "nama": "Rissa Srihandita", "email": "rissa@perpustakaan.ac.id", "createdAt": "2026-12-11T16:47:20.278Z" } }` | • **`400 Bad Request`**: Input kosong, tipe data salah, format email tidak valid, atau password < 8 karakter.<br>• **`409 Conflict`**: Email sudah terdaftar (Prisma `P2002`).<br>• **`500 Internal Server Error`**: Kegagalan tak terduga pada server/DB. |
| `POST /auth/login` | `{ "email": string, "password": string }` | • **`email`**: wajib diisi (`string`), tidak kosong, dinormalisasi ke `toLowerCase().trim()`.<br>• **`password`**: wajib diisi (`string`), tidak kosong. | 1. Cari user berdasarkan email (`findUnique`).<br>2. Jika ditemukan, ambil `passwordHash` tersimpan lalu bandingkan dengan input menggunakan `crypto.timingSafeEqual`. | **`200 OK`**<br>`{ "success": true, "message": "Login berhasil", "data": { "id": 1, "nama": "Rissa Srihandita", "email": "rissa@perpustakaan.ac.id" } }` | • **`400 Bad Request`**: Field email atau password kosong / bukan string.<br>• **`401 Unauthorized`**: Email tidak ditemukan ATAU password salah — memakai pesan generik: `"Email atau password salah"`.<br>• **`500 Internal Server Error`**: Kegagalan tak terduga pada server/DB. |

---

## 3. Hasil Tinjauan Silang (Peer-Review Keamanan Rancangan)

| Aspek Tinjauan | Potensi Celah Keamanan | Mitigasi / Standar Perbaikan pada Rancangan |
| :--- | :--- | :--- |
| **1. Kebocoran Password / Hash** | • Password disimpan dalam bentuk plaintext di database.<br>• Menggunakan fungsi hash cepat yang tidak aman untuk password seperti MD5 atau SHA-256 tanpa salt.<br>• Field `password` atau `passwordHash` ikut terkirim di objek `data` pada response JSON `201`/`200` atau tercatat di log error server. | • Wajib di-hash menggunakan algoritma *key-derivation* lambat (`scrypt`, `bcrypt`, atau `argon2`) dengan salt acak unik per pengguna.<br>• Gunakan `select` eksplisit pada Prisma query (`create` / `findUnique`) agar kolom `passwordHash` tidak pernah dikembalikan ke layer controller/response. |
| **2. Email Duplikat** | • Dua akun terdaftar dengan email sama karena tidak ada constraint `@unique` pada skema database (hanya mengandalkan pengecekan `if` di kode yang rentan *race condition*).<br>• Perbedaan huruf besar/kecil (`Rissa@mail.com` vs `rissa@mail.com`) dianggap email berbeda. | • Pasang atribut `@unique` pada kolom `email` di `schema.prisma`.<br>• Normalisasi semua input email dengan `.trim().toLowerCase()` sebelum query.<br>• Tangkap kode error database `P2002` (*Unique constraint failed*) dan kembalikan status `409 Conflict`. |
| **3. Pesan Error Login (User Enumeration)** | • Server membedakan pesan gagal: `"Email tidak terdaftar"` (`404`) vs `"Password salah"` (`401`), sehingga memudahkan penyerang memetakan daftar email aktif di sistem (*account enumeration*). | • Samakan status kode (`401 Unauthorized`) dan pesan error untuk kedua kondisi gagal tersebut menjadi satu pesan generik: `"Email atau password salah"`.<br>• Gunakan `crypto.timingSafeEqual` agar waktu pemrosesan perbandingan hash konstan dan tidak membocorkan informasi lewat selisih waktu respons (*timing attack*). |
| **4. Pencampuran Authentication & Authorization** | • Endpoint `/auth/register` mengizinkan client mengirimkan field `"role": "ADMIN"` langsung di request body.<br>• Logika pengecekan hak akses (misalnya membatasi hapus buku hanya untuk admin) dicampur di dalam `auth.controller.ts` saat proses login. | • Pisahkan tanggung jawab secara tegas:<br>  - **Authentication** (`/auth/*`) hanya menjawab *"Siapa pengguna ini?"* (verifikasi identitas via email & password).<br>  - **Authorization** menjawab *"Apa yang boleh dilakukan pengguna ini?"* (diatur terpisah lewat role default di database dan middleware otorisasi pada route resource seperti `/buku`).<br>• Jangan pernah menerima input `role` dari body publik saat registrasi. |