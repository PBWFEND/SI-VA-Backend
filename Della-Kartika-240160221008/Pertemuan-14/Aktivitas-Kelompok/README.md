# AKTIVITAS KELOMPOK — PERTEMUAN 14: KONTRAK API OPENAPI 3.1
## Catatan Label: Contoh / Simulasi Pengerjaan Berbasis API Absensi Mahasiswa

> **Catatan Penting (Transparansi):**
> Berkas kontrak OpenAPI, client simulasi, serta catatan evaluasi di folder ini disusun sebagai **contoh/simulasi teknis** berdasarkan mini project **API Sistem Informasi Absensi Mahasiswa** (hasil Pertemuan 13 dan Tugas Individu Pertemuan 14), **bukan** catatan hasil diskusi atau pertukaran peer-review lintas kelompok yang sudah benar-benar berlangsung di kelas.
>
> **Identitas Kelompok (sesuai berkas Kelompok 1 pada Pertemuan 11–13 di repository ini):**
> - Kelompok 1 — Kelas SI-VA
> - Anggota: Della Kartika, Nadya Zahra Aulia, Rico Muhammad F, Nabilla Natasya Putri

---

## 1. Tujuan Aktivitas

Menyusun kontrak OpenAPI 3.1.0 dari daftar endpoint yang telah diuji pada Pertemuan 13, mengelompokkan skema berulang pada `components.schemas` menggunakan `$ref`, menguji penyusunan client sederhana hanya berdasarkan kontrak tersebut, serta mengidentifikasi bagian kontrak yang masih berpotensi menimbulkan tafsiran ganda.

---

## 2. Daftar Endpoint Teridentifikasi (dari Project & Test Suite Pertemuan 13)

| No | Method | Path | Ringkasan | Status Response Terdokumentasi |
|---:|---|---|---|---|
| 1 | `GET` | `/health` | Memeriksa status kesehatan server | `200` |
| 2 | `GET` | `/api/absensi` | Mengambil daftar absensi (opsional `?status`, `?search`) | `200`, `400`, `500` |
| 3 | `POST` | `/api/absensi` | Menambahkan catatan absensi baru | `201`, `400`, `500` |
| 4 | `GET` | `/api/absensi/{id}` | Mengambil detail absensi berdasarkan ID | `200`, `400`, `404`, `500` |
| 5 | `PATCH` | `/api/absensi/{id}` | Memperbarui sebagian data absensi | `200`, `400`, `404`, `500` |
| 6 | `DELETE` | `/api/absensi/{id}` | Menghapus data absensi (No Content) | `204`, `400`, `404`, `500` |

---

## 3. Penyusunan Kontrak & Penggunaan `$ref`

Kontrak lengkap tersimpan pada [openapi-absensi-kelompok.json](openapi-absensi-kelompok.json) dengan komponen berulang:
- **Schemas (`components.schemas`):** `Anggota`, `Absensi` (merujuk `$ref: "#/components/schemas/Anggota"`), `AbsensiBaru`, `AbsensiPerubahan`, `ResponsSehat`, `ResponsDaftarAbsensi` (array `$ref` ke `Absensi`), `ResponsAbsensi` (`data` `$ref` ke `Absensi`), dan `ResponsError`.
- **Responses (`components.responses`):** `ValidasiGagal`, `TidakDitemukan`, dan `KesalahanServer` yang dirujuk ulang oleh endpoint menggunakan `$ref`.

---

## 4. Simulasi Client Sederhana Berbasis Kontrak

File [simulasi-client.ts](simulasi-client.ts) membaca langsung berkas `openapi-absensi-kelompok.json` tanpa mengimpor satu pun kode sumber server, memvalidasi status HTTP dari `paths` kontrak, dan memanggil `/health`, `/api/absensi?status=Hadir`, serta `/api/absensi/999999`.

Cara menjalankan simulasi (saat server `../Tugas-OpenAPI-dan-Client-Absensi` menyala di port `3015`):
```bash
node --experimental-strip-types simulasi-client.ts
```

---

## 5. Evaluasi Kontrak & Potensi Tafsiran Ganda (Simulasi Evaluasi Teknis)

### A. Apakah Client Dapat Dibuat Hanya Berdasarkan Kontrak?
Ya, untuk operasi dasar (`GET`, `POST`, `PATCH`, `DELETE`, serta penanganan error berbasis `code`), client **dapat** dibuat hanya dari `openapi-absensi-kelompok.json` karena seluruh nama field, tipe data, enum status, status HTTP, dan struktur error sudah tercantum eksplisit.

### B. Bagian Dokumentasi yang Masih Dapat Menimbulkan Tafsiran Ganda
1. **Bentuk `details` pada `ResponsError`:**
   Pada implementasi aktual, `details` kadang berupa **string** (misalnya `"Periksa anggotaId, ..."`) dan kadang berupa **object** (misalnya `{ "id": 9999 }` atau `{ "field": "keterangan", "maxLength": 100 }`). Tanpa `oneOf` atau pembakuan satu format, developer frontend harus memeriksa tipe `details` secara defensif (`typeof details === "string"` vs objek).
2. **Format Nilai `tanggal` dan `waktuMasuk`:**
   - Pada request `POST`/`PATCH`, validasi backend menggunakan `Date.parse(tanggal)` yang menerima berbagai format tanggal valid, sedangkan dokumentasi menuliskan `format: "date-time"`. Client dapat mengira hanya ISO-8601 penuh yang diterima, padahal `"2026-12-17"` juga lolos.
   - Field `waktuMasuk` bertipe `["string", "null"]` tanpa aturan format ketat (misal pola `HH:mm` `^\d{2}:\d{2}$`), sehingga client lain bisa mengirim `"08.00"` atau `"pagi"`.
3. **Aturan Bisnis Duplikasi Absensi:**
   Dokumen tidak menjelaskan apakah satu `anggotaId` boleh memiliki lebih dari satu catatan absensi pada tanggal yang sama (tidak ada constraint unik di schema database `absensi`, sehingga saat ini duplikasi diizinkan dan tidak memicu `409 Conflict`).
4. **Endpoint Alias (`/absensi` vs `/api/absensi`):**
   Server masih mendukung prefix lama `/absensi` dari Tugas 5 di samping `/api/absensi`. Kontrak OpenAPI kelompok sengaja menstandarkan `/api/absensi` agar client baru tidak bingung memilih dua path identik.

---

## 6. Kesimpulan Simulasi Aktivitas Kelompok

Penyusunan kontrak OpenAPI 3.1.0 membantu memisahkan tanggung jawab backend dan client serta mengungkap ambiguitas tersembunyi (seperti variasi bentuk `details`, format `waktuMasuk`, dan kebijakan duplikasi absen per hari) sebelum integrasi antar-tim dilakukan.
