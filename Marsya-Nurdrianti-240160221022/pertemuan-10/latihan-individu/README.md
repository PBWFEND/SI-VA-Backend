# Laporan Latihan Individu — Pertemuan 10
## JWT dan Authorization: Access Token, Middleware, dan Role Ketiga (`staf`)

- **Nama Mahasiswa:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Mata Kuliah:** Praktikum Backend Web Framework
- **Pertemuan:** 10 — JWT dan Authorization
- **Studi Kasus:** Sistem Informasi Absensi Mahasiswa

---

## 1. Struktur Folder

```text
pertemuan-10/latihan-individu/
├── .env.example          # Contoh variabel environment (PORT, JWT_SECRET, JWT_EXPIRES_IN)
├── auth.middleware.ts    # Middleware autentikasiWajib (401) dan periksaRole (403)
├── latihan-10.ts         # Aplikasi Express, hashing scrypt, login, dan route terlindungi
├── package.json          # Konfigurasi ESM, scripts, dan dependency (express, jsonwebtoken)
├── package-lock.json     # Penguncian versi dependency
├── README.md             # Dokumentasi dan jawaban soal latihan individu Pertemuan 10
├── server.ts             # Entry point startup server (validasi JWT_SECRET >= 32 byte)
├── test-latihan-10.ts    # Skrip pengujian otomatis 17 skenario HTTP
├── token.service.ts      # Pembacaan secret dari env, signAccessToken, dan verifyAccessToken
└── tsconfig.json         # Konfigurasi TypeScript
```

---

## 2. Penambahan Role Ketiga `staf` dan Endpoint Khusus

Pada latihan ini, sistem memiliki tiga role pada tipe `UserRole` (`"mahasiswa" | "dosen" | "staf"`):

| Role | Hak Akses Endpoint | Keterangan |
|:-----|:-------------------|:-----------|
| `mahasiswa` | `GET /protected/me` | Melihat profil publik sendiri |
| `dosen` | `GET /protected/me`, `GET /protected/pengguna` | Mengakses daftar pengguna khusus dosen |
| `staf` *(role ketiga)* | `GET /protected/me`, `GET /protected/staf/rekap-absensi` | Mengakses rekap administrasi absensi khusus staf |

### Endpoint yang Diimplementasikan

1. **`POST /auth/login`**
   - Memvalidasi tipe input `email` dan `password` (`typeof === "string"`, tidak kosong → `400`).
   - Memverifikasi password dengan `scrypt` + `timingSafeEqual` (`node:crypto`). Jika gagal, mengembalikan `401` dengan pesan umum `"Email atau password salah"`.
   - Menerbitkan JWT access token (`HS256`, masa berlaku default `15m`) dengan klaim minimal `{ sub, role }` tanpa menyertakan password atau `passwordHash`.
2. **`GET /protected/me`**
   - Dilindungi oleh `autentikasiWajib`. Dapat diakses oleh seluruh role yang sudah login (`mahasiswa`, `dosen`, `staf`).
3. **`GET /protected/pengguna`**
   - Dilindungi oleh `autentikasiWajib` dan `periksaRole("dosen")`. Role `mahasiswa` dan `staf` ditolak dengan `403 Forbidden`.
4. **`GET /protected/staf/rekap-absensi`** *(khusus role `staf`)*
   - Dilindungi oleh `autentikasiWajib` dan `periksaRole("staf")`.
   - Hanya dapat diakses oleh pengguna dengan role `staf` (`200 OK`). Role `mahasiswa` dan `dosen` ditolak dengan `403 Forbidden`. Request tanpa token, skema bukan `Bearer`, token rusak, signature salah, atau token kedaluwarsa ditolak dengan `401 Unauthorized`.

---

## 3. Cara Instalasi & Menjalankan Pengujian

1. Masuk ke folder `pertemuan-10/latihan-individu/` dan pasang dependency:

   ```bash
   npm install
   ```

2. Jalankan pemeriksaan tipe TypeScript:

   ```bash
   npm run typecheck
   ```

3. Jalankan skrip pengujian otomatis:

   ```bash
   npm test
   ```

4. *(Opsional)* Jika ingin menjalankan server secara langsung:

   Buat secret acak minimal 32 byte dan jalankan server:

   ```bash
   node --input-type=module -e 'import { randomBytes } from "node:crypto"; console.log(randomBytes(32).toString("hex"));'
   ```

   Salin hasilnya ke variabel environment `JWT_SECRET` (atau buat `.env` berdasarkan `.env.example` dan muat ke environment), lalu jalankan `npm start`. Server akan menolak startup apabila `JWT_SECRET` kosong atau kurang dari 32 byte.

---

## 4. Hasil Pengujian Aktual (`npm test`)

Pengujian dijalankan pada **Node.js v24.15.0** terhadap **17 skenario** menggunakan native `fetch`:

| No | Skenario Pengujian | Target | Hasil Aktual | Status |
|:--:|:-------------------|:------:|:------------:|:------:|
| 1 | Login akun role `staf` berhasil dan menerbitkan JWT | `200` + JWT 3 bagian | `HTTP 200 (bagian token: 3)` | PASS |
| 2 | Payload JWT hanya memuat klaim minimal (`sub`, `role`, `iat`, `exp`) | Bebas password/hash | `keys: sub, role, iat, exp` | PASS |
| 3 | Login akun role `dosen` berhasil | `200` + token | `HTTP 200` | PASS |
| 4 | Login akun role `mahasiswa` berhasil | `200` + token | `HTTP 200` | PASS |
| 5 | Login dengan password salah ditolak | `401` | `HTTP 401` | PASS |
| 6 | Login dengan tipe input keliru ditolak | `400` | `HTTP 400` | PASS |
| 7 | Akses `/protected/me` dengan token `staf` valid | `200` | `HTTP 200 (role: staf)` | PASS |
| 8 | Akses `/protected/staf/rekap-absensi` tanpa token | `401` | `HTTP 401` | PASS |
| 9 | Akses `/protected/staf/rekap-absensi` dengan skema `Basic` | `401` | `HTTP 401` | PASS |
| 10 | Akses `/protected/staf/rekap-absensi` dengan token rusak | `401` | `HTTP 401` | PASS |
| 11 | Akses dengan token ber-signature secret lain | `401` | `HTTP 401` | PASS |
| 12 | Akses dengan token kedaluwarsa (`exp` lewat) | `401` | `HTTP 401` | PASS |
| 13 | Akses `/protected/staf/rekap-absensi` dengan role `mahasiswa` | `403` | `HTTP 403` | PASS |
| 14 | Akses `/protected/staf/rekap-absensi` dengan role `dosen` | `403` | `HTTP 403` | PASS |
| 15 | Akses `/protected/staf/rekap-absensi` dengan role `staf` | `200` | `HTTP 200 (jumlah data: 1)` | PASS |
| 16 | Akses `/protected/pengguna` dengan role `staf` | `403` | `HTTP 403` | PASS |
| 17 | Akses `/protected/pengguna` dengan role `dosen` | `200` | `HTTP 200` | PASS |

- **Total pengujian:** `17`
- **Lulus (PASS):** `17` (`100.00%`)
- **Gagal (FAIL):** `0`
- **Pemeriksaan TypeScript (`npm run typecheck`):** Exit code `0` (`0` error)

---

## 5. Jawaban Pertanyaan Analisis (Latihan Individu No. 3 & 4)

### A. Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request?

Klaim `exp` (*expiration time*) menentukan batas waktu berlakunya sebuah JWT. Klaim tersebut wajib diverifikasi pada setiap request oleh middleware authentication karena:

1. **Mencegah akses tanpa batas waktu (*indefinite access*):** Tanpa pemeriksaan `exp`, setiap token yang pernah ditandatangani dengan `JWT_SECRET` yang valid akan terus diterima selamanya meskipun sesi login pengguna seharusnya sudah berakhir.
2. **Membatasi dampak kebocoran token pada sistem *stateless*:** Karena JWT diverifikasi secara *stateless* tanpa memeriksa daftar sesi aktif di server (pada desain tanpa *blacklist*), `exp` menjadi mekanisme utama agar token yang sempat bocor atau dicuri otomatis berhenti berlaku setelah masa pakainya habis.
3. **Menjaga kesesuaian status akun dan hak akses:** Apabila akun dinonaktifkan atau role pengguna diubah di database, pengecekan `exp` memastikan token lama tidak terus berlaku selamanya dan memaksa pengguna memperoleh token baru sesuai hak akses terkini.
4. **Menjamin integritas klaim waktu bersama signature:** Verifikasi signature memastikan nilai `exp` di dalam payload tidak dimodifikasi oleh client, dan pengecekan `exp` memastikan waktu saat ini belum melewati batas tersebut.

### B. Perbandingan Dampak Access Token Berumur 15 Menit vs 24 Jam Ketika Token Bocor

| Aspek Perbandingan | Access Token Berumur 15 Menit | Access Token Berumur 24 Jam |
|:-------------------|:------------------------------|:----------------------------|
| **Jendela penyalahgunaan (*window of exposure*)** | Penyerang hanya dapat memakai token curian maksimal **15 menit** sejak token diterbitkan (atau sisa waktunya) sebelum ditolak dengan `401`. | Penyerang memiliki waktu hingga **24 jam penuh** untuk mengakses dan menyalahgunakan endpoint terlindungi menggunakan token tersebut. |
| **Risiko pada JWT *stateless* tanpa *blacklist*** | Karena tidak ada pencabutan instan di server, token yang bocor tetap berakhir dengan cepat secara alami. | Token tetap aktif sepanjang hari meskipun pengguna sudah melakukan logout atau menyadari perangkatnya terkompromi. |
| **Kesesuaian perubahan role (*stale claims*)** | Jika role `staf` dicabut, klaim lama di dalam token maksimal hanya bertahan 15 menit. | Pengguna yang hak aksesnya sudah dicabut masih bisa mengakses endpoint `staf` hingga maksimal 24 jam. |
| **Kenyamanan pengguna (*UX*)** | Pengguna lebih sering diminta login ulang atau memperbarui token (biasanya diimbangi dengan mekanisme *refresh token*). | Pengguna tidak perlu sering login ulang, tetapi mengorbankan keamanan secara signifikan bila token bocor (misalnya lewat XSS, log, atau perangkat bersama). |

**Kesimpulan:** Untuk *access token* yang dikirim pada setiap request melalui header `Authorization: Bearer ...`, umur pendek seperti **15 menit** jauh lebih aman karena memperkecil dampak kebocoran token, sedangkan umur **24 jam** terlalu lama untuk access token tanpa mekanisme pencabutan aktif.
