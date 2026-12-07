# Latihan Individu Pertemuan 11 — Keamanan Endpoint Sensitif, Validasi Panjang Input, dan Evaluasi Risiko

**Nama:** Nabilla Natasya Putri  
**NIM:** 240160221029  
**Mata Kuliah:** Pemrograman Berbasis Web Back End  
**Proyek Acuan:** [`../tugas-keamanan/`](../tugas-keamanan/) (Sistem Informasi Absensi Organisasi/Mahasiswa)  

---

## 1. Tujuan Latihan

1. Menambahkan batas laju (*rate limiting*) yang lebih ketat khusus pada endpoint sensitif (`/auth/login`, `/auth/register`) dan membuktikan penolakan `429`.
2. Menambahkan validasi panjang minimal & maksimal input dan menguji penolakan input terlalu pendek (`400`).
3. Menguji `Origin` yang terdaftar vs tidak terdaftar pada CORS dan mencatat perilaku header `Access-Control-Allow-Origin`.
4. Menjelaskan mengapa `helmet` tidak dapat mencegah serangan SQL injection.
5. Menguraikan satu skenario serangan yang tidak dapat diselesaikan hanya dengan filter input beserta mitigasi tepatnya.

---

## 2. Pembahasan Materi Latihan

### A. Rate Limiting Lebih Ketat pada Endpoint Sensitif
Pada [`src/middleware/security.middleware.ts`](../tugas-keamanan/src/middleware/security.middleware.ts), dibuat dua rate limiter terpisah:
- `pembatasiRequest` (global): default `RATE_LIMIT_MAX=20` per `RATE_LIMIT_WINDOW_MS=15000`.
- `pembatasiAuth` (khusus `/auth`): default `AUTH_RATE_LIMIT_MAX=10` per `AUTH_RATE_LIMIT_WINDOW_MS=60000` (diuji dengan batas `3` pada skrip latihan sehingga request ke-4 langsung menerima **`429 Too Many Requests`**).

### B. Validasi Panjang Minimal dan Maksimal Input
Pada [`src/controller/auth.controller.ts`](../tugas-keamanan/src/controller/auth.controller.ts) dan [`src/controller/absensi.controller.ts`](../tugas-keamanan/src/controller/absensi.controller.ts):
- `nama`: `2–100` karakter, tanpa karakter kontrol.
- `nim`: tepat `8–15` digit angka (`/^\d{8,15}$/`).
- `email`: `5–120` karakter, format valid tanpa spasi/karakter kontrol.
- `password`: `8–128` karakter.
- `keterangan`: maksimal `255` karakter.

### C. Mengapa `helmet` Tidak Dapat Mencegah SQL Injection
`helmet` hanya menambahkan *HTTP response security headers* (seperti `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`) untuk menginstruksikan **browser** bagaimana memperlakukan konten respons. `helmet` sama sekali tidak memeriksa isi query string, body JSON, maupun cara server menyusun perintah SQL ke SQLite. Pencegahan SQL injection hanya dapat dilakukan melalui **query terparameterisasi** (Prisma ORM API) serta validasi tipe dan rentang nilai input sebelum query dieksekusi.

### D. Skenario yang Tidak Dapat Diselesaikan Hanya dengan Filter Input
**Contoh Skenario:** *Brute-Force / Credential Stuffing pada Endpoint Login* maupun *Broken Object Level Authorization (BOLA)*.  
Saat penyerang mengirim ribuan kombinasi email dan password valid secara sintaks (`POST /auth/login`), atau user terautentikasi yang sah mengirim ID integer valid milik orang lain untuk mengubah/menghapus data (`DELETE /absensi/2`), seluruh input tersebut **lolos** dari validasi tipe, format, dan panjang.
**Mitigasi Tepat:**
1. Untuk *brute-force*: pasang **rate limiting ketat** pada `/auth` (status `429`), gunakan *password hashing* lambat ber-salt (`scrypt`), dan dukung pemblokiran/throttling di reverse proxy.
2. Untuk *unauthorized access / BOLA*: terapkan **authentication middleware (`401`)** dan **authorization/role/ownership check (`403`)** pada lapisan middleware dan service.

---

## 3. Hasil Pengujian Otomatis (`test-latihan-11.ts`)

Skrip uji [`test-latihan-11.ts`](./test-latihan-11.ts) dijalankan dengan:
```powershell
node --experimental-strip-types test-latihan-11.ts
```

Hasil eksekusi aktual (**4/4 PASS**):

| No | Skenario Pengujian | Ekspektasi | Aktual | Status |
|:-:|---|---:|---:|:---:|
| 1 | Register dengan `nama` terlalu pendek (1 karakter) ditolak `400` | `400` | `400` | PASS |
| 2 | `Origin: https://evil.test` tidak menerima header `Access-Control-Allow-Origin` | `undefined` | `undefined` | PASS |
| 3 | `Origin: http://localhost:3000` menerima header `Access-Control-Allow-Origin` | `http://localhost:3000` | `http://localhost:3000` | PASS |
| 4 | Rate limit ketat `/auth/login` menolak request ke-4 dengan `429` | `429` | `429` | PASS |

---

## 4. Jawaban Kuis Formatif Pertemuan 11

1. **Mengapa query terparameterisasi lebih aman dibanding penggabungan teks SQL:** Nilai input dikirim terpisah sebagai parameter terikat (*bound parameter*) oleh driver/ORM sehingga tidak pernah ditafsirkan sebagai sintaks SQL.
2. **Tugas utama security header terhadap browser:** Mengurangi risiko serangan sisi browser seperti clickjacking, MIME-type sniffing, dan kebocoran *Referer*.
3. **Mengapa CORS bukan mekanisme keamanan:** Aturan CORS hanya ditegakkan oleh browser saat membaca respons lintas origin; tool CLI seperti `curl` atau script server-to-server tetap dapat memanggil API tanpa hambatan browser.
4. **Tujuan rate limiting pada endpoint login:** Membatasi laju percobaan tebak password otomatis (*brute-force*) dan mencegah konsumsi CPU berlebihan akibat operasi `scrypt`.
5. **Mengapa error handler tidak boleh mengirim pesan error database ke client:** Pesan internal dapat membocorkan nama tabel, kolom, path berkas SQLite, atau detail konfigurasi kepada penyerang.
6. **Mengapa secret harus dibaca dari environment:** Agar `JWT_SECRET` dan konfigurasi sensitif tidak ikut tersimpan di source code maupun history GitHub.

---

## 5. Catatan Pemanfaatan AI

AI Assistant membantu meninjau urutan rantai middleware keamanan pada `app.ts`, menyusun validasi rentang integer 32-bit serta batas karakter input, dan menulis skrip verifikasi `test-latihan-11.ts`. Seluruh klaim keamanan telah diuji langsung terhadap server Express lokal.

