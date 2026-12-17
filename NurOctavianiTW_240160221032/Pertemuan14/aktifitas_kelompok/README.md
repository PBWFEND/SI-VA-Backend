# Aktivitas Kelompok — Pertemuan 14
## Kontrak OpenAPI 3.1 Sistem Informasi Perpustakaan

**Kelompok 3:**
1. Nur Octaviani
2. Muhammad Khotim
3. Winda

---

## 1. Tujuan

Menyusun **kontrak OpenAPI 3.1** untuk **Sistem Informasi Perpustakaan** berangkat dari daftar endpoint pada test suite Pertemuan 13, menggunakan `$ref` dan `components.schemas` agar definisi resource `Buku`, `Anggota`, `Pengguna`, dan `ResponsError` tidak ditulis berulang dan dapat langsung dipakai client maupun pengujian kontrak.

---

## 2. Struktur Komponen (`components.schemas` & `$ref`)

| Nama Skema | Fungsi | Field Wajib (`required`) | Dipakai Oleh (`$ref`) |
| :--- | :--- | :--- | :--- |
| `Buku` | Representasi data buku tersimpan | `id`, `judul`, `penulis`, `tahun`, `stok` | `ResponsDaftarBuku`, `ResponsBuku` |
| `BukuBaru` | Payload tambah buku (`POST /buku`) | `judul`, `penulis`, `tahun`, `stok` (opsional: `penerbit`) | `POST /buku` requestBody |
| `BukuUpdate` | Payload ubah sebagian buku (`PATCH /buku/{id}`) | — (minimal 1 field diizinkan) | `PATCH /buku/{id}` requestBody |
| `Anggota` | Representasi anggota perpustakaan | `id`, `nama`, `nim`, `jurusan` | `ResponsDaftarAnggota`, `ResponsAnggota` |
| `AnggotaBaru` | Payload tambah anggota (`POST /anggota`) | `nama`, `nim`, `jurusan` | `POST /anggota` requestBody |
| `RegisterInput` | Payload registrasi publik | `nim`, `nama`, `email`, `password` | `POST /auth/register` requestBody |
| `LoginInput` | Payload login | `email`, `password` | `POST /auth/login` requestBody |
| `PenggunaPublik` | Profil pengguna tanpa `passwordHash` | `id`, `nim`, `nama`, `email`, `role` | `ResponsRegister`, `ResponsLogin` |
| `ResponsError` | Kontrak error seragam seluruh endpoint | `success`, `code`, `message`, `requestId` | Semua response `400`, `401`, `403`, `404`, `409`, `413`, `429`, `500` |

---

## 3. Daftar Path dalam Kontrak OpenAPI

| Path | Method | Tag | Status Response Terdokumentasi |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | `Kesehatan` | `200`, `500` |
| `/auth/register` | `POST` | `Authentication` | `201`, `400`, `409`, `429` |
| `/auth/login` | `POST` | `Authentication` | `200`, `400`, `401`, `429` |
| `/protected/me` | `GET` | `Authentication` | `200`, `401`, `404` |
| `/buku` | `GET`, `POST` | `Buku` | `GET`: `200`, `400`, `401` \| `POST`: `201`, `400`, `401`, `403`, `429` |
| `/buku/{id}` | `GET`, `PATCH`, `DELETE` | `Buku` | `GET`/`PATCH`: `200`, `400`, `401`, `404` \| `DELETE`: `204`, `400`, `401`, `403`, `404` |
| `/anggota` | `GET`, `POST` | `Anggota` | `GET`: `200`, `401`, `403` \| `POST`: `201`, `400`, `401`, `403`, `409`, `429` |
| `/anggota/{id}` | `DELETE` | `Anggota` | `204`, `400`, `401`, `403`, `404` |

---

## 4. Evaluasi Keselarasan Kontrak & Client

- Client (`client.ts`) memetakan path aktual seperti `/buku/1` ke template path OpenAPI `/buku/{id}` sebelum mencocokkan status HTTP dan skema `components.schemas`.
- Dengan satu sumber kebenaran (`src/docs/openapi.ts`) untuk `/openapi.json`, `/docs`, test unit/integrasi, dan client, tidak terjadi perbedaan struktur antara implementasi dan dokumentasi.
