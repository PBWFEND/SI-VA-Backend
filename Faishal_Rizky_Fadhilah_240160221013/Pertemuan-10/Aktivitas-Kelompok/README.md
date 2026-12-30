# Aktivitas Kelompok — Pertemuan 10: JWT dan Authorization

**Kelompok:** 3  
**Anggota Kelompok:**
1. Devaldy Zikri S
2. Eka Bareeq Ibrahim
3. Faishal Rizky Fadhilah
4. Fauzan Zainul Arifin

## Tabel Rancangan Endpoint Terlindungi (§18)

| Endpoint | Method | Klaim JWT Wajib | Role Diizinkan | Belum Login / Token Invalid | Role Tidak Sesuai |
| :--- | :---: | :--- | :--- | :---: | :---: |
| `/auth/register` | `POST` | — (Publik) | Semua | — | — |
| `/auth/login` | `POST` | — (Publik) | Semua | — | — |
| `/api/profile` | `GET` | `sub`, `email`, `nim`, `role`, `iat`, `exp` | `user`, `staf`, `admin` | `401 Unauthorized` | — |
| `/api/staf/dashboard` | `GET` | `sub`, `email`, `nim`, `role`, `iat`, `exp` | `staf` | `401 Unauthorized` | `403 Forbidden` |
| `/api/admin/panel` | `GET` | `sub`, `email`, `nim`, `role`, `iat`, `exp` | `admin` | `401 Unauthorized` | `403 Forbidden` |

## Perbedaan `401` vs `403`
- **`401 Unauthorized`:** Pengguna **belum login** (tidak ada header `Authorization: Bearer ...`), token rusak, atau token kedaluwarsa (`exp`).
- **`403 Forbidden`:** Pengguna **sudah terautentikasi** dengan token valid, tetapi `role` pada klaim JWT tidak memiliki izin mengakses endpoint tersebut.

## Tinjauan Payload JWT
Payload JWT **tidak boleh** memuat `password`, `passwordHash`, salt, atau rahasia lain karena payload hanya di-encode *base64url*, bukan dienkripsi.

## Review Antarkelompok
> **Status: Belum Dilaksanakan / Belum Tersedia Bukti.** Tidak ada catatan review fiktif.
- Kelompok Reviewer: *(belum diisi)*
- Tanggal Review: *(belum diisi)*
- Temuan endpoint tanpa middleware / payload sensitif: *(belum diisi)*
