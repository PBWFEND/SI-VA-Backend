# Pertemuan 12 – LATIHAN INDIVIDU
## Ketahanan Operasional API

**Nama:** Resa Khoerunnisa  
**NIM:** 240160221038  
**Program Studi:** Sistem Informasi  
**Project:** Baloh Kopi Adhikari

---

## 1. Deskripsi

Latihan individu Pertemuan 12 membahas penerapan ketahanan operasional API menggunakan Express.js dan TypeScript. Pada latihan ini, API dikembangkan dengan menambahkan pengelolaan kesalahan, pencatatan aktivitas aplikasi, perlindungan data sensitif, validasi konfigurasi, serta penanganan proses server.

## 2. Tujuan

Tujuan dari latihan ini adalah:
1. Menerapkan penanganan error secara terpusat menggunakan AppError.
2. Membuat kode error yang konsisten.
3. Menerapkan structured logging dengan beberapa tingkatan log.
4. Melindungi data sensitif menggunakan redaction.
5. Menambahkan Request ID dan pencatatan durasi request.
6. Melakukan validasi konfigurasi environment.
7. Menerapkan graceful shutdown dan penanganan error proses.

## 3. Struktur File

File utama yang digunakan dalam latihan ini terdiri dari:

| No. | Nama File | Keterangan |
|---|---|---|
| 1 | `latihan.ts` | Berisi implementasi API dan fitur ketahanan operasional. |
| 2 | `test-latihan.ts` | Berisi kode untuk menguji endpoint dan fitur API. |

## 4. Implementasi

Beberapa fitur yang diterapkan dalam latihan ini meliputi:

**a. AppError dan Centralized Error Handler**

Digunakan untuk menangani kesalahan secara terpusat dengan kode error seperti `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `FORBIDDEN`, dan `INTERNAL`.

**b. Structured Logger**

Digunakan untuk mencatat aktivitas aplikasi berdasarkan tingkatan `debug`, `info`, `warn`, dan `error`.

**c. Redaction Data Sensitif**

Digunakan untuk menyamarkan informasi sensitif seperti password, token, dan authorization menjadi `[REDACTED]`.

**d. Request ID dan Durasi Request**

Digunakan untuk memberikan identitas unik pada setiap request serta mencatat waktu yang dibutuhkan untuk menyelesaikan request.

**e. Validasi Environment**

Digunakan untuk memastikan konfigurasi aplikasi, seperti PORT dan LOG_LEVEL, memiliki nilai yang sesuai sebelum server