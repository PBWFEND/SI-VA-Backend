# Latihan Individu — Keamanan Backend dan API (Pertemuan 11)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Ringkasan Penyelesaian (§19)

1. **Batas laju lebih ketat pada `POST /api/buku`:**
   Diimplementasikan dalam [`latihan-p11.ts`](./latihan-p11.ts) menggunakan middleware `strictPostLimiter` (`limit: 3` dalam `15_000` ms). Request ke-4 berturut-turut ditolak dengan status `429 Too Many Requests`.
2. **Validasi panjang minimal `judul`:**
   Diuji pada `latihan-p11.ts` dengan aturan `judul.trim().length >= 3`. Masukan `"AB"` ditolak dengan `400 Bad Request`. Pada proyek utama `Tugas-Keamanan-API`, panjang minimal ditetapkan 2 karakter dan maksimal 100 karakter.
3. **Uji `Origin` tidak terdaftar (`https://evil.test`):**
   Server hanya mengirim header `Access-Control-Allow-Origin` untuk `Origin: http://localhost:5173`. Untuk `Origin: https://evil.test`, server tidak menyertakan header tersebut sehingga browser memblokir pembacaan respons.
4. **Mengapa `helmet` tidak dapat mencegah SQL Injection:**
   `helmet` hanya menambahkan *HTTP response security headers* (seperti `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, `Referrer-Policy`) untuk memberi instruksi perlindungan kepada **browser** pada sisi client. SQL Injection terjadi di **server/database** ketika masukan pengguna disisipkan langsung ke teks query SQL; `helmet` tidak memeriksa atau memparameterisasi query database. Mitigasi yang tepat adalah query terparameterisasi melalui Prisma ORM.
5. **Satu skenario yang tidak dapat diselesaikan hanya dengan filter input dan mitigasinya:**
   **Broken Object Level Authorization (BOLA) / penyalahgunaan hak akses antar-role**, misalnya pengguna ber-role `mahasiswa` mengirim body JSON yang 100% valid secara sintaks dan tipe (`judul`, `penulis`, `tahun`, `stok` sah) ke `POST /api/buku` untuk menambah atau menghapus katalog buku. Filter input lolos karena datanya valid. Mitigasi yang tepat adalah memasang middleware autentikasi JWT (`autentikasiWajib` → `401`) dan otorisasi berbasis role (`periksaRole("staf")` → `403`).

---

## Hasil Eksekusi Aktual (`node --experimental-strip-types latihan-p11.ts`)

```text
[PASS] 1. Origin https://evil.test tidak diberi header Access-Control-Allow-Origin
[PASS] 2. Judul 'AB' (< 3 karakter) ditolak dengan HTTP 400
[PASS] 3. Batas laju POST /api/buku aktif: request ke-4 mengembalikan HTTP 429
```
