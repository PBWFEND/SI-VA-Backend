# Latihan 4 & 5 — Pertemuan 11

## Latihan 4 — Mengapa `helmet` Tidak Dapat Mencegah SQL Injection?
`helmet` hanya menambahkan **HTTP response security headers** yang dibaca oleh *browser* (seperti `X-Content-Type-Options`, `X-Frame-Options`, dan `Content-Security-Policy`). SQL Injection terjadi di **sisi server/database** ketika input pengguna digabungkan langsung ke string query SQL. Mitigasi yang tepat adalah menggunakan **query terparameterisasi** / ORM API (seperti Prisma) agar input selalu diperlakukan sebagai data, bukan instruksi SQL.

## Latihan 5 — Skenario yang Tidak Dapat Diselesaikan Filter Input & Mitigasinya
- **Skenario:** Pengiriman *request* valid secara sintaksis dalam jumlah besar secara berulang (misalnya brute-force login atau spam `POST /api/buku`).
- **Mengapa filter input gagal:** Setiap payload lolos validasi tipe, format, dan panjang.
- **Mitigasi tepat:** Terapkan **rate limiting** per IP/akun (`429 Too Many Requests`), *account lockout/backoff*, dan batas ukuran body (`express.json({ limit })`).
