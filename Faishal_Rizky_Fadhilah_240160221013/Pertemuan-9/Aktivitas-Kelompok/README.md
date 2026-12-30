# Aktivitas Kelompok — Pertemuan 9: Authentication (Register & Login)

Dokumentasi perancangan alur **register** dan **login** berdasarkan materi resmi Pertemuan 9 bagian 18 (`Aktivitas Kelompok`).

---

## 1. Identitas Kelompok

**Kelompok:** 3

### Anggota Kelompok

| No. | Nama |
|---:|---|
| 1 | Devaldy Zikri S |
| 2 | Eka Bareeq Ibrahim |
| 3 | Faishal Rizky Fadhilah |
| 4 | Fauzan Zainul Arifin |

---

## 2. Tujuan Aktivitas

Artefak terpisah pada folder ini:
- Diagram alur register & login: [`alur-register-login.mmd`](./alur-register-login.mmd)
- Lembar review antarkelompok (belum dilaksanakan): [`lembar-review-antarkelompok.md`](./lembar-review-antarkelompok.md)

Tujuan:

1. Merancang alur registrasi (*register*) dan masuk (*login*) pengguna untuk domain yang dipilih kelompok.
2. Menyusun tabel spesifikasi input, validasi, operasi database, response sukses, dan response gagal.
3. Meninjau risiko kebocoran password/hash, penanganan email duplikat, konsistensi pesan kegagalan login, serta pemisahan *authentication* dan *authorization*.
4. Mempersiapkan rancangan agar siap ditinjau silang (*peer review*) dengan kelompok lain.

---

## 3. Domain Sistem yang Digunakan

**Sistem Informasi Manajemen Data Mahasiswa** (melanjutkan arsitektur backend REST API Mahasiswa dari pertemuan sebelumnya). Pengguna mendaftarkan akun menggunakan nama, email, NIM, dan password, kemudian masuk (*login*) dengan email dan password untuk memverifikasi identitasnya.

> **Batas Materi Pertemuan 9:** Rancangan ini berfokus pada **authentication** (verifikasi identitas). Pembuatan token JWT, *refresh token*, *role*, dan *authorization middleware* berada pada cakupan Pertemuan 10.

---

## 4. Rancangan Alur Registrasi

1. Client mengirim permintaan `POST /auth/register` berisi JSON `{ nama, email, nim, password }`.
2. Controller memeriksa bentuk request body (wajib objek JSON) dan memvalidasi tipe serta format setiap field.
3. Jika validasi gagal, server mengembalikan `400 Bad Request` beserta daftar pesan validasi.
4. Service menormalisasi `nama`, `email` (huruf kecil + `trim`), dan `nim`.
5. Service membuat salt acak menggunakan `randomBytes(16)` dan menurunkan derived key dengan `scrypt` (64 byte).
6. Service menyimpan akun ke tabel `pengguna` dengan `passwordHash` berformat `scrypt$<salt-hex>$<derived-key-hex>`.
7. Jika `email` atau `nim` melanggar *unique constraint* (Prisma `P2002`), error handler mengembalikan `409 Conflict`.
8. Jika berhasil, server mengembalikan `201 Created` berisi profil publik (`id`, `nama`, `email`, `nim`, `createdAt`) tanpa `password` atau `passwordHash`.

---

## 5. Rancangan Alur Login

1. Client mengirim permintaan `POST /auth/login` berisi JSON `{ email, password }`.
2. Controller memeriksa bentuk request body serta validasi tipe/format `email` dan memastikan `password` berupa string non-kosong.
3. Jika validasi gagal, server mengembalikan `400 Bad Request`.
4. Service mencari akun di tabel `pengguna` berdasarkan `email` yang sudah dinormalisasi.
5. Jika akun tidak ditemukan, service mengembalikan `null`.
6. Jika akun ditemukan, service memisahkan algoritma, salt, dan derived key dari `passwordHash`, menghitung ulang `scrypt` dengan salt tersebut, lalu membandingkan hasilnya memakai `timingSafeEqual`.
7. Jika password tidak cocok atau format hash rusak, service mengembalikan `null`.
8. Saat service mengembalikan `null`, controller mengirim `401 Unauthorized` dengan pesan umum yang sama: `"Email atau password tidak sesuai"`.
9. Jika valid, server mengembalikan `200 OK` berisi profil publik pengguna tanpa `password`, `passwordHash`, maupun token.

---

## 6. Tabel Proses Registrasi (`POST /auth/register`)

| Komponen | Rincian |
| :--- | :--- |
| **Input** | `{ "nama": string, "email": string, "nim": string, "password": string }` |
| **Validasi** | - Body wajib objek JSON (bukan `null`/array).<br>- `nama` string non-kosong setelah `trim`.<br>- `email` string format email valid (satu `@`, titik setelah `@`, tanpa spasi).<br>- `nim` string tepat 12 digit angka (`/^\d{12}$/`).<br>- `password` string minimal 8 karakter. |
| **Operasi Database** | `prisma.pengguna.create({ data: { nama, email, nim, passwordHash }, select: { id, nama, email, nim, createdAt } })`. Menggunakan *unique constraint* pada `email` dan `nim`. |
| **Response Berhasil** | `201 Created` — `{ "success": true, "message": "Akun berhasil dibuat", "data": { id, nama, email, nim, createdAt } }` |
| **Response Gagal** | - `400 Bad Request` — validasi gagal atau JSON malformed.<br>- `409 Conflict` — email atau NIM sudah terdaftar (`P2002`).<br>- `500 Internal Server Error` — kesalahan server umum tanpa detail internal. |

---

## 7. Tabel Proses Login (`POST /auth/login`)

| Komponen | Rincian |
| :--- | :--- |
| **Input** | `{ "email": string, "password": string }` |
| **Validasi** | - Body wajib objek JSON (bukan `null`/array).<br>- `email` string format email valid.<br>- `password` string non-kosong (tidak menerapkan aturan minimal 8 karakter pada login). |
| **Operasi Database** | `prisma.pengguna.findUnique({ where: { email }, select: { id, nama, email, nim, passwordHash, createdAt } })`. Kolom `passwordHash` hanya dibaca di server untuk verifikasi `scrypt` + `timingSafeEqual`. |
| **Response Berhasil** | `200 OK` — `{ "success": true, "message": "Login berhasil", "data": { id, nama, email, nim, createdAt } }` |
| **Response Gagal** | - `400 Bad Request` — validasi gagal atau JSON malformed.<br>- `401 Unauthorized` — `{ "success": false, "message": "Email atau password tidak sesuai" }` (identik untuk email tidak ditemukan maupun password salah).<br>- `500 Internal Server Error` — kesalahan server umum tanpa detail internal. |

---

## 8. Analisis Potensi Kebocoran Password dan Password Hash

1. **Penyimpanan Database:** Password asli (*plaintext*) tidak pernah disimpan. Database hanya menyimpan `passwordHash` hasil `scrypt` dengan salt acak 16 byte per akun.
2. **Response API:** Query `create` memakai `select` eksplisit, dan `autentikasi` hanya mengembalikan objek profil publik (`id`, `nama`, `email`, `nim`, `createdAt`). Field `password` dan `passwordHash` tidak pernah dikirim ke client.
3. **Logging Server:** Controller dan service tidak pernah mencetak `req.body`, `password`, `salt`, maupun `passwordHash` ke console atau log.
4. **Penanganan Error:** Pesan error validasi, `409 Conflict`, dan `500 Internal Server Error` tidak mengekspos query SQL, nilai kredensial, maupun *stack trace*.

---

## 9. Penanganan Email (dan NIM) Duplikat

- Kolom `email` dan `nim` dilindungi oleh *unique index* langsung di level database SQLite (`pengguna_email_key` dan `pengguna_nim_key`), sehingga tetap aman terhadap *race condition*.
- Pelanggaran *unique constraint* Prisma (`P2002`) ditangkap pada service dan dilempar sebagai `ConflictError` (`409 Conflict`) dengan pesan netral `"Email atau NIM sudah terdaftar"`.

---

## 10. Penanganan Kegagalan Login Tanpa Membocorkan Keberadaan Akun

- Jika email tidak terdaftar atau password salah, `autentikasi()` sama-sama mengembalikan `null`.
- Controller mengembalikan status `401 Unauthorized` dan pesan yang **identik** untuk kedua kasus: `"Email atau password tidak sesuai"`.
- Tujuannya mencegah *user enumeration* (pihak luar tidak dapat menebak email mana saja yang sudah terdaftar).

---

## 11. Perbedaan Authentication dan Authorization

| Aspek | Authentication (Pertemuan 9) | Authorization (Pertemuan 10) |
| :--- | :--- | :--- |
| **Pertanyaan Utama** | *"Siapa Anda?"* | *"Apa yang boleh Anda lakukan?"* |
| **Tujuan** | Memverifikasi identitas pengguna menggunakan kredensial (email & password). | Memeriksa hak akses pengguna yang sudah terautentikasi terhadap suatu resource/aksi. |
| **Mekanisme di Proyek** | `POST /auth/register`, `POST /auth/login`, hashing `scrypt` + `timingSafeEqual`. | Token JWT, middleware autentikasi, dan pemeriksaan *role* (dikerjakan pada P10). |
| **Status Error Utama** | `401 Unauthorized` | `403 Forbidden` |

---

## 12. Review Antarkelompok

> **Status: Belum Tersedia / Belum Dilaksanakan.**  
> Berdasarkan pemeriksaan repository, belum ditemukan bukti pertukaran rancangan maupun catatan review dari kelompok lain. Bagian ini sengaja dibiarkan kosong agar dapat diisi setelah review antarkelompok benar-benar dilaksanakan.

| Item | Isi (diisi setelah review nyata) |
| :--- | :--- |
| **Kelompok Reviewer** | *(belum diisi)* |
| **Tanggal Review** | *(belum diisi)* |
| **Masukan Kebocoran Password/Hash** | *(belum diisi)* |
| **Masukan Email/NIM Duplikat** | *(belum diisi)* |
| **Masukan Pesan Kegagalan Login** | *(belum diisi)* |
| **Masukan Pemisahan Auth vs Authorization** | *(belum diisi)* |
| **Tindak Lanjut Kelompok 3** | *(belum diisi)* |

---

## 13. Kesimpulan

Rancangan alur register dan login Kelompok 3 telah mencakup spesifikasi input, validasi ketat, operasi database dengan *unique constraint*, hashing password menggunakan `scrypt` dan salt acak, serta pencegahan kebocoran data sensitif dan *user enumeration*. Seluruh rancangan juga memisahkan *authentication* (P9) dari *authorization* (P10). Bagian review antarkelompok menunggu pelaksanaan dan pencatatan bukti nyata.
