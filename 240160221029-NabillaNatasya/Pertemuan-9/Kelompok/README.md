# Aktivitas Kelompok — Pertemuan 9: Perancangan Authentication (Register, Login, dan Password Hashing)

**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Domain Studi Kasus:** Sistem Informasi Absensi Organisasi/Mahasiswa  

## Anggota Kelompok 1

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## 1. Tujuan Rancangan

Rancangan ini menyusun alur **Authentication** untuk Sistem Informasi Absensi Organisasi/Mahasiswa agar setiap pengurus maupun anggota/mahasiswa dapat mendaftarkan akun (`POST /auth/register`) dan memverifikasi identitasnya saat login (`POST /auth/login`) secara aman tanpa menyimpan password asli di basis data maupun membocorkan hash ke client.

Pada tahap Pertemuan 9 ini, fokus dibatasi hanya pada **Identity & Authentication** (pembuktian identitas). Pengaturan hak akses berbasis role (*Authorization*) dan penerbitan JWT dibahas terpisah pada Pertemuan 10.

---

## 2. Rancangan Model Data Akun (`Pengguna`)

| Field | Tipe | Constraint | Keterangan |
|:---|:---|:---|:---|
| `id` | `Int` | Primary Key (`@id @default(autoincrement())`) | Pengenal unik internal akun |
| `nama` | `String` | Wajib diisi | Nama lengkap pengguna |
| `nim` | `String?` | Opsional, `@unique` | Nomor Induk Mahasiswa (identitas unik kedua pada domain absensi) |
| `email` | `String` | Wajib, `@unique` | Alamat email unik untuk login |
| `passwordHash` | `String` | Wajib, disimpan ter-hash | Format `scrypt$<saltHex>$<derivedKeyHex>` |
| `createdAt` | `DateTime` | `@default(now())` | Waktu pembuatan akun |

---

## 3. Tabel Perancangan Alur Register dan Login

### A. Alur `POST /auth/register`

| Tahap | Komponen / Aturan | Detail Rancangan |
|---|---|---|
| **Input (Request Body)** | JSON Object | `{ "nama": string, "nim"?: string, "email": string, "password": string }` |
| **Validasi Input** | Controller (`bacaKredensial`) | 1. Body wajib berupa objek JSON non-null dan bukan array.<br>2. `nama` wajib string tidak kosong (setelah `trim()`).<br>3. `nim` (jika disertakan) wajib string angka `8–15` digit (`^\d{8,15}$`).<br>4. `email` wajib valid (memiliki satu `@`, domain bertitik, tanpa spasi, maks 120 karakter, dinormalisasi huruf kecil).<br>5. `password` wajib string minimal `8` karakter. |
| **Operasi Database** | Service (`buatAkun`) & Prisma SQLite | 1. Hasilkan `salt` acak 16 byte (`randomBytes(16)`).<br>2. Hitung derived key 64 byte dengan `node:crypto` `scrypt`.<br>3. Format hash: `scrypt$<saltHex>$<derivedKeyHex>`.<br>4. Simpan ke tabel `pengguna` dengan `select` eksplisit **tanpa** `passwordHash`.<br>5. Unique constraint database pada `email` dan `nim` mencegah race condition request bersamaan. |
| **Response Sukses** | `201 Created` | `{ "success": true, "message": "Akun berhasil dibuat", "data": { "id", "nama", "nim", "email", "createdAt" } }` |
| **Response Gagal** | `400 Bad Request` | `{ "success": false, "message": "Validasi gagal", "errors": [...] }` (input kosong, format salah, atau tipe keliru). |
| **Response Gagal** | `409 Conflict` | `{ "success": false, "message": "Email sudah terdaftar" }` atau `"NIM sudah terdaftar"` (Prisma `P2002`). |
| **Response Gagal** | `500 Internal Server Error` | `{ "success": false, "message": "Terjadi kesalahan pada server" }` (tanpa detail SQL/stack trace). |

### B. Alur `POST /auth/login`

| Tahap | Komponen / Aturan | Detail Rancangan |
|---|---|---|
| **Input (Request Body)** | JSON Object | `{ "email": string, "password": string }` |
| **Validasi Input** | Controller (`bacaKredensial`) | 1. Body wajib berupa objek JSON valid.<br>2. `email` wajib berformat valid (dinormalisasi lowercase).<br>3. `password` wajib string minimal `8` karakter. |
| **Operasi Database** | Service (`autentikasi`) & Prisma SQLite | 1. Cari akun menggunakan `prisma.pengguna.findUnique({ where: { email } })`.<br>2. Jika ditemukan, pecah `passwordHash` (`scrypt$salt$key`), hitung ulang derived key dengan salt tersimpan, lalu bandingkan dengan `timingSafeEqual`.<br>3. Kembalikan profil publik saja jika cocok, atau `null` jika tidak ditemukan/tidak cocok. |
| **Response Sukses** | `200 OK` | `{ "success": true, "message": "Login berhasil", "data": { "id", "nama", "nim", "email", "createdAt" } }` |
| **Response Gagal** | `400 Bad Request` | `{ "success": false, "message": "Validasi gagal", "errors": [...] }` |
| **Response Gagal** | `401 Unauthorized` | `{ "success": false, "message": "Email atau password tidak sesuai" }` (pesan umum sama baik untuk email tidak terdaftar maupun password salah). |

---

## 4. Tinjauan Risiko & Evaluasi Rancangan

1. **Potensi Kebocoran Password dan Hash:**
   - *Risiko:* Mengembalikan seluruh object hasil query Prisma (`return pengguna`) secara tidak sengaja akan mengirim kolom `passwordHash` ke client.
   - *Mitigasi:* Menggunakan `select` eksplisit (`id`, `nama`, `nim`, `email`, `createdAt`) saat `create` dan menyusun ulang objek return secara eksplisit saat `login`, serta tidak pernah mencatat `password` atau `passwordHash` di `console.log`.
2. **Penanganan Email/NIM Duplikat (Race Condition):**
   - *Risiko:* Pengecekan manual `findUnique` sebelum `create` dapat gagal bila dua request dikirim bersamaan (*concurrent requests*).
   - *Mitigasi:* Menegakkan `@unique` di level skema database SQLite dan menangkap error Prisma `P2002` untuk diubah menjadi status `409 Conflict`.
3. **Pesan Login yang Aman (Anti User Enumeration):**
   - *Risiko:* Mengembalikan `"Email tidak ditemukan"` vs `"Password salah"` memudahkan penyerang melakukan enumerasi akun aktif.
   - *Mitigasi:* Menggunakan pesan tunggal `"Email atau password tidak sesuai"` dengan status `401 Unauthorized` untuk kedua kondisi.
4. **Pemisahan Authentication dan Authorization:**
   - *Prinsip:* Endpoint Pertemuan 9 hanya memverifikasi identitas pengguna. Pembatasan akses endpoint `/absensi` berdasarkan role (`mahasiswa`, `pengurus`, `admin`) serta penerbitan JWT dipisahkan ke Pertemuan 10 agar tanggung jawab tiap lapisan jelas.

---

## 5. Ringkasan Diskusi Pemantik Kasus & Kuis Formatif

1. **Perbedaan Identity, Authentication, dan Authorization:** *Identity* adalah atribut pengenal akun (`id`, `email`, `nim`); *Authentication* memverifikasi kebenaran identitas melalui kredensial (`password`); *Authorization* menentukan hak akses atas resource setelah identitas terbukti.
2. **Fungsi Salt pada Password Hashing:** Mencegah dua pengguna dengan password identik memiliki nilai hash yang sama serta menggagalkan serangan tabel pelangi (*rainbow table*).
3. **Mengapa Password Tidak Disimpan Plaintext:** Apabila berkas SQLite (`dev.db`) bocor atau terbaca pihak tidak berwenang, seluruh kredensial pengguna langsung terekspos dan dapat disalahgunakan pada sistem lain.
4. **Perbedaan Session dan Token:** Session menyimpan state autentikasi di server (biasanya dirujuk lewat cookie `HttpOnly`), sedangkan token (seperti JWT) membawa klaim yang ditandatangani secara kriptografis oleh server dan umumnya dikirim melalui header `Authorization: Bearer <token>`.

---

## 6. Kesimpulan

Rancangan authentication untuk Sistem Informasi Absensi Organisasi/Mahasiswa memisahkan tanggung jawab antara `auth.routes.ts`, `auth.controller.ts`, dan `auth.service.ts`, menggunakan `scrypt` dengan salt acak 16 byte dan `timingSafeEqual`, menegakkan unique constraint database, serta menjamin response aman bebas kebocoran kredensial.

