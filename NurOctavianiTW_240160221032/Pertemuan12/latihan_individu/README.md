# Latihan Individu — Pertemuan 12
## Uji `NOT_FOUND`, Penambahan `FORBIDDEN`, `LOG_LEVEL`, Redaksi Password, dan Penanganan Proses

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Studi Kasus:** Sistem Informasi Perpustakaan

---

## 1. Penambahan Kode Error `FORBIDDEN`

Pada `src/errors/app-error.ts`, kode `FORBIDDEN` ditambahkan ke tipe `KodeError` beserta helper:

```typescript
export const forbiddenError = (
  pesan = "Anda tidak memiliki izin untuk mengakses resource ini"
): AppError => new AppError(pesan, 403, "FORBIDDEN");
```

Middleware `periksaRole` meneruskan `forbiddenError(...)` melalui `next(forbiddenError(...))` sehingga seluruh respons `403` diproses oleh `errorHandler` terpusat dan mengembalikan format JSON seragam lengkap dengan `code: "FORBIDDEN"` dan `requestId`.

---

## 2. Mengapa `uncaughtException` Menghentikan Proses sedangkan `unhandledRejection` Tidak Selalu

- **`uncaughtException`:** Menandakan pengecualian sinkron yang tidak tertangkap di mana pun hingga mencapai *event loop* Node.js. Setelah kondisi ini terjadi, keadaan internal aplikasi (memori, state variabel, lock) tidak lagi dapat dijamin konsisten. Oleh karena itu, praktik aman adalah mencatat log error, menutup server/koneksi database, lalu menghentikan proses (`process.exit(1)`) agar orchestrator dapat menyalakan ulang instance bersih.
- **`unhandledRejection`:** Terjadi ketika sebuah `Promise` ditolak tanpa `.catch()`. Sering kali penolakan tersebut berasal dari satu operasi async yang terisolasi dan belum memengaruhi state global proses secara langsung. Logger mencatat pesan/stack error agar penyebabnya segera terlihat dan diperbaiki, tanpa langsung memutus request sehat lain yang sedang berjalan.

---

## 3. Ringkasan Hasil Pengujian Aktual Latihan (Port `3012`)

| No | Skenario Uji | Hasil Aktual |
| :-: | :--- | :--- |
| 1 | `GET /buku/999` (data tidak ada) & `GET /tidak-ada` | Keduanya menghasilkan `404` dengan `code: "NOT_FOUND"` dan `requestId` yang cocok dengan header `X-Request-Id`. |
| 2 | Akses `POST /buku` memakai token role `anggota` | Menghasilkan `403` dengan `code: "FORBIDDEN"` melalui `errorHandler` terpusat. |
| 3 | Perbandingan `LOG_LEVEL=warn` vs `LOG_LEVEL=debug` | Saat `LOG_LEVEL=warn`, log `debug` dan `info` (seperti `"request selesai"`) **tidak ditulis** ke `stdout`, hanya log `warn`/`error` yang keluar ke `stderr`. Saat `LOG_LEVEL=debug`, seluruh tingkat log (`debug`, `info`, `warn`, `error`) muncul. |
| 4 | Uji redaksi log memuat field `password` dan `token` | Output JSON logger mengganti nilai `password` dan `token` menjadi `"[REDACTED]"`. |
| 5 | Uji environment tidak valid (`PORT=abc`) | Proses berhenti sebelum membuka port dengan pesan: `Konfigurasi environment tidak valid: PORT harus berupa bilangan bulat positif (1-65535), diterima "abc"`. |

> Detail keluaran terminal aktual terdokumentasi di [README.md](../tugas_ketahanan_operasional/README.md).
