# Aktivitas Kelompok Pertemuan 10 

**Anggota Kelompok:**
- Muhammad Mulky 
- Rissa Srihandita 

## Rancangan Endpoint Terlindungi & Tinjauan Keamanan (RBAC) — Domain Perpustakaan

Dokumen ini berisi rancangan pembatasan akses berbasis peran (*Role-Based Access Control*) menggunakan JSON Web Token (JWT) serta hasil tinjauan keamanan (*peer review*) pada sistem informasi perpustakaan.

---

## 1. Tabel Rancangan Endpoint & Pembatasan Akses (RBAC)

| Method & Endpoint | Fungsi | Middleware | Klaim JWT yang Dibutuhkan | Role Diizinkan | Skenario & Status Error (`401` vs `403`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST /auth/register` | Registrasi akun anggota baru | *Tidak ada (Publik)* | *Tidak perlu token* | Semua (Publik) | `400` jika validasi input gagal; `409` jika email sudah terdaftar. |
| `POST /auth/login` | Login & penerbitan *access token* | *Tidak ada (Publik)* | *Tidak perlu token* | Semua (Publik) | `401 Unauthorized` jika email tidak ditemukan atau password salah. |
| `GET /buku` | Melihat seluruh katalog buku | *Tidak ada (Publik)* | *Tidak perlu token* | Semua (Publik / `anggota` / `pustakawan`) | *Tidak menghasilkan error autentikasi/otorisasi (`200 OK`).* |
| `GET /buku/:id` | Melihat detail satu buku berdasarkan ID | *Tidak ada (Publik)* | *Tidak perlu token* | Semua (Publik / `anggota` / `pustakawan`) | `400` jika ID tidak valid; `404` jika buku tidak ditemukan. |
| `POST /buku` | Menambahkan data buku baru | `wajibLogin`, `periksaRole("pustakawan")` | `sub` (ID user), `role` (`"pustakawan"`), `exp` (valid $\le$ 15m) | `pustakawan` | **`401 Unauthorized`**: Header `Authorization: Bearer` kosong, format salah, atau token kedaluwarsa.<br>**`403 Forbidden`**: Token valid milik user ber-role `anggota`. |
| `PUT /buku/:id` | Memperbarui data buku (judul, stok, dll.) | `wajibLogin`, `periksaRole("pustakawan")` | `sub` (ID user), `role` (`"pustakawan"`), `exp` (valid $\le$ 15m) | `pustakawan` | **`401 Unauthorized`**: Tidak ada token atau token tidak valid/kedaluwarsa.<br>**`403 Forbidden`**: Token valid milik user ber-role `anggota`. |
| `DELETE /buku/:id` | Menghapus data buku dari katalog | `wajibLogin`, `periksaRole("pustakawan")` | `sub` (ID user), `role` (`"pustakawan"`), `exp` (valid $\le$ 15m) | `pustakawan` | **`401 Unauthorized`**: Tidak ada token atau token tidak valid/kedaluwarsa.<br>**`403 Forbidden`**: Token valid milik user ber-role `anggota`. |

---

## 2. Hasil Tinjauan Keamanan (*Peer Review Checklist*)

### A. Pemeriksaan Endpoint yang Tidak Memasang Middleware
* **Titik Rawan:** Endpoint yang mengubah data pada database (*mutating operations*) seperti `POST /buku`, `PUT /buku/:id`, dan `DELETE /buku/:id` berisiko dimodifikasi oleh pihak luar jika lupa dipasangi middleware autentikasi dan otorisasi.
* **Hasil Tinjauan:**
  * Ketiga endpoint pengelolaan buku (`POST`, `PUT`, `DELETE`) telah memasang rantai middleware berurutan: `wajibLogin` dijalankan pertama untuk memverifikasi keaslian token, dilanjutkan `periksaRole("pustakawan")` untuk memvalidasi hak akses peran.
  * Endpoint baca (`GET /buku` dan `GET /buku/:id`) sengaja dibiarkan terbuka tanpa middleware agar pengunjung umum dapat menelusuri katalog perpustakaan sebelum mendaftar sebagai anggota.

### B. Pencegahan Kebocoran Data Sensitif pada Payload & Response
* **Payload JWT (`token.service.ts`):**
  * Payload token **hanya** memuat klaim minimal yang dibutuhkan untuk identifikasi dan otorisasi: `{ sub: pengguna.id, role: pengguna.role }`.
  * Informasi sensitif seperti `passwordHash`, `salt`, atau data pribadi lainnya tidak pernah dimasukkan ke dalam payload JWT karena bagian payload token hanya di-encode menggunakan *Base64Url* (dapat dibaca siapa saja tanpa kunci rahasia).
* **Response API (`auth.service.ts` & `app.ts`):**
  * Respons dari `POST /auth/register` dan `POST /auth/login` hanya menyertakan kolom aman (`id`, `nama`, `email`, `role`, `createdAt`) dan menyaring keluar `passwordHash`.
  * Penanganan error global mengembalikan pesan kesalahan umum tanpa membocorkan *stack trace* atau struktur internal database.

### C. Perbedaan Tegas Antara "Belum Login" (`401`) dengan "Tidak Berhak" (`403`)

| Aspek Pembeda | `401 Unauthorized` ("Belum Login") | `403 Forbidden` ("Tidak Berhak") |
| :--- | :--- | :--- |
| **Makna Konseptual** | Server **tidak dapat mengenali identitas** pengirim permintaan (*Authentication gagal*). | Server **mengenali identitas** pengirim, tetapi perannya tidak memiliki izin (*Authorization gagal*). |
| **Middleware Pemicu** | `wajibLogin` | `periksaRole("pustakawan")` |
| **Penyebab Teknis** | Header `Authorization` tidak dikirim, tidak diawali `Bearer `, tanda tangan JWT tidak cocok, atau token sudah melewati masa berlaku `15m`. | Token JWT asli dan masih aktif, namun nilai klaim `req.user.role` adalah `"anggota"` saat mengakses endpoint khusus `"pustakawan"`. |
| **Respons JSON** | `{"success": false, "message": "Token tidak ditemukan"}` atau `"Token tidak valid atau kedaluwarsa"` | `{"success": false, "message": "Anda tidak memiliki izin untuk mengakses resource ini"}` |
| **Tindakan Klien** | Klien harus melakukan login ulang (`POST /auth/login`) untuk mendapatkan token baru. | Login ulang dengan akun yang sama tetap akan ditolak; klien memerlukan akun dengan role yang sesuai. |