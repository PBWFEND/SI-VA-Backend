# Tugas Test Suite Endpoint Utama — Pertemuan 13

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## 1. Cara Menjalankan Test

```powershell
npm install
npm test
```

## 2. Cakupan Pengujian Endpoint Utama

Test suite mencakup **4 endpoint utama** (melebihi syarat minimum 3 endpoint), masing-masing dengan minimal **1 kasus positif** dan **2 kasus negatif**:

| Endpoint | Kasus Positif | Kasus Negatif | Status |
| :--- | :--- | :--- | :---: |
| **`POST /api/buku`** | • Membuat buku dan mengembalikan `201` | • Menolak judul & penulis duplikat (`409 CONFLICT`)<br>• Mengembalikan `400` dan `details` untuk body tidak valid<br>• Mengembalikan `400` untuk JSON rusak<br>• Menolak judul 101 karakter (`400`) | Lulus |
| **`GET /api/buku`** | • Mengembalikan daftar kosong pada keadaan awal<br>• Menyaring daftar berdasarkan `minStok`<br>• Menyaring daftar berdasarkan `judul` (*case-insensitive*) | • Menolak `minStok` bukan bilangan (`400`)<br>• Menolak filter `judul` lebih dari 100 karakter (`400`) | Lulus |
| **`GET /api/buku/:id`** | • Mengembalikan detail buku yang dibuat (`200`) | • Mengembalikan `404` untuk `id` tidak ada<br>• Mengembalikan `400` untuk `id` bukan bilangan | Lulus |
| **`DELETE /api/buku/:id`** | • Menghapus buku yang ada (`204`) | • Mengembalikan `404` untuk `id` tidak ada<br>• Mengembalikan `400` untuk `id` bukan bilangan | Lulus |

## 3. Pengujian Kontrak Response Error

Seluruh kegagalan dipetakan oleh error handler terpusat (`src/errors/error-handler.ts`) sehingga response selalu memiliki struktur konsisten:

- `success`: `false`
- `code`: `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, atau `INTERNAL`
- `message`: pesan error yang jelas
- `requestId`: pengenal unik setiap request

Kontrak ini diuji pada `GET /tidak-ada` (`404` dengan bentuk error seragam) serta pada seluruh kasus negatif di `tests/integration/buku.test.ts` yang memeriksa `isi.code`.

## 4. Pengujian Berulang (Idempoten & Deterministik)

Setiap test selalu dimulai dari state bersih karena `beforeEach` memanggil fungsi reset toko (`Map`) dan server dijalankan di port sementara (`port 0`).

Perbandingan hasil dari dua eksekusi `npm test` berturut-turut:

| Metrik | Eksekusi 1 | Eksekusi 2 |
| :--- | :---: | :---: |
| `tests` | `27` | `27` |
| `suites` | `8` | `8` |
| `pass` | `27` | `27` |
| `fail` | `0` | `0` |
| `cancelled` / `skipped` / `todo` | `0` | `0` |
| `duration_ms` | `867.234 ms` | `864.3529 ms` |

## 5. Dokumentasi Screenshot


### Eksekusi 1 (`npm test` — `tests 27, pass 27, fail 0`)
![Hasil npm test Eksekusi 1](screenshot/test1.png)

### Eksekusi 2 (`npm test` — `tests 27, pass 27, fail 0`)
![Hasil npm test Eksekusi 2](screenshot/test2.png)