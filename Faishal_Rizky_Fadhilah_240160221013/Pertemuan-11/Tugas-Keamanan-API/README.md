# Tugas Keamanan API — Pertemuan 11

**Mahasiswa:** Faishal Rizky Fadhilah (`240160221013`) — Kelas SI-VA

Menerapkan lapisan keamanan API: security headers, CORS selektif berbasis `CORS_ORIGIN`, rate limiting ketat pada `POST /api/buku` (`429`), batas ukuran body `10kb` (`413`), validasi ketat `judul` (3–100 karakter), dan error handler tanpa kebocoran detail internal.

## Menjalankan Test
```bash
node --test --experimental-strip-types tests/security.test.ts
```
