# Pertemuan 9 — Tugas Authentication & Pemulihan CRUD
## REST API Sistem Informasi Absensi Organisasi

**Nama Mahasiswa:** Nadya Zahra Aulia  
**NIM:** 240160221030  
**Kelas:** SI-VA  

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

---

## 1. Deskripsi Studi Kasus

Aplikasi ini melanjutkan mini project UTS Pertemuan 8 (**Sistem Informasi Absensi Organisasi**) ke tahap **Pertemuan 9 (Authentication)**. Layanan backend mengelola:

- **Pengguna (`pengguna`)**: registrasi dan verifikasi kredensial login dengan password hashing satu arah (`scrypt`).
- **Anggota (`anggota`)**: pengelolaan master data anggota organisasi (`GET`, `POST`, `PATCH`, `DELETE`).
- **Absensi (`absensi`)**: pencatatan dan pengelolaan kehadiran kegiatan anggota yang terelasi dengan tabel `anggota` (`GET`, `POST`, `PATCH`, `DELETE`).

Arsitektur backend mempertahankan pola berlapis **Routes → Controller → Service → Database (Prisma ORM + SQLite)**.

---

## 2. Teknologi yang Digunakan

| Komponen | Teknologi / Versi |
|:--|:--|
| Runtime | Node.js `>=22.12.0` (`--experimental-strip-types`, ESM) |
| Bahasa | TypeScript `^5.8.3` |
| Web Framework | Express.js `^5.3.0` |
| ORM | Prisma ORM `^7.10.1` + `@prisma/adapter-better-sqlite3` `^7.10.1` |
| Database | SQLite (`better-sqlite3` `^13.0.3`) |
| Password Hashing | Modul bawaan `node:crypto` (`scrypt`, `randomBytes`, `timingSafeEqual`) |
| Test Runner | Node.js Built-in Test Runner (`node:test` + `node:assert/strict`) |

---

## 3. Persyaratan Instalasi & Konfigurasi Environment

### Persyaratan

- Node.js versi **22.12.0** atau lebih baru (wajib untuk mendukung `--experimental-strip-types` dan SQLite/ESM Prisma 7).
- npm (bawaan Node.js).

### Cara Instalasi Dependency

```powershell
cd D:\Nadya\SI-VA-Backend\Nadya-Zahra-240160221030\Pertemuan-9\Tugas-Authentication
npm install
```

### Konfigurasi Environment

Salin berkas `.env.example` menjadi `.env`:

```powershell
Copy-Item .env.example .env
```

Isi variabel pada `.env.example`:

| Variabel | Contoh Nilai | Keterangan |
|:--|:--|:--|
| `DATABASE_URL` | `"file:./prisma/dev.db"` | Lokasi berkas database SQLite lokal untuk Prisma |
| `PORT` | `3009` | Port HTTP server |
| `HOST` | `127.0.0.1` | Host bind server |

---

## 4. Cara Menjalankan Aplikasi & Pengujian

### Persiapan Database & Menjalankan Server

```powershell
npx prisma generate
npx prisma migrate deploy
npm start
```

Untuk mode pengembangan dengan auto-reload:

```powershell
npm run dev
```

### Menjalankan Typecheck & Pengujian Otomatis

```powershell
npm run typecheck
npm test
```

*(Catatan: `npm test` menggunakan database SQLite terisolasi di direktori sementara sistem `os.tmpdir()` dan membersihkannya kembali pada hook `after`, sehingga tidak menyentuh atau mengotori database pengembangan.)*

---

## 5. Penjelasan Authentication (Cakupan Pertemuan 9)

Sesuai instruksi resmi **Pertemuan 9**:

1. **Password Hashing dengan `scrypt` & Salt Unik (`src/service/auth.service.ts`):**
   - Setiap password baru diberi salt acak 16 byte menggunakan `crypto.randomBytes(16)`.
   - Password di-hash menggunakan `crypto.scrypt(password, salt, 64)` dan disimpan ke kolom `passwordHash` dalam format `scrypt$<salt-hex>$<derived-key-hex>`.
   - Password asli (**plaintext**) tidak pernah disimpan di database dan tidak pernah dicatat ke log.
2. **Verifikasi Kredensial Aman:**
   - Saat login, server mengekstrak `salt` dan `derivedKey` tersimpan, menghitung ulang hash dari input password, memeriksa kesamaan panjang buffer, lalu membandingkan menggunakan `crypto.timingSafeEqual` untuk mencegah *timing attack*.
3. **Unique Constraint & Validasi Input:**
   - Kolom `email` dan `nim` pada tabel `pengguna` memiliki constraint `UNIQUE`. Duplikasi ditangani (`PrismaClientKnownRequestError` `P2002`) dan mengembalikan HTTP `409 Conflict`.
   - `POST /auth/register` menormalisasi `email` menjadi huruf kecil, memvalidasi `nama` (2–100 karakter), format `email`, `password` (8–128 karakter), `nim` opsional (8–20 digit angka), dan **menolak field tambahan** seperti `role` dengan `400 Bad Request` agar akun publik selalu mendapat `role` bawaan `"anggota"`.
4. **Sanitasi Response & Pencegahan User Enumeration:**
   - `PUBLIC_SELECT` pada Prisma hanya mengembalikan `id`, `nama`, `email`, `nim`, `role`, dan `createdAt`. Field `passwordHash` tidak pernah dikirim dalam response API.
   - Error login gagal mengembalikan pesan umum yang identik (`"Email atau password salah"` dengan HTTP `401`) baik saat email tidak ditemukan maupun saat password salah.
5. **Batasan Cakupan Materi:**
   - Pembuatan JWT, verifikasi bearer token, middleware autentikasi route privat, dan middleware otorisasi berbasis role belum diterapkan pada Pertemuan 9 dan menjadi cakupan resmi **Pertemuan 10**.

---

## 6. Daftar Endpoint API

### A. System & Health

| Method | Endpoint | Deskripsi |
|:--|:--|:--|
| `GET` | `/` | Informasi identitas API & modul aktif |
| `GET` | `/api/health` | Pemeriksaan konektivitas API dan database (`SELECT 1`) |

### B. Authentication

| Method | Endpoint | Deskripsi | Status Code |
|:--|:--|:--|:--|
| `POST` | `/auth/register` | Registrasi pengguna baru + hash `scrypt` | `201`, `400`, `409`, `500` |
| `POST` | `/auth/login` | Verifikasi `email` dan `password` | `200`, `400`, `401`, `500` |

### C. Master Anggota (Pemulihan CRUD Pertemuan 8)

| Method | Endpoint | Deskripsi | Status Code |
|:--|:--|:--|:--|
| `GET` | `/anggota` | Mengambil seluruh data anggota beserta relasi `absensi` | `200`, `500` |
| `GET` | `/anggota/:id` | Mengambil detail satu anggota berdasarkan `id_anggota` | `200`, `404`, `500` |
| `POST` | `/anggota` | Menambahkan anggota baru (`id_anggota`, `nama`, `nim`, `jabatan`) | `201`, `400`, `409`, `500` |
| `PATCH` | `/anggota/:id` | Memperbarui `nama`, `nim`, dan/atau `jabatan` anggota | `200`, `400`, `404`, `409`, `500` |
| `DELETE` | `/anggota/:id` | Menghapus anggota (`409` jika masih direferensikan `absensi`) | `204`, `404`, `409`, `500` |

### D. Transaksi Absensi (Pemulihan CRUD Pertemuan 8)

| Method | Endpoint | Deskripsi | Status Code |
|:--|:--|:--|:--|
| `GET` | `/absensi` | Mengambil daftar absensi (mendukung `?status=Hadir\|Izin\|Sakit` dan `?kegiatan=`) | `200`, `400`, `500` |
| `GET` | `/absensi/:id` | Mengambil detail absensi beserta relasi `anggota` | `200`, `404`, `500` |
| `POST` | `/absensi` | Mencatat absensi baru (`tanggal` format `YYYY-MM-DD`, `status`: `Hadir`/`Izin`/`Sakit`) | `201`, `400`, `404`, `409`, `500` |
| `PATCH` | `/absensi/:id` | Memperbarui `id_anggota`, `kegiatan`, `tanggal`, atau `status` (`id_absensi` dilarang diubah) | `200`, `400`, `404`, `500` |
| `DELETE` | `/absensi/:id` | Menghapus data absensi | `204`, `404`, `500` |

---

## 7. Contoh Request dan Response

### 1) `POST /auth/register` — Sukses (`201 Created`)

**Request:**
```json
{
  "nama": "Nadya Zahra Aulia",
  "email": "Nadya.P9@Organisasi.id",
  "nim": "240160221030",
  "password": "PasswordAman99"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "id": 1,
    "nama": "Nadya Zahra Aulia",
    "email": "nadya.p9@organisasi.id",
    "nim": "240160221030",
    "role": "anggota",
    "createdAt": "2026-11-09T10:00:00.000Z"
  }
}
```

### 2) `POST /auth/register` — Email / NIM Duplikat (`409 Conflict`)

**Response (`409 Conflict`):**
```json
{
  "success": false,
  "message": "Email atau NIM sudah terdaftar"
}
```

### 3) `POST /auth/login` — Sukses (`200 OK`) & Gagal (`401 Unauthorized`)

**Request:**
```json
{
  "email": "nadya.p9@organisasi.id",
  "password": "PasswordAman99"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Nadya Zahra Aulia",
    "email": "nadya.p9@organisasi.id",
    "nim": "240160221030",
    "role": "anggota",
    "createdAt": "2026-11-09T10:00:00.000Z"
  }
}
```

**Response (`401 Unauthorized` — Password salah maupun email tidak ditemukan):**
```json
{
  "success": false,
  "message": "Email atau password salah"
}
```

### 4) `POST /anggota` — Tambah Anggota (`201 Created`)

**Request:**
```json
{
  "id_anggota": "AGT01",
  "nama": "Della Kartika",
  "nim": "240160221001",
  "jabatan": "Ketua"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Anggota berhasil ditambahkan",
  "data": {
    "id_anggota": "AGT01",
    "nama": "Della Kartika",
    "nim": "240160221001",
    "jabatan": "Ketua"
  }
}
```

### 5) `POST /absensi` — Catat Absensi (`201 Created`)

**Request:**
```json
{
  "id_absensi": "ABS01",
  "id_anggota": "AGT01",
  "kegiatan": "Rapat Pleno",
  "tanggal": "2026-11-09",
  "status": "Hadir"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Data absensi berhasil ditambahkan",
  "data": {
    "id_absensi": "ABS01",
    "id_anggota": "AGT01",
    "kegiatan": "Rapat Pleno",
    "tanggal": "2026-11-09",
    "status": "Hadir",
    "anggota": {
      "id_anggota": "AGT01",
      "nama": "Della Kartika",
      "nim": "240160221001",
      "jabatan": "Ketua"
    }
  }
}
```

---

## 8. Hasil Pengujian Aktual

### Output Terminal (`npm run typecheck` dan `npm test`)

```text
> pertemuan-9-authentication-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-9-authentication-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 9 - Password Hashing (scrypt + salt)
  ✔ menghasilkan salt acak unik untuk password yang sama dan memverifikasi dengan timingSafeEqual (617.3868ms)
✔ Pertemuan 9 - Password Hashing (scrypt + salt) (633.0073ms)
▶ Pertemuan 9 - System & Health Endpoints
  ✔ GET / dan GET /api/health merespons 200 serta route tak dikenal merespons 404 (133.8706ms)
✔ Pertemuan 9 - System & Health Endpoints (136.6639ms)
▶ Pertemuan 9 - Authentication (/auth/register & /auth/login)
  ✔ POST /auth/register berhasil menyimpan hash scrypt dan mengembalikan profil publik tanpa passwordHash (224.9441ms)
  ✔ POST /auth/register mendukung nim opsional dan menolak email atau NIM duplikat (409) (419.2687ms)
  ✔ POST /auth/register menolak input tidak valid dan field terlarang seperti role (400) (82.8065ms)
  ✔ POST /auth/login mengembalikan 200 tanpa hash dan pesan 401 identik untuk password salah atau akun tak ada (306.6775ms)
✔ Pertemuan 9 - Authentication (/auth/register & /auth/login) (1034.7706ms)
▶ Pertemuan 9 - CRUD Anggota (Pemulihan dari Pertemuan 8)
  ✔ mendukung GET list, GET by ID, POST, PATCH, dan DELETE beserta kasus error 400/404/409 (197.8742ms)
  ✔ DELETE /anggota/:id mengembalikan 409 jika anggota masih direferensikan data absensi (61.2333ms)
✔ Pertemuan 9 - CRUD Anggota (Pemulihan dari Pertemuan 8) (259.743ms)
▶ Pertemuan 9 - CRUD Absensi (Pemulihan dari Pertemuan 8)
  ✔ mendukung POST, GET dengan filter, GET by ID, PATCH, dan DELETE beserta kasus error 400/404/409 (136.7306ms)
✔ Pertemuan 9 - CRUD Absensi (Pemulihan dari Pertemuan 8) (137.0834ms)
ℹ tests 9
ℹ suites 5
ℹ pass 9
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3556.455
```

### Matriks Cakupan Pengujian

| Kategori | Skenario | Status |
|:--|:--|:-:|
| Hashing `scrypt` | Salt acak unik + `timingSafeEqual` + penolakan format salah | **PASS** |
| Authentication P9 | Register sukses (`201`), NIM opsional, email/NIM duplikat (`409`), input invalid & inject `role` (`400`), login (`200`), pesan `401` identik, tanpa kebocoran `passwordHash` | **PASS** |
| CRUD Anggota | `GET /anggota`, `GET /anggota/:id`, `POST /anggota`, `PATCH /anggota/:id`, `DELETE /anggota/:id`, `400`/`404`/`409` | **PASS** |
| CRUD Absensi | `GET /absensi` + filter `status`/`kegiatan`, `GET /absensi/:id`, `POST /absensi`, `PATCH /absensi/:id`, `DELETE /absensi/:id`, validasi tanggal kalender, `400`/`404`/`409` | **PASS** |
| Prisma Migration | `npx prisma migrate deploy` pada database SQLite uji (`20261109000000_add_pengguna_auth`) | **PASS** |
| Token JWT & Middleware Auth/RBAC | Penerbitan JWT, token invalid/expired, pembatasan role route | **NOT APPLICABLE (cakupan resmi Pertemuan 10)** |
