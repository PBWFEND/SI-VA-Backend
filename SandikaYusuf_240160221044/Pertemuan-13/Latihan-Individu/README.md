# LATIHAN INDIVIDU — PERTEMUAN 13 (API BUKU)
## TESTING REST API DENGAN `node:test` DAN `node:assert/strict`

- **Nama:** Sandika Yusuf Permana
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Domain:** API Buku *(terisolasi dari mini project kelompok Manajemen Data Mahasiswa)*

---

## Cara Menjalankan

```powershell
npm install
npm test
npm run typecheck
```

---

## Ringkasan 6 Latihan Resmi

### 1. Endpoint `DELETE /api/buku/:id`
- Implementasi di `src/service/buku.service.ts` (`hapusBuku`), `src/controller/buku.controller.ts` (`deleteHapus`), dan `src/routes/buku.routes.ts`.
- Data ada → HTTP **`204`** tanpa body (`res.text === ""`), kemudian `GET /api/buku/1` mengembalikan `404`.
- Data tidak ada (`id=999`) → HTTP **`404`**, `code: "NOT_FOUND"`.

### 2. Filter Judul Case-Insensitive
- Test `GET /api/buku?judul=...` menguji `Clean Code`, `clean code`, dan `CLEAN CODE`.
- Ketiganya mengembalikan tepat 1 buku (`Clean Code`).

### 3. Stabilitas Error Code
- **Pesan `conflictError` sebelum:** `"Data sudah ada"` (default kode referensi).
- **Pesan `conflictError` sesudah:** `"Entri buku duplikat terdeteksi pada katalog"` (`src/errors/app-error.ts`).
- Test `menolak duplikat dengan 409 dan code CONFLICT` tetap **PASS** karena assertion memeriksa `isi.code === "CONFLICT"`, bukan teks `message`.

### 4. Batas Panjang Judul (101 Karakter)
- Diuji di unit test (`validasi.test.ts`) dan integration test (`buku.test.ts`).
- Input `"A".repeat(101)` ditolak dengan HTTP **`400`**, `code: "VALIDATION_ERROR"`, dan `details: ["judul maksimal 100 karakter"]`.

### 5. Pembuktian Regresi (`stok >= 0` → `stok > 0` → dipulihkan)
- **Sebelum/Sesudah (`stok >= 0`):** lulus.
- **Saat diubah sementara ke `stok > 0` (exit code `1`):**
  - `tests`: **14**, `pass`: **12**, `fail`: **2**
  - Gagal tepat pada:
    - `tests/integration/buku.test.ts` — `menerima pembuatan buku dengan stok 0` (`AssertionError: 400 !== 201`)
    - `tests/unit/validasi.test.ts` — `menerima stok bernilai 0` (`AppError VALIDATION_ERROR: stok harus berupa bilangan bulat non-negatif`)
- **Setelah dikembalikan ke `stok >= 0` (exit code `0`):** `14 pass, 0 fail`.

### 6. Konsistensi Dua Eksekusi `npm test`

| Eksekusi | Tests | Suites | Pass | Fail | Duration | Exit Code |
|---|---:|---:|---:|---:|---:|---:|
| Run 1 | 14 | 6 | 14 | 0 | 467.86 ms | `0` |
| Run 2 | 14 | 6 | 14 | 0 | 456.66 ms | `0` |

Typecheck (`npm run typecheck`): **exit code `0` (0 error)**.

---

## Struktur File
- `package.json`, `tsconfig.json`, `.gitignore`
- `app.ts`, `server.ts`
- `src/errors/{app-error.ts, error-handler.ts}`
- `src/middleware/{request-context.middleware.ts, not-found.middleware.ts}`
- `src/validation/buku.validation.ts`
- `src/service/buku.service.ts`
- `src/controller/buku.controller.ts`
- `src/routes/buku.routes.ts`
- `tests/helpers.ts`, `tests/unit/validasi.test.ts`, `tests/integration/buku.test.ts`
