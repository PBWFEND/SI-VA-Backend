# AKTIVITAS KELOMPOK — PERTEMUAN 13

## PETA KASUS UJI (TEST CASE MAP) — SISTEM INFORMASI AKADEMIK / MANAJEMEN DATA MAHASISWA

---

### Identitas Kelompok

- **Kelompok:** 3
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Studi Kasus:** Sistem Informasi Akademik / Manajemen Data Mahasiswa
- **Anggota Kelompok:**
  1. Devaldy Dzikri S
  2. Eka Bareeq Ibrahim
  3. Faishal Rizky Fadhilah
  4. Fauzan Zainul Arifin

---

## 1. Inventaris Endpoint Aktual (Hasil Audit P12)

Seluruh endpoint di bawah ini diverifikasi langsung dari `app.ts`, `src/routes/auth.routes.ts`, dan `src/routes/mahasiswa.routes.ts` pada `Pertemuan-12/Tugas-Ketahanan-Operasional/`.

- `GET /` — publik
- `GET /health` — publik
- `POST /auth/register` — publik (`authLimiter`)
- `POST /auth/login` — publik (`authLimiter`)
- `GET /auth/me` — wajib JWT (`authenticateToken`)
- `GET /api/mahasiswa` _(alias `/mahasiswa`)_ — wajib JWT, query `search` opsional (`validateQuerySearch`)
- `GET /api/mahasiswa/:id` _(alias `/mahasiswa/:id`)_ — wajib JWT
- `POST /api/mahasiswa` _(alias `/mahasiswa`)_ — wajib JWT, role `ADMIN | DOSEN | STAF` (`validateMahasiswaBody`)
- `PUT /api/mahasiswa/:id` _(alias `/mahasiswa/:id`)_ — wajib JWT, role `ADMIN | DOSEN | STAF`
- `DELETE /api/mahasiswa/:id` _(alias `/mahasiswa/:id`)_ — wajib JWT, role `ADMIN`

_(Catatan: `/mahasiswa` dan `/api/mahasiswa` di-mount ke router yang sama di `app.ts`, sehingga keduanya aktif sebagai alias.)_

---

## 2. Peta Kasus Uji

Setiap endpoint aktual memiliki minimal: **1 kasus positif**, **2 kasus negatif dari client**, dan **1 kondisi kegagalan server/database**. Ekspektasi dipisahkan dari hasil aktual; skenario server/database yang tidak aman dipicu lewat HTTP tidak ditandai `PASS` pada Postman.

| ID    | Metode & Endpoint           | Tujuan                        | Precondition          | Data Request                                       | Jenis          |  HTTP | `code`             | `details`               | `requestId`          | Assertion                                                          | Status Aktual                              |
| ----- | --------------------------- | ----------------------------- | --------------------- | -------------------------------------------------- | -------------- | ----: | ------------------ | ----------------------- | -------------------- | ------------------------------------------------------------------ | ------------------------------------------ |
| TC-01 | `GET /health`               | Memeriksa kesehatan server    | Server aktif          | -                                                  | Positif        | `200` | -                  | -                       | Ada (`X-Request-Id`) | `status=200`, `success=true`, header `X-Request-Id` tersedia       | Diverifikasi di test P13                   |
| TC-02 | `GET /health-tidak-ada`     | Endpoint tidak terdaftar      | Server aktif          | -                                                  | Client negatif | `404` | `NOT_FOUND`        | -                       | Sama dg header       | `status=404`, `success=false`, `code=NOT_FOUND`, `requestId` cocok | Diverifikasi di test P13                   |
| TC-03 | `POST /auth/register`       | Registrasi akun baru          | Email & NIM belum ada | `{nim, nama, email, password, role}`               | Positif        | `201` | -                  | -                       | Ada                  | `status=201`, `success=true`, `data.passwordHash` tidak ada        | Diverifikasi di test P13                   |
| TC-04 | `POST /auth/register`       | Validasi input tidak valid    | -                     | `{nim:"123", nama:"A", email:"x", password:"123"}` | Client negatif | `400` | `VALIDATION_ERROR` | Array pesan error       | Sama dg header       | `status=400`, `code=VALIDATION_ERROR`, `Array.isArray(details)`    | Diverifikasi di test P13                   |
| TC-05 | `POST /auth/register`       | Registrasi duplikat email/NIM | Akun sudah terdaftar  | `email` / `nim` sama                               | Client negatif | `409` | `CONFLICT`         | -                       | Sama dg header       | `status=409`, `code=CONFLICT`                                      | Diverifikasi di test P13                   |
| TC-06 | `POST /auth/register`       | Koneksi DB gagal saat insert  | DB offline            | Data registrasi valid                              | Server/DB      | `500` | `INTERNAL`         | Tidak bocor stack/query | Sama dg header       | `status=500`, `code=INTERNAL`, pesan generik                       | Skenario terdokumentasi (tidak merusak DB) |
| TC-07 | `POST /auth/login`          | Login valid mengembalikan JWT | Akun sudah terdaftar  | `{email, password}`                                | Positif        | `200` | -                  | -                       | Ada                  | `status=200`, `success=true`, `token` string, `tokenType="Bearer"` | Diverifikasi di test P13                   |
| TC-08 | `POST /auth/login`          | Body JSON rusak               | -                     | `{broken`                                          | Client negatif | `400` | `VALIDATION_ERROR` | -                       | Sama dg header       | `status=400`, `code=VALIDATION_ERROR`                              | Diverifikasi di test P13                   |
| TC-09 | `POST /auth/login`          | Password salah                | Akun ada              | `{email, password:"salah"}`                        | Client negatif | `401` | `UNAUTHORIZED`     | -                       | Sama dg header       | `status=401`, `code=UNAUTHORIZED`                                  | Diverifikasi di test P13                   |
| TC-10 | `POST /auth/login`          | Gagal akses DB/signing JWT    | DB offline            | Kredensial valid                                   | Server/DB      | `500` | `INTERNAL`         | Tidak bocor secret      | Sama dg header       | `status=500`, `code=INTERNAL`                                      | Skenario terdokumentasi                    |
| TC-11 | `GET /auth/me`              | Ambil profil user login       | JWT valid             | Header `Authorization: Bearer <token>`             | Positif        | `200` | -                  | -                       | Ada                  | `status=200`, `success=true`, `data.email` sesuai                  | Diverifikasi di Postman & test             |
| TC-12 | `GET /auth/me`              | Tanpa header Authorization    | -                     | -                                                  | Client negatif | `401` | `UNAUTHORIZED`     | -                       | Sama dg header       | `status=401`, `code=UNAUTHORIZED`                                  | Diverifikasi di Postman                    |
| TC-13 | `GET /auth/me`              | Token rusak/invalid           | -                     | `Bearer token.palsu`                               | Client negatif | `401` | `UNAUTHORIZED`     | -                       | Sama dg header       | `status=401`, `code=UNAUTHORIZED`                                  | Diverifikasi di Postman                    |
| TC-14 | `GET /api/mahasiswa`        | Ambil daftar mahasiswa        | JWT valid             | Header Bearer                                      | Positif        | `200` | -                  | -                       | Ada                  | `status=200`, `success=true`, `Array.isArray(data)`                | Diverifikasi di test P13                   |
| TC-15 | `GET /api/mahasiswa`        | Tanpa token JWT               | -                     | -                                                  | Client negatif | `401` | `UNAUTHORIZED`     | -                       | Sama dg header       | `status=401`, `code=UNAUTHORIZED`                                  | Diverifikasi di test P13                   |
| TC-16 | `GET /api/mahasiswa`        | Query `search` > 100 karakter | JWT valid             | `?search=aaa...(101)`                              | Client negatif | `400` | `VALIDATION_ERROR` | -                       | Sama dg header       | `status=400`, `code=VALIDATION_ERROR`                              | Diverifikasi di test P13                   |
| TC-17 | `GET /api/mahasiswa`        | Query DB gagal                | DB offline            | Header Bearer                                      | Server/DB      | `500` | `INTERNAL`         | Tidak bocor SQL         | Sama dg header       | `status=500`, `code=INTERNAL`                                      | Skenario terdokumentasi                    |
| TC-18 | `GET /api/mahasiswa/:id`    | Ambil detail mahasiswa        | JWT valid, ID ada     | `/:id` valid                                       | Positif        | `200` | -                  | -                       | Ada                  | `status=200`, `data.id`, `data.nim` sesuai                         | Diverifikasi di test P13                   |
| TC-19 | `GET /api/mahasiswa/:id`    | ID bukan integer positif      | JWT valid             | `/abc`                                             | Client negatif | `400` | `VALIDATION_ERROR` | `{id:"abc"}`            | Sama dg header       | `status=400`, `code=VALIDATION_ERROR`, `details` ada               | Diverifikasi di test P13                   |
| TC-20 | `GET /api/mahasiswa/:id`    | ID tidak ditemukan            | JWT valid             | `/999999`                                          | Client negatif | `404` | `NOT_FOUND`        | -                       | Sama dg header       | `status=404`, `code=NOT_FOUND`                                     | Diverifikasi di test P13                   |
| TC-21 | `GET /api/mahasiswa/:id`    | Error DB saat lookup          | DB offline            | `/:id` valid                                       | Server/DB      | `500` | `INTERNAL`         | Tidak bocor stack       | Sama dg header       | `status=500`, `code=INTERNAL`                                      | Skenario terdokumentasi                    |
| TC-22 | `POST /api/mahasiswa`       | Tambah mahasiswa (ADMIN)      | JWT `ADMIN`           | `{nim, nama, prodi, angkatan}`                     | Positif        | `201` | -                  | -                       | Ada                  | `status=201`, `data.nim` sesuai                                    | Diverifikasi di test P13                   |
| TC-23 | `POST /api/mahasiswa`       | Validasi body gagal           | JWT `ADMIN`           | `{nim:"12", nama:"A", prodi:"", angkatan:1990}`    | Client negatif | `400` | `VALIDATION_ERROR` | Array error             | Sama dg header       | `status=400`, `code=VALIDATION_ERROR`, `details.length >= 1`       | Diverifikasi di test P13                   |
| TC-24 | `POST /api/mahasiswa`       | NIM duplikat (Prisma `P2002`) | JWT `ADMIN`, NIM ada  | NIM sama                                           | Client negatif | `409` | `CONFLICT`         | -                       | Sama dg header       | `status=409`, `code=CONFLICT`                                      | Diverifikasi di test P13                   |
| TC-25 | `POST /api/mahasiswa`       | Role `MAHASISWA` tambah data  | JWT `MAHASISWA`       | Body valid                                         | Client negatif | `403` | `FORBIDDEN`        | -                       | Sama dg header       | `status=403`, `code=FORBIDDEN`                                     | Diverifikasi di test P13                   |
| TC-26 | `POST /api/mahasiswa`       | Gagal tulis DB                | DB offline            | Body valid                                         | Server/DB      | `500` | `INTERNAL`         | Tidak bocor query       | Sama dg header       | `status=500`, `code=INTERNAL`                                      | Skenario terdokumentasi                    |
| TC-27 | `PUT /api/mahasiswa/:id`    | Update data mahasiswa         | JWT `ADMIN`, ID ada   | `{nama, prodi}`                                    | Positif        | `200` | -                  | -                       | Ada                  | `status=200`, `data.nama` berubah                                  | Diverifikasi di test P13                   |
| TC-28 | `PUT /api/mahasiswa/:id`    | ID tidak ditemukan (`P2025`)  | JWT `ADMIN`           | `/999999`                                          | Client negatif | `404` | `NOT_FOUND`        | -                       | Sama dg header       | `status=404`, `code=NOT_FOUND`                                     | Diverifikasi di test P13                   |
| TC-29 | `PUT /api/mahasiswa/:id`    | Role `MAHASISWA` ubah data    | JWT `MAHASISWA`       | Body valid                                         | Client negatif | `403` | `FORBIDDEN`        | -                       | Sama dg header       | `status=403`, `code=FORBIDDEN`                                     | Diverifikasi di test P13                   |
| TC-30 | `PUT /api/mahasiswa/:id`    | Gagal DB saat update          | DB offline            | Body valid                                         | Server/DB      | `500` | `INTERNAL`         | Tidak bocor stack       | Sama dg header       | `status=500`, `code=INTERNAL`                                      | Skenario terdokumentasi                    |
| TC-31 | `DELETE /api/mahasiswa/:id` | Hapus mahasiswa (`ADMIN`)     | JWT `ADMIN`, ID ada   | `/:id` valid                                       | Positif        | `200` | -                  | -                       | Ada                  | `status=200`, `data.id` sesuai                                     | Diverifikasi di test P13                   |
| TC-32 | `DELETE /api/mahasiswa/:id` | Hapus ID tidak ada (`P2025`)  | JWT `ADMIN`           | `/999999`                                          | Client negatif | `404` | `NOT_FOUND`        | -                       | Sama dg header       | `status=404`, `code=NOT_FOUND`                                     | Diverifikasi di test P13                   |
| TC-33 | `DELETE /api/mahasiswa/:id` | Role `MAHASISWA` hapus data   | JWT `MAHASISWA`       | `/:id` valid                                       | Client negatif | `403` | `FORBIDDEN`        | -                       | Sama dg header       | `status=403`, `code=FORBIDDEN`                                     | Diverifikasi di test P13                   |
| TC-34 | `DELETE /api/mahasiswa/:id` | Gagal DB saat delete          | DB offline            | `/:id` valid                                       | Server/DB      | `500` | `INTERNAL`         | Tidak bocor stack       | Sama dg header       | `status=500`, `code=INTERNAL`                                      | Skenario terdokumentasi                    |

---

## 3. Koleksi Postman & Newman

File tersedia di folder [`postman/`](./postman/):

- `mahasiswa.postman_collection.json`
- `mahasiswa.postman_environment.json`

### Urutan Menjalankan

1. Jalankan server mini project P12 (mis. `PORT=3012 npm start` pada `Pertemuan-12/Tugas-Ketahanan-Operasional/`).
2. Import kedua file JSON ke Postman **atau** jalankan dengan Newman:
   ```powershell
   npx --yes newman@6.2.3 run postman/mahasiswa.postman_collection.json -e postman/mahasiswa.postman_environment.json
   ```
3. Script pre-request/test otomatis menyimpan `adminToken`, `mhsToken`, dan `mahasiswaId` dari response login/create. Tidak ada credential asli produksi yang disimpan.
4. Skenario kegagalan DB/server (`500`) **tidak** dipaksa lewat Postman karena tidak aman merusak database; pengujian `500` diverifikasi terpisah di test suite otomatis.

_Status Newman:_ **Berhasil dijalankan** terhadap server P12 dengan database SQLite sementara yang terisolasi (`9` request, `9` test-script, **`21` assertion PASS, `0` FAIL**, duration `919ms`, exit code **`0`**). Database development P12 (`prisma/dev.db`) tidak berubah (terverifikasi SHA-256 identik).
