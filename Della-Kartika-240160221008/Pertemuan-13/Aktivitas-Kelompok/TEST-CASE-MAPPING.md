# TEST CASE MAPPING — AKTIVITAS KELOMPOK PERTEMUAN 13
## Testing REST API (Kelompok 1 — Sistem Informasi Absensi)

- **Kelompok:** Kelompok 1
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Berbasis Web (PBW) Backend
- **Anggota Kelompok:**
  1. Della Kartika
  2. Nadya Zahra Aulia
  3. Rico Muhammad F
  4. Nabilla Natasya Putri

---

## 1. Tujuan Aktivitas

Menyusun peta kasus uji (*Test Case Mapping*) yang terstruktur untuk seluruh endpoint pada API Absensi Mahasiswa agar setiap jalur sukses, kegagalan sisi client, kegagalan server/database, serta kontrak respons (`status`, `success`, `code`, `message`, `details`, `requestId`) dapat diverifikasi secara mandiri dan deterministik.

---

## 2. Daftar Endpoint Project

Berdasarkan pemeriksaan kode `src/app.ts` dan `src/routes/absensiRoutes.ts`:
1. `GET /health` — Operational health check
2. `GET /api/absensi` *(serta alias `GET /absensi`)* — Mengambil daftar absensi + filter opsional `?status=` & `?search=`
3. `GET /api/absensi/:id` *(serta alias `GET /absensi/:id`)* — Mengambil detail absensi berdasarkan ID
4. `POST /api/absensi` *(serta alias `POST /absensi`)* — Menambahkan data absensi baru
5. `PATCH /api/absensi/:id` *(serta alias `PATCH /absensi/:id`)* — Memperbarui sebagian data absensi
6. `DELETE /api/absensi/:id` *(serta alias `DELETE /absensi/:id`)* — Menghapus data absensi berdasarkan ID

---

## 3. Peta Kasus Uji (Test Case Mapping)

| No | Endpoint | Skenario | Jenis Pengujian | Input | Expected Status | Expected Code | Assertion |
|---:|---|---|---|---|---:|---|---|
| 1 | `GET /api/absensi` | Ambil semua data absensi dan filter case-insensitive | Positif | Query kosong atau `?search=praktikum` & `?search=PRAKTIKUM` | 200 | `-` (`success: true`) | `res.status === 200`, `body.success === true`, `Array.isArray(body.data)`, hasil `praktikum` sama dengan `PRAKTIKUM`, header `X-Request-Id` UUID |
| 2 | `GET /api/absensi` | Filter `status` tidak valid | Negatif (Client) | `?status=Libur` | 400 | `VALIDATION_ERROR` | `res.status === 400`, `body.success === false`, `body.code === "VALIDATION_ERROR"`, `body.requestId === header X-Request-Id` |
| 3 | `GET /api/absensi` | Parameter `search` melebihi 100 karakter | Negatif (Client) | `?search=<101 karakter>` | 400 | `VALIDATION_ERROR` | `res.status === 400`, `body.code === "VALIDATION_ERROR"`, `body.details.field === "search"` |
| 4 | `GET /api/absensi` | Kegagalan koneksi/query SQLite internal | Kegagalan Server/DB | Simulasi exception internal non-operasional pada route/service | 500 | `INTERNAL_SERVER_ERROR` | `res.status === 500`, `body.code === "INTERNAL_SERVER_ERROR"`, pesan aman tanpa stack trace pada mode production |
| 5 | `GET /api/absensi/:id` | Ambil detail absensi dengan ID valid | Positif | Parameter `:id = 1` | 200 | `-` (`success: true`) | `res.status === 200`, `body.success === true`, `body.data.id === 1`, objek `anggota` ikut termuat |
| 6 | `GET /api/absensi/:id` | Data absensi tidak ditemukan | Negatif (Client) | Parameter `:id = 9999` | 404 | `NOT_FOUND` | `res.status === 404`, `body.success === false`, `body.code === "NOT_FOUND"`, `body.details.id === 9999`, `body.requestId === header` |
| 7 | `GET /api/absensi/:id` | Format parameter ID tidak valid | Negatif (Client) | Parameter `:id = "bukan-angka"` atau `"0"` | 400 | `VALIDATION_ERROR` | `res.status === 400`, `body.success === false`, `body.code === "VALIDATION_ERROR"` |
| 8 | `GET /api/absensi/:id` | Error database internal saat lookup | Kegagalan Server/DB | Error koneksi/Prisma non-operasional | 500 | `INTERNAL_SERVER_ERROR` | `res.status === 500`, `body.code === "INTERNAL_SERVER_ERROR"`, tidak membocorkan query SQL |
| 9 | `POST /api/absensi` | Tambah absensi baru dengan payload valid | Positif | `{ anggotaId: 1, tanggal: "2026-12-08T00:00:00.000Z", status: "Hadir", keterangan: "..." }` | 201 | `-` (`success: true`) | `res.status === 201`, `body.success === true`, `body.data.id > 0`, data tersimpan saat dicek ulang via `GET` |
| 10 | `POST /api/absensi` | Status tidak valid / keterangan 101 karakter | Negatif (Client) | `status: "Bolos"` atau `keterangan: <101 karakter>` | 400 | `VALIDATION_ERROR` | `res.status === 400`, `body.success === false`, `body.code === "VALIDATION_ERROR"`, `body.details` sesuai field |
| 11 | `POST /api/absensi` | `anggotaId` belum terdaftar (Prisma P2003) / JSON rusak | Negatif (Client) | `anggotaId: 99999` atau `{ json-rusak` | 400 | `VALIDATION_ERROR` | `res.status === 400`, `body.code === "VALIDATION_ERROR"`, detail foreign key SQL tidak bocor |
| 12 | `POST /api/absensi` | Pelanggaran unique constraint (Prisma P2002) atau gagal tulis DB | Kegagalan Server/DB | Simulasi `P2002` / error tulis SQLite | 409 / 500 | `CONFLICT` / `INTERNAL_SERVER_ERROR` | `P2002` -> `409 CONFLICT`; error server tak terduga -> `500 INTERNAL_SERVER_ERROR` |
| 13 | `PATCH /api/absensi/:id` | Pembaruan sebagian field absensi | Positif | `:id = 1`, `{ status: "Sakit", keterangan: "Sakit demam" }` | 200 | `-` (`success: true`) | `res.status === 200`, `body.success === true`, `body.data.status === "Sakit"` |
| 14 | `PATCH /api/absensi/:id` | Update ID yang tidak ada (Prisma P2025) | Negatif (Client) | `:id = 9999`, `{ status: "Hadir" }` | 404 | `NOT_FOUND` | `res.status === 404`, `body.success === false`, `body.code === "NOT_FOUND"` |
| 15 | `PATCH /api/absensi/:id` | Request body kosong `{}` atau keterangan 101 karakter | Negatif (Client) | `:id = 1`, `{}` atau `{ keterangan: <101 karakter> }` | 400 | `VALIDATION_ERROR` | `res.status === 400`, `body.code === "VALIDATION_ERROR"` |
| 16 | `PATCH /api/absensi/:id` | Kegagalan transaksi DB saat update | Kegagalan Server/DB | Error koneksi/internal DB saat update | 500 | `INTERNAL_SERVER_ERROR` | `res.status === 500`, `body.code === "INTERNAL_SERVER_ERROR"` |
| 17 | `DELETE /api/absensi/:id` | Hapus data absensi yang tersedia | Positif | `:id = 1` | 204 | `-` (tanpa body) | `res.status === 204`, `body === ""` (kosong), header `X-Request-Id` ada, `GET /api/absensi/1` mengembalikan `404` |
| 18 | `DELETE /api/absensi/:id` | Hapus ID yang tidak ditemukan (Prisma P2025) | Negatif (Client) | `:id = 9999` | 404 | `NOT_FOUND` | `res.status === 404`, `body.success === false`, `body.code === "NOT_FOUND"` |
| 19 | `DELETE /api/absensi/:id` | Parameter ID nol atau bukan bilangan bulat positif | Negatif (Client) | `:id = 0` atau `:id = "abc"` | 400 | `VALIDATION_ERROR` | `res.status === 400`, `body.code === "VALIDATION_ERROR"` |
| 20 | `DELETE /api/absensi/:id` | Kegagalan DB lock/I/O saat menghapus record | Kegagalan Server/DB | Error koneksi/I/O internal DB | 500 | `INTERNAL_SERVER_ERROR` | `res.status === 500`, `body.code === "INTERNAL_SERVER_ERROR"` |

> **Catatan Keterbatasan Endpoint pada Kondisi Tertentu:**
> - Pada `POST /api/absensi`, tabel `absensi` tidak memiliki constraint `@unique` (aturan unik pada skema Prisma hanya ada pada `Anggota.nim`), sehingga pengujian `P2002 -> 409 CONFLICT` dilakukan melalui pemetaan error Prisma pada lapisan integration test terisolasi terhadap model `Anggota`.

---

## 4. Pemeriksaan Kontrak Response

Setiap kasus uji memeriksa elemen kontrak berikut sesuai implementasi backend:
1. **HTTP Status Code:** `200`, `201`, `204`, `400`, `404`, `409`, `500`.
2. **Properti `success`:** `true` untuk 200/201, `false` untuk seluruh response error (kecuali `204 No Content` yang tanpa body).
3. **Properti `code`:** `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `INTERNAL_SERVER_ERROR` (pada response error).
4. **Properti `message` & `details`:** Pesan aman yang informatif, serta `details` terstruktur saat validasi atau `NOT_FOUND` oleh service.
5. **Korelasi Request ID:** Header `X-Request-Id` (UUID v4) pada setiap respons, serta kecocokan `body.requestId === header X-Request-Id` pada respons error.

---

## 5. Checklist Peer Review Kasus Uji

| No | Pertanyaan Evaluasi | Status Evaluasi Mandiri / Sebelum Peer Review Eksternal |
|---:|---|---|
| 1 | Apakah setiap kasus dapat dijalankan sendiri? | Ya. Setiap test menyiapkan state awal melalui `beforeEach(resetTestDatabase)` pada `test.db`. |
| 2 | Apakah test tidak bergantung pada test sebelumnya? | Ya. Test CRUD (`POST`, `PATCH`, `DELETE`) menggunakan ID deterministik dari seed awal dan tidak mengandalkan sisa test lain. |
| 3 | Apakah status HTTP sudah sesuai? | Ya (`200`, `201`, `204`, `400`, `404`, `409`, `500`). |
| 4 | Apakah assertion sudah benar? | Ya. Menggunakan `node:assert/strict` (`equal`, `deepEqual`, `match`, `ok`, `throws`) dan `pm.test()` pada Postman. |
| 5 | Apakah kasus negatif sudah mencakup kesalahan yang relevan? | Ya. Setiap endpoint utama memiliki minimal 2 kasus negatif sisi client dan pemetaan kegagalan DB/server. |

*(Catatan: Penilaian peer review silang antar-kelompok belum dilakukan secara formal di luar pemeriksaan mandiri di atas, sehingga tidak dibuat skor/catatan penilaian fiktif.)*

---

## 6. Kesimpulan

Pemetaan kasus uji (*Test Case Mapping*) untuk 6 endpoint API Absensi menghasilkan 20 skenario uji terstruktur yang memisahkan jalur positif, negatif sisi client, dan kegagalan server/database. Seluruh skenario ini selaras dengan kontrak response Pertemuan 12 dan menjadi dasar langsung bagi test suite otomatis (`node:test`) maupun koleksi Postman kelompok.
