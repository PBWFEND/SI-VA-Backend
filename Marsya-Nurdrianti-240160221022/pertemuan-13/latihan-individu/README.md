# LATIHAN INDIVIDU — PERTEMUAN 13
## Pengujian Endpoint Buku dan Konsistensi Test

### Identitas Mahasiswa
- **Nama:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Lokasi:** `Marsya-Nurdrianti-240160221022/pertemuan-13/latihan-individu/`

---

## 1. Struktur File

Implementasi dibuat mandiri menggunakan Node.js built-in (`node:http`, `node:test`, `node:assert/strict`) dengan penyimpanan in-memory `Map`, tanpa dependency eksternal sehingga tidak memengaruhi domain utama **Sistem Informasi Absensi Mahasiswa** di `pertemuan-12/tugas/`.

```text
latihan-individu/
├── package.json
├── README.md
├── src/
│   ├── errors/app-error.ts
│   ├── data/buku.store.ts
│   ├── controllers/buku.controller.ts
│   ├── routes/buku.routes.ts
│   └── server.ts
└── test-latihan-13.ts
```

## 2. Endpoint dan Skenario

| Method & Endpoint | Perilaku |
|---|---|
| `GET /health` | Status kesehatan server (`200 OK`) |
| `GET /api/buku?judul=` | Filter judul *case-insensitive* (`200 OK`) |
| `GET /api/buku/:id` | Detail buku (`200 OK`, `400 VALIDATION_ERROR`, `404 NOT_FOUND`) |
| `POST /api/buku` | Tambah buku: judul wajib & maks 100 karakter (`400` untuk 101 karakter), stok `>= 0` (`400` untuk negatif), duplikat judul (`409 CONFLICT`) |
| `DELETE /api/buku/:id` | Hapus buku: `204 No Content` tanpa body, `404 NOT_FOUND`, `400 VALIDATION_ERROR` |

Seluruh response error menyertakan `success: false`, `code`, `message`, dan `requestId` (serta header `X-Request-Id`).

## 3. Cara Menjalankan

Dari folder `Marsya-Nurdrianti-240160221022/pertemuan-13/latihan-individu/`:

```powershell
# Menjalankan test suite secara mandiri (server port 0 otomatis)
npm test

# Menjalankan server secara manual (default port 3000)
npm start
```

## 4. Hasil Pengujian Aktual (`npm test` Dua Kali)

Dijalankan pada `2026-12-29` dengan Node.js `v24.15.0`:

### Eksekusi 1
```text
> latihan-individu-pertemuan-13@1.0.0 test
> node --experimental-strip-types --test test-latihan-13.ts

▶ Latihan Individu Pertemuan 13 — API Buku
  ✔ 1. DELETE buku yang tersedia menghasilkan 204 tanpa body (2.9586ms)
  ✔ 2. DELETE ID yang tidak tersedia menghasilkan 404 NOT_FOUND dan requestId (3.1049ms)
  ✔ 2b. DELETE ID tidak valid menghasilkan 400 VALIDATION_ERROR (2.0973ms)
  ✔ 3. Filter judul tidak membedakan huruf besar dan kecil (4.3919ms)
  ✔ 4. Conflict diperiksa menggunakan code CONFLICT, bukan teks message (2.3137ms)
  ✔ 5. Judul sepanjang 101 karakter ditolak dengan 400 VALIDATION_ERROR (2.0431ms)
  ✔ 6. Regresi aturan stok: stok 0 diterima dan stok negatif ditolak (3.3741ms)
✔ Latihan Individu Pertemuan 13 — API Buku (66.4701ms)
ℹ tests 7
ℹ suites 1
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 376.8149
```

### Eksekusi 2
```text
> latihan-individu-pertemuan-13@1.0.0 test
> node --experimental-strip-types --test test-latihan-13.ts

▶ Latihan Individu Pertemuan 13 — API Buku
  ✔ 1. DELETE buku yang tersedia menghasilkan 204 tanpa body (2.5283ms)
  ✔ 2. DELETE ID yang tidak tersedia menghasilkan 404 NOT_FOUND dan requestId (2.8789ms)
  ✔ 2b. DELETE ID tidak valid menghasilkan 400 VALIDATION_ERROR (3.7338ms)
  ✔ 3. Filter judul tidak membedakan huruf besar dan kecil (4.9902ms)
  ✔ 4. Conflict diperiksa menggunakan code CONFLICT, bukan teks message (2.7192ms)
  ✔ 5. Judul sepanjang 101 karakter ditolak dengan 400 VALIDATION_ERROR (1.6154ms)
  ✔ 6. Regresi aturan stok: stok 0 diterima dan stok negatif ditolak (2.5241ms)
✔ Latihan Individu Pertemuan 13 — API Buku (64.2786ms)
ℹ tests 7
ℹ suites 1
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 402.2803
```

## 5. Kesimpulan

Implementasi backend mandiri dan pengujian otomatis untuk seluruh skenario Latihan Individu Pertemuan 13 tersedia, bersih tanpa data tersisa, dan lulus konsisten **7/7** pada dua eksekusi berturut-turut.
