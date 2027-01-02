# AKTIVITAS KELOMPOK — PERTEMUAN 14

## KONTRAK API OPENAPI 3.1 — SISTEM INFORMASI AKADEMIK / MANAJEMEN DATA MAHASISWA

---

### Identitas Kelompok

- **Kelompok:** 3
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Studi Kasus:** Sistem Informasi Akademik / Manajemen Data Mahasiswa
- **Anggota Kelompok:**
  1. Devaldy Zikri S
  2. Eka Bareeq Ibrahim
  3. Faishal Rizky Fadhilah
  4. Fauzan Zainul Arifin

---

## 1. File Kontrak OpenAPI

- [`dokumentasi/openapi.mahasiswa.json`](./dokumentasi/openapi.mahasiswa.json) — dokumen **OpenAPI 3.1.0** (`info.version: 1.0.0`).

## 2. Daftar Endpoint Terdokumentasi

| Method   | Path                                              | Auth                   | Role                     | Status Response                                 |
| -------- | ------------------------------------------------- | ---------------------- | ------------------------ | ----------------------------------------------- |
| `GET`    | `/`                                               | Publik                 | -                        | `200`                                           |
| `GET`    | `/health`                                         | Publik                 | -                        | `200`                                           |
| `POST`   | `/auth/register`                                  | Publik (`authLimiter`) | -                        | `201`, `400`, `409`, `413`, `429`, `500`        |
| `POST`   | `/auth/login`                                     | Publik (`authLimiter`) | -                        | `200`, `400`, `401`, `413`, `429`, `500`        |
| `GET`    | `/auth/me`                                        | JWT                    | Semua                    | `200`, `401`, `500`                             |
| `GET`    | `/api/mahasiswa` _(alias `/mahasiswa`)_           | JWT                    | Semua                    | `200`, `400`, `401`, `500`                      |
| `POST`   | `/api/mahasiswa` _(alias `/mahasiswa`)_           | JWT                    | `ADMIN`, `DOSEN`, `STAF` | `201`, `400`, `401`, `403`, `409`, `413`, `500` |
| `GET`    | `/api/mahasiswa/{id}` _(alias `/mahasiswa/{id}`)_ | JWT                    | Semua                    | `200`, `400`, `401`, `404`, `500`               |
| `PUT`    | `/api/mahasiswa/{id}` _(alias `/mahasiswa/{id}`)_ | JWT                    | `ADMIN`, `DOSEN`, `STAF` | `200`, `400`, `401`, `403`, `404`, `409`, `500` |
| `DELETE` | `/api/mahasiswa/{id}` _(alias `/mahasiswa/{id}`)_ | JWT                    | `ADMIN`                  | `200`, `400`, `401`, `403`, `404`, `500`        |

## 3. Komponen Reusable (`$ref`)

Didefinisikan di `components.schemas`:

- `Role`, `ResponsPesan`
- `RegisterInput`, `LoginInput`, `Pengguna`, `TokenPayload`, `ResponsPengguna`, `ResponsLogin`, `ResponsProfilToken`
- `Mahasiswa`, `MahasiswaCreate`, `MahasiswaUpdate`, `ResponsMahasiswa`, `ResponsDaftarMahasiswa`
- `ResponsError` (`success`, `code`, `message`, `details`, `requestId`)

Didefinisikan di `components.responses`:

- `ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`, `PayloadTooLargeError`, `TooManyRequestsError`, `InternalError`.

## 4. Cara Membaca & Menggunakan Kontrak

1. Mulai dari `paths` untuk mencari template path (mis. `/api/mahasiswa/{id}`) dan HTTP method.
2. Periksa `security` (`bearerAuth` = header `Authorization: Bearer <token>`).
3. Cocokkan parameter `in: path` atau `in: query` serta `requestBody`.
4. Gunakan `components.responses` dan `ResponsError.code` sebagai acuan stabil penanganan error, bukan teks `message`.

## 5. Simulasi Review Internal Berbasis Kontrak

_(Catatan jujur: pertukaran langsung antarkelompok belum dilakukan; daftar di bawah ini adalah simulasi review internal terhadap kode P12 dan test suite P13.)_

- [x] Seluruh endpoint aktual di `app.ts`, `auth.routes.ts`, dan `mahasiswa.routes.ts` tercantum.
- [x] Alias `/mahasiswa` dan `/api/mahasiswa` dijelaskan dengan eksplisit.
- [x] Response error memuat `success: false`, `code`, `message`, `details` (opsional), dan `requestId`.
- [x] **Ambiguitas yang berhasil dihilangkan:** `PUT /api/mahasiswa/:id` pada implementasi P12 menerima _partial update_ tanpa middleware `validateMahasiswaBody`; karena itu `MahasiswaUpdate` tidak menandai seluruh field sebagai `required`.
- [x] **Temuan minor:** response sukses (`200`/`201`) P12 mengirim `X-Request-Id` di header, namun tidak menyertakan field `requestId` di body JSON — dokumentasi ini mencerminkan kondisi aktual tersebut tanpa mengarang field.

## 6. Penggunaan AI sebagai Coding Assistant

AI digunakan untuk menyusun draf JSON OpenAPI 3.1.0 dari source code P12 dan hasil test P13. Seluruh path, method, required fields, dan kode error diverifikasi langsung terhadap `app.ts`, router, controller, dan `src/errors/app-error.ts` P12.
