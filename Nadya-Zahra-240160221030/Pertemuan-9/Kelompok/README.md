# Aktivitas Kelompok — Pertemuan 9
## Authentication: Register, Login, dan Password Hashing

**Mata Kuliah:** Pemrograman Berbasis Web Framework Backend  
**Domain Sistem Informasi:** Sistem Informasi Absensi Organisasi

### Anggota Kelompok

1. Della Kartika
2. Nadya Zahra Aulia
3. Rico Muhammad F
4. Nabilla Natasya Putri

*(Catatan audit: pada dokumen Pertemuan 4–7 terdapat variasi ejaan minor pada anggota ke-4; ejaan pada dokumen ini mengikuti dokumen Pertemuan 1–3.)*

---

## 1. Perbedaan Identity, Authentication, dan Authorization

| Konsep | Pertanyaan Utama | Penerapan pada Sistem Informasi Absensi Organisasi |
|:--|:--|:--|
| Identity | Siapa pengguna ini? | ID akun (`id`), `email` unik, dan `nim` unik opsional |
| Authentication | Bagaimana membuktikan identitasnya? | Verifikasi `email` dan `password` melalui `scrypt` + `timingSafeEqual` |
| Authorization | Apa yang boleh dilakukan pengguna? | Hak akses berbasis role (`admin`, `pengurus`, `anggota`) — diterapkan pada Pertemuan 10 |

---

## 2. Rancangan Alur Register (`POST /auth/register`)

| Aspek | Rancangan |
|:--|:--|
| Input JSON | `nama`, `email`, `password`, `nim` (opsional) |
| Validasi | Body harus objek JSON; `nama` 2–100 karakter; `email` format valid & dinormalisasi lowercase; `password` minimal 8 karakter (maks 128); `nim` jika diisi berupa 8–20 digit angka; field tak dikenal (termasuk `role` pada tahap Pertemuan 10) ditolak |
| Proses Hashing | Salt acak 16 byte (`randomBytes(16)`), `scrypt` menghasilkan derived key 64 byte, format tersimpan `scrypt$<salt-hex>$<hash-hex>` |
| Operasi Database | `prisma.pengguna.create(...)` dengan unique constraint pada `email` dan `nim` |
| Response Sukses | `201 Created` — profil publik (`id`, `nama`, `email`, `nim`, `role`, `createdAt`) tanpa `password` maupun `passwordHash` |
| Response Gagal | `400 Bad Request` (input tidak valid), `409 Conflict` (email/NIM sudah terdaftar — Prisma `P2002`), `500 Internal Server Error` |

---

## 3. Rancangan Alur Login (`POST /auth/login`)

| Aspek | Rancangan |
|:--|:--|
| Input JSON | `email`, `password` |
| Validasi | Body harus objek JSON; `email` wajib string valid; `password` wajib string tidak kosong |
| Operasi Database | `prisma.pengguna.findUnique({ where: { email } })` |
| Verifikasi | Ekstrak salt & derived key dari `passwordHash`, hitung ulang `scrypt`, bandingkan panjang buffer dan gunakan `crypto.timingSafeEqual` |
| Response Sukses | `200 OK` — profil publik pengguna tanpa kredensial |
| Response Gagal | `401 Unauthorized` — pesan umum `"Email atau password salah"` (sama untuk email tidak terdaftar maupun password salah guna mencegah user enumeration) |

---

## 4. Tinjauan Risiko & Checklist Kelompok

| Potensi Risiko | Mitigasi |
|:--|:--|
| Kebocoran password / `passwordHash` di response | Gunakan `select` eksplisit di Prisma / mapper `toPublicUser()` |
| Kebocoran password di log server | Jangan mencatat `req.body` pada endpoint `/auth/*` |
| Race condition email duplikat | Pasang `@unique` pada kolom `email` dan `nim` di SQLite + tangani error `P2002` |
| User enumeration saat login | Pesan `401` identik untuk email tidak ditemukan dan password salah |
| Timing attack saat membandingkan hash | Gunakan `timingSafeEqual` dengan pengecekan panjang buffer terlebih dahulu |
| Mencampur authentication dan authorization | Pertemuan 9 hanya memverifikasi kredensial; pembatasan role dipisahkan ke middleware Pertemuan 10 |

---

## 5. Kesimpulan

Rancangan authentication untuk Sistem Informasi Absensi Organisasi memisahkan alur verifikasi kredensial ke lapisan `auth.routes.ts` → `auth.controller.ts` → `auth.service.ts` dengan password hashing satu arah (`scrypt`), salt unik per pengguna, unique constraint database, serta response publik tanpa kebocoran data sensitif.
