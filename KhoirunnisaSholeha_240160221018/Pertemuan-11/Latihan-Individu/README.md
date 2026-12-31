# Latihan Individu — Pertemuan 11
## Keamanan Backend dan API

**Nama Mahasiswa:** Khoirunnisa Sholeha  
**NIM:** 240160221018  
**Kelas:** SI-VA  
**Studi Kasus:** Sistem Informasi Absensi Organisasi

---

## 1. Tujuan Latihan

Memperketat rate limiting pada endpoint tulis resource bisnis, membuktikan validasi panjang minimal input, menguji dan mencatat header respons CORS untuk origin yang tidak terdaftar, serta menjelaskan batas kemampuan `helmet` dan filter input terhadap serangan lain.

---

## 2. Ringkasan Instruksi Asli Dosen (`11-Pertemuan-11.md` Bagian 19)

1. Tambahkan batas laju yang lebih ketat pada endpoint `POST` resource utama *(diadaptasi ke `POST /absensi` pada Sistem Informasi Absensi Organisasi)* dan buktikan hasilnya (`429`).
2. Tambahkan validasi panjang minimal (termasuk `kegiatan` min 3 karakter) dan uji kasus terlalu pendek (`400`).
3. Uji `Origin` yang tidak terdaftar dan catat header yang tidak dikirim server (`Access-Control-Allow-Origin`).
4. Jelaskan mengapa `helmet` tidak dapat mencegah SQL injection.
5. Tuliskan satu skenario yang tidak dapat diselesaikan oleh filter input dan jelaskan mitigasi yang tepat.
6. *(Pendukung)* Jawab Kuis Formatif Bagian 21.

---

## 3. Implementasi yang Dilakukan

- **Rate Limiting Berlapis Tanpa Saling Mengganggu:**
  - Global limiter (`RATE_LIMIT_MAX=100` per menit) terpasang di `app.ts`.
  - Auth limiter (`AUTH_RATE_LIMIT_MAX=10` per menit) terpasang di `auth.routes.ts`.
  - **Business Write Limiter (`buatPembatasiWriteBisnis()`, `WRITE_RATE_LIMIT_MAX=15` per menit):** ditambahkan di `security.middleware.ts` & `src/config/env.ts`, lalu dipasang khusus pada `POST /absensi` di `absensi.routes.ts`. Terbukti mengembalikan `429` saat melampaui batas penulisan tanpa mengganggu `GET /absensi` maupun global limiter.
- **Validasi Panjang Minimal:** `validasiCreateAbsensi` mewajibkan `kegiatan` minimal 3 karakter (diuji dengan `"AB"` → `400`); `validasiCreateAnggota` mewajibkan `id_anggota` min 3 dan `nama`/`jabatan` min 2 karakter.
- **CORS Selektif & Query Aman:** `corsTerbatas()` hanya mengirim `Access-Control-Allow-Origin` untuk origin di `CORS_ORIGIN` (`http://localhost:5173`), dan menghapus header tersebut bagi `https://evil.test`. Seluruh query database menggunakan Prisma ORM terparameterisasi.

---

## 4. Lokasi File Implementasi

- Konfigurasi Rate Limit & CORS: [env.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-11/Tugas-Keamanan-Api/src/config/env.ts) & [security.middleware.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-11/Tugas-Keamanan-Api/src/middleware/security.middleware.ts)
- Limiter pada `POST /absensi`: [absensi.routes.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-11/Tugas-Keamanan-Api/src/routes/absensi.routes.ts) & [app.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-11/Tugas-Keamanan-Api/app.ts)
- Validasi Panjang Minimal: [absensi.validation.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-11/Tugas-Keamanan-Api/src/validation/absensi.validation.ts)
- Test Suite Otomatis: [p11.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-11/Tugas-Keamanan-Api/tests/p11.test.ts)

---

## 5. Cara Menjalankan Pengujian

```powershell
cd D:\Khoirunnisa\SI-VA-Backend\KhoirunnisaSholeha_240160221018\Pertemuan-11\Tugas-Keamanan-Api
npm run typecheck
npm test
```

---

## 6. Bukti Output Aktual

### A. Output `npm run typecheck` dan `npm test`

```text
> pertemuan-11-keamanan-api-absensi@1.0.0 typecheck
> tsc --noEmit


> pertemuan-11-keamanan-api-absensi@1.0.0 test
> node --experimental-strip-types --test tests/*.test.ts

▶ Pertemuan 11 - Security Headers, CORS Selektif, & X-Request-Id
  ✔ memasang security headers helmet, Permissions-Policy, X-Request-Id, dan mematikan X-Powered-By (484.8373ms)
  ✔ mengizinkan origin terdaftar pada CORS_ORIGIN dan menolak origin asing (19.9666ms)
✔ Pertemuan 11 - Security Headers, CORS Selektif, & X-Request-Id (519.9146ms)
▶ Pertemuan 11 - Input Validation, Body Limit (413), & Query Terparameterisasi
  ✔ menolak JSON rusak (400), payload > 100kb (413), dan input/query SQLi aman melalui Prisma ORM (563.8016ms)
✔ Pertemuan 11 - Input Validation, Body Limit (413), & Query Terparameterisasi (564.3406ms)
▶ Pertemuan 11 - Rate Limiting (429 Too Many Requests)
  ✔ mengembalikan HTTP 429 pada endpoint /auth/login ketika melampaui AUTH_RATE_LIMIT_MAX serta pada global limiter (93.1658ms)
  ✔ mengembalikan HTTP 429 pada POST /absensi ketika melampaui batas ketat WRITE_RATE_LIMIT_MAX tanpa mengganggu GET/global (334.1154ms)
✔ Pertemuan 11 - Rate Limiting (429 Too Many Requests) (427.9185ms)
ℹ tests 5
ℹ suites 3
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 4366.1789
```

### B. Output Pemeriksaan Header CORS Terdaftar vs Tidak Terdaftar

```text
ALLOWED_ORIGIN_HEADERS: {"status":200,"acao":"http://localhost:5173","xcto":"nosniff","xfo":"DENY"}
BLOCKED_ORIGIN_HEADERS: {"status":200,"acao":null,"xcto":"nosniff","xfo":"DENY"}
```

Header `Access-Control-Allow-Origin` **tidak dikirim (`null`)** ketika `Origin: https://evil.test` tidak ada di `CORS_ORIGIN`, sementara security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`) tetap aktif.

---

## 7. Penjelasan Hasil

### Mengapa `helmet` Tidak Mencegah SQL Injection
`helmet` hanya menambahkan HTTP response headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, dll.) yang memberi instruksi kepada **browser** mengenai cara merender halaman dan aset. SQL injection terjadi di **sisi server / database** saat input pengguna digabung langsung ke teks SQL. Pencegahan SQL injection dilakukan dengan **query terparameterisasi melalui Prisma ORM**, bukan HTTP header.

### Skenario yang Tidak Terselesaikan Hanya dengan Filter Input
**Broken Access Control / RBAC & IDOR:** Seorang pengguna mengirim `id_anggota: "AGT001"` dengan format yang 100% lolos validasi regex dan panjang karakter, lalu memanggil `DELETE /anggota/AGT001`. Jika akun tersebut hanya memiliki role `anggota`, filter tipe/panjang tidak bisa mencegah penghapusan ilegal — mitigasinya adalah middleware autentikasi (`autentikasiWajib`), middleware otorisasi (`periksaRole("admin")`), serta pengecekan hak akses di service.

---

## 8. Kesimpulan

Seluruh instruksi Latihan Individu Pertemuan 11 telah terpenuhi dan terverifikasi (`5/5` test lulus, `typecheck` 0 error): limiter penulisan bisnis (`POST /absensi`), validasi panjang minimal `kegiatan`, serta pembandingan header CORS origin terdaftar vs asing berjalan sesuai kontrak tanpa merusak global/auth limiter.  
**Status Latihan Individu Pertemuan 11:** **PASS**.

---

## Lampiran: Jawaban Kuis Formatif

1. **Query terparameterisasi:** Nilai input dikirim terpisah dari struktur perintah SQL sehingga database tidak pernah mengeksekusi input sebagai sintaks query.
2. **Tugas security header:** Memberi instruksi keamanan kepada browser (mis. melarang framing clickjacking dan MIME sniffing).
3. **CORS bukan keamanan server:** Hanya browser yang mematuhi header CORS; penyerang via `curl`/script tetap dapat mengirim request langsung ke server.
4. **Rate limiting pada endpoint sensitif/login:** Memperlambat *brute-force*, *credential stuffing*, dan penyalahgunaan penulisan data massal.
5. **Menyembunyikan error DB:** Mencegah kebocoran nama tabel, file database, atau konfigurasi internal kepada penyerang.
6. **Secret dari environment:** Agar kredensial tidak tersimpan permanen di source code maupun riwayat commit Git.
