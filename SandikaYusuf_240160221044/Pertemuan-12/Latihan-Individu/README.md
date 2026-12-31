# LATIHAN INDIVIDU — PERTEMUAN 12
## Ketahanan Operasional: AppError, Logging Terstruktur, Redaksi, dan Validasi Environment

- **Nama:** Sandika Yusuf Permana
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **File Kode:** [`latihan-12.ts`](./latihan-12.ts) dan [`test-latihan-12.ts`](./test-latihan-12.ts)

> **Catatan isolasi studi kasus:** Latihan 1 menggunakan endpoint contoh `GET /api/buku/:id` dalam berkas terpisah agar tidak mengubah studi kasus utama mini project kelompok (**Sistem Informasi Akademik / Manajemen Data Mahasiswa**).

---

## Cara Menjalankan Pengujian

```powershell
node --experimental-strip-types test-latihan-12.ts
```

---

## Hasil Aktual 6 Latihan Individu

### 1. Endpoint `GET /api/buku/:id` dengan `AppError` `NOT_FOUND`
- `GET /api/buku/1` → HTTP **`200`** (`success: true`, mengembalikan data buku contoh + header `X-Request-Id`).
- `GET /api/buku/999` → HTTP **`404`**, `code: "NOT_FOUND"`, pesan `"Buku dengan ID 999 tidak ditemukan"`, disertai `requestId`.

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Buku dengan ID 999 tidak ditemukan",
  "requestId": "0d43a1e3-5564-4f93-878a-bdda4bcfb156"
}
```

### 2. Kode Error Baru `FORBIDDEN`
Ditambahkan ke tipe `KodeError` beserta helper `forbiddenError(pesan)` yang membuat `AppError(pesan, 403, "FORBIDDEN")` dan dipetakan langsung oleh error handler menjadi HTTP `403`.
- Pengujian `DELETE /api/buku/1` → HTTP **`403`**, `code: "FORBIDDEN"`:

```json
{
  "success": false,
  "code": "FORBIDDEN",
  "message": "Hanya ADMIN yang boleh menghapus data buku latihan",
  "requestId": "7a8847bd-359c-452a-b327-9b3e4596502d"
}
```

### 3. Uji `LOG_LEVEL=warn` Dibandingkan `LOG_LEVEL=debug`
Saat mengirim 4 log (`debug`, `info`, `warn`, `error`):
- `LOG_LEVEL=debug`: **4 baris** tampil (`debug`, `info`, `warn`, `error`).
- `LOG_LEVEL=warn`: **2 baris** tampil (`warn`, `error`).
- **Baris yang hilang pada `LOG_LEVEL=warn`:** level `debug` dan `info` karena bobotnya (`10`, `20`) berada di bawah ambang `warn` (`30`).

### 4. Redaksi Field `password`
Logger memeriksa kunci sensitif (`password`, `katasandi`, `token`, `authorization`, `secret`, `cookie`) secara rekursif (termasuk objek bersarang). Bukti output aktual:

```json
{"waktu":"2026-12-28T05:37:20.736Z","tingkat":"info","pesan":"percobaan login","email":"sandika@example.com","password":"[REDACTED]","nested":{"token":"[REDACTED]","authorization":"[REDACTED]"}}
```

### 5. Mengapa `uncaughtException` Menghentikan Proses, Sedangkan `unhandledRejection` Tidak Selalu?
- **`uncaughtException`**: terjadi ketika exception sinkron/tak tertangani menembus stack utama sehingga *state* memori, koneksi, atau invariant aplikasi bisa sudah rusak dan tidak dapat dipercaya lagi. Melanjutkan proses berisiko menimbulkan korupsi data atau perilaku tak terduga, sehingga proses sebaiknya mencatat log error, menutup koneksi database, lalu berhenti (`process.exit(1)`) agar bisa di-restart bersih oleh process manager.
- **`unhandledRejection`**: umumnya menandakan satu operasi *asynchronous* (Promise) gagal tanpa `.catch()` / `try-catch`. Karena itu tidak selalu merusak keseluruhan state proses seperti exception fatal pada alur utama. Pada latihan/materi ini, `unhandledRejection` dicatat dengan tingkat `error` agar penyebabnya dapat diperbaiki (meski di lingkungan produksi modern sering juga dipadukan dengan kebijakan restart terkendali jika terjadi berulang).

### 6. Contoh Nilai Environment Salah & Pesan Saat Startup
Saat fungsi validasi dijalankan dengan nilai `PORT=abc`:

```text
Input PORT=abc -> Error startup: Konfigurasi PORT harus bilangan bulat positif (1-65535), diterima "abc"
```

Nilai invalid tidak diganti diam-diam dengan nilai cadangan agar salah konfigurasi langsung terdeteksi sebelum server membuka port.
