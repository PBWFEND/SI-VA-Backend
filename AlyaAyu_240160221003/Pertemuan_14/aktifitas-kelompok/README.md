# Aktivitas Kelompok — Pertemuan 14: Kontrak API OpenAPI 3.1

## Identitas Kelompok 2

- **Kelas:** SI-VA
- **Mata Kuliah:** Praktikum Backend Web Framework
- **Anggota Kelompok 2:**
  1. Muhammad Zaky
  2. Alya Ayu Meysha
  3. Sandika Yusuf Permana
  4. Imam Abdillah Aulia

---

## 1. Pemetaan Kontrak API Mini Project (Basis Test Suite Pertemuan 13)

Kontrak API disusun langsung dari daftar endpoint dan aturan validasi yang telah diuji pada test suite Pertemuan 13 (`Sistem Informasi Perpustakaan`). Seluruh endpoint menggunakan satu dokumen OpenAPI 3.1 sebagai sumber tunggal (`src/docs/openapi.ts`).

| Method | Path | Ringkasan | Akses | Parameter / Request Body | Status Response |
|---|---|---|---|---|---|
| `GET` | `/` | Ringkasan metadata API & daftar endpoint | Publik | - | `200` |
| `GET` | `/health` | Status liveness server Express | Publik | - | `200` |
| `GET` | `/api/health` | Verifikasi koneksi server & SQLite Prisma | Publik | - | `200`, `500` |
| `GET` | `/openapi.json` | Menyajikan spesifikasi OpenAPI 3.1 JSON | Publik | - | `200` |
| `GET` | `/docs` | Halaman HTML dokumentasi API | Publik | - | `200` |
| `POST` | `/auth/register` | Registrasi akun mahasiswa | Publik | `PayloadRegister` (`nama`, `email`, `password`) | `201`, `400`, `409`, `429` |
| `POST` | `/auth/login` | Autentikasi dan penerbitan Bearer JWT | Publik | `PayloadLogin` (`email`, `password`) | `200`, `400`, `401`, `429` |
| `GET` | `/protected/me` | Ambil profil pengguna dari klaim JWT | Bearer JWT | - | `200`, `401`, `404` |
| `GET` | `/protected/pengguna` | Daftar akun (khusus role `dosen`) | Bearer JWT (`dosen`) | - | `200`, `401`, `403` |
| `GET` | `/buku` | Daftar buku + filter opsional | Publik | Query `judul`, `minStok` (`string` pola `^\d+$`) | `200`, `400` |
| `POST` | `/buku` | Tambah buku baru | Bearer JWT (`dosen`/`staf`) | `BukuBaru` (`judul`, `penulis`, `tahun`, `stok`) | `201`, `400`, `401`, `403` |
| `GET` | `/buku/{id}` | Detail satu buku berdasarkan ID positif | Publik | Path `id` (`integer >= 1`) | `200`, `400`, `404` |
| `PATCH` | `/buku/{id}` | Perbarui sebagian field buku | Bearer JWT (`dosen`/`staf`) | Path `id`, `BukuUpdate` | `200`, `400`, `401`, `403`, `404` |
| `DELETE` | `/buku/{id}` | Hapus data buku | Bearer JWT (`dosen`/`staf`) | Path `id` | `204`, `400`, `401`, `403`, `404` |
| `GET` | `/anggota` | Daftar anggota perpustakaan | Bearer JWT | - | `200`, `401` |
| `POST` | `/anggota` | Tambah anggota baru | Bearer JWT (`dosen`/`staf`) | `AnggotaBaru` (`nama`, `nim`, `jurusan`) | `201`, `400`, `401`, `403`, `409` |
| `GET` | `/anggota/{id}` | Detail satu anggota berdasarkan ID | Bearer JWT | Path `id` (`integer >= 1`) | `200`, `400`, `401`, `404` |
| `PATCH` | `/anggota/{id}` | Perbarui sebagian data anggota | Bearer JWT (`dosen`/`staf`) | Path `id`, `AnggotaUpdate` | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE` | `/anggota/{id}` | Hapus anggota | Bearer JWT (`dosen`/`staf`) | Path `id` | `204`, `400`, `401`, `403`, `404` |

---

## 2. Penggunaan `components.schemas` dan `$ref`

Agar skema yang berulang tidak ditulis ulang di setiap endpoint, kelompok memusatkan seluruh definisi struktur data pada `components.schemas`:

- **Entitas & Payload:** `Buku`, `BukuBaru`, `BukuUpdate`, `Anggota`, `AnggotaBaru`, `AnggotaUpdate`, `PenggunaPublik`, `PenggunaRingkas`, `PayloadRegister`, `PayloadLogin`, `DataLogin`.
- **Pembungkus Response Sukses:** `ResponsInfoApi`, `ResponsHealth`, `ResponsPesan`, `ResponsPengguna`, `ResponsLogin`, `ResponsDaftarPengguna`, `ResponsDaftarBuku`, `ResponsBuku`, `ResponsBukuPesan`, `ResponsDaftarAnggota`, `ResponsAnggota`, `ResponsAnggotaPesan`.
- **Kontrak Error Tunggal:** `ResponsError` (`success: false`, `code` enum 7 kode error `AppError`, `message`, opsional `details: string[]`, `requestId`) serta header respons `X-Request-Id`.

Setiap response pada `paths` merujuk ke komponen tersebut via `{ "$ref": "#/components/schemas/..." }`.

---

## 3. Evaluasi Pertukaran Kontrak dengan Kelompok Lain (Analisis Tafsiran Ganda)

Saat dokumen OpenAPI diuji menggunakan client berbasis `fetch` hanya dengan membaca `/openapi.json`, kelompok menemukan dan menyelesaikan beberapa potensi tafsiran ganda antara dokumen dan implementasi asli:

1. **Tipe parameter query `minStok` pada `GET /buku`:**
   - *Potensi tafsiran ganda:* Client dapat mengira `minStok` boleh dikirim sebagai float/negatif seperti `"3.5"` atau `"-1"` jika hanya tertulis `type: string`.
   - *Perbaikan kontrak:* Menambahkan deskripsi tegas serta `pattern: "^\\d+$"` dan `example: "3"` sesuai validasi `validasiQueryBuku`, sekaligus menyertakan status `400 VALIDATION_ERROR`.
2. **Bentuk `409 CONFLICT` dan `details` opsional pada `ResponsError`:**
   - *Potensi tafsiran ganda:* Endpoint `/auth/register` dan `/anggota` dapat mengembalikan `409 CONFLICT` tanpa field `details`, sedangkan `400 VALIDATION_ERROR` menyertakan array `details`.
   - *Perbaikan kontrak:* `ResponsError` menetapkan `required: ["success", "code", "message", "requestId"]` sambil tetap mendefinisikan tipe `details: string[]` sehingga valid untuk error validasi maupun error bisnis (`401`, `403`, `404`, `409`, `429`).
3. **Larangan pengiriman field `role` pada `POST /auth/register`:**
   - *Potensi tafsiran ganda:* Client baru mungkin mengira `role` boleh dipilih saat registrasi.
   - *Perbaikan kontrak:* `PayloadRegister` hanya menerima `nama`, `email`, dan `password`, serta keterangan request body menegaskan role default adalah `mahasiswa` dan role ditolak dengan `400`.
4. **Perbedaan `204` tanpa body vs `200`/`201` ber-JSON:**
   - *Potensi tafsiran ganda:* Client yang memanggil `response.json()` pada `DELETE /buku/{id}` atau `DELETE /anggota/{id}` akan gagal mengurai body kosong.
   - *Perbaikan kontrak:* Status `204` didokumentasikan tanpa `content["application/json"]`, dan client memeriksa `rawText ? JSON.parse(rawText) : null`.

---

## 4. Kesimpulan Kelompok

Penyusunan kontrak OpenAPI 3.1 terpusat memastikan dokumentasi JSON (`/openapi.json`), halaman HTML (`/docs`), client `fetch`, dan test integrasi selalu memakai sumber kebenaran yang sama dengan implementasi aktual di `Pertemuan_14/tugas-dokumentasi-api/`.
