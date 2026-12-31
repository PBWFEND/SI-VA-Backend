# Latihan Individu — Pertemuan 14
## Dokumentasi API dan Integrasi Client

**Nama Mahasiswa:** Khoirunnisa Sholeha  
**NIM:** 240160221018  
**Kelas:** SI-VA  
**Studi Kasus:** Sistem Informasi Absensi Organisasi

---

## 1. Tujuan Latihan

Menambahkan field domain opsional (`keterangan`) ke skema OpenAPI & validasi, menyelaraskan dokumentasi status `429 Too Many Requests` terhadap middleware rate limiter aktual pada seluruh endpoint, memverifikasi penerimaan `code: "INTERNAL"` pada `ResponsError`, membuktikan bahaya ketidaksesuaian `maxLength` antara dokumen dan validator server, serta membandingkan dua kali eksekusi `npm run client`.

---

## 2. Ringkasan Instruksi Asli Dosen (`14-Pertemuan-14.md` Bagian 19)

1. Tambahkan field opsional baru pada skema dan validasi/contohnya.
2. Tambahkan status `429` pada endpoint OpenAPI sesuai kebijakan rate limiting yang diterapkan.
3. Ubah contoh `ResponsError` menjadi `INTERNAL`, jalankan unit test dan amati skema masih menerimanya.
4. Ubah `maxLength` pada dokumen menjadi `50`, buktikan test contoh tetap lulus, dan jelaskan mengapa kondisi tersebut berbahaya.
5. Jalankan `npm run client` dua kali berturut-turut dan bandingkan keluaran yang dihasilkan.
6. Tambahkan endpoint `DELETE /:id` pada dokumen OpenAPI beserta status `204` dan `404`.
7. *(Pendukung)* Jawab Kuis Formatif Bagian 21.

---

## 3. Implementasi yang Dilakukan

- **Field Opsional (`keterangan`) & Endpoint `DELETE` (`204`/`404`):** `Absensi`, `AbsensiBaru`, `AbsensiUpdate`, `DELETE /anggota/{id}`, dan `DELETE /absensi/{id}` (`204` & `404`) tercantum lengkap pada `src/docs/openapi.ts`.
- **Keselarasan Kebijakan `429` OpenAPI vs Middleware:** Karena `app.ts` memasang `buatPembatasiGlobal()` sebelum seluruh router (ditambah `buatPembatasiAuth()` pada `/auth/register` & `/auth/login`), setiap endpoint dapat mengembalikan `429`. Respons `"429": err429` telah ditambahkan ke seluruh operasi di `src/docs/openapi.ts` serta komponen `ErrorTooManyRequests`.
- **Verifikasi `ResponsError` `code: "INTERNAL"`:** Menambahkan assertion permanen pada `tests/unit/security-and-docs.test.ts` yang memverifikasi `ResponsError` menerima `"INTERNAL"`, plus eksperimen sementara `contohError.code = "INTERNAL"` yang dipulihkan kembali.

---

## 4. Lokasi File Implementasi

- Dokumen Kontrak OpenAPI 3.1: [openapi.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-14/Tugas-Dokumentasi-Api/src/docs/openapi.ts)
- Pemeriksa Skema: [skema.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-14/Tugas-Dokumentasi-Api/src/docs/skema.ts)
- Contract-Based Client: [client.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-14/Tugas-Dokumentasi-Api/client.ts)
- Unit Test Dokumen & Skema: [security-and-docs.test.ts](file:///d:/Khoirunnisa/SI-VA-Backend/KhoirunnisaSholeha_240160221018/Pertemuan-14/Tugas-Dokumentasi-Api/tests/unit/security-and-docs.test.ts)

---

## 5. Cara Menjalankan Pengujian

```powershell
cd D:\Khoirunnisa\SI-VA-Backend\KhoirunnisaSholeha_240160221018\Pertemuan-14\Tugas-Dokumentasi-Api
npm run typecheck
npm test
# Jalankan server pada terminal pertama (npm start), lalu pada terminal lain:
$env:API_BASE_URL="http://127.0.0.1:3014"
npm run client
npm run client
```

---

## 6. Bukti Output Aktual & Eksperimen Terisolasi

### A. Eksperimen 1 — Mengubah `contohError.code` Menjadi `"INTERNAL"`
Ketika `contohError.code` di `src/docs/openapi.ts` diubah sementara menjadi `"INTERNAL"`, unit test skema tetap menerima karena `INTERNAL` termasuk `enum` pada `ResponsError.properties.code`:

```text
✔ kontrak OpenAPI 3.1 (116.775ms)
ℹ tests 6
ℹ suites 5
ℹ pass 6
ℹ fail 0
exp_internal_exit=0
```

### B. Eksperimen 2 — Mengubah `maxLength` `nama` di Dokumen Menjadi `50` Sementara
Ketika `maxLength: 100` pada `AnggotaBaru.nama` diubah sementara menjadi `maxLength: 50` (tanpa mengubah validator `anggota.validation.ts`), unit test tetap lulus (`exit code 0`):

```text
✔ kontrak OpenAPI 3.1 (5.0577ms)
ℹ tests 6
ℹ suites 5
ℹ pass 6
ℹ fail 0
exp_max50_exit=0
```

**Penjelasan bahayanya:** Test contoh skema (`"Khoirunnisa Sholeha"`, 11 karakter) masih lolos batas `50`, sehingga ketidaksinkronan antara OpenAPI (`maxLength: 50`) dan backend (`maxLength: 100`) tersembunyi. Client akan menolak input valid 70 karakter di sisi frontend padahal server mengizinkan — atau sebaliknya jika dokumen lebih longgar (`maxLength: 150`) daripada server (`100`), client menerima error `400 VALIDATION_ERROR` mendadak di production. Setelah eksperimen dicatat, nilai `maxLength: 100` langsung dipulihkan.

### C. Verifikasi Final `npm run typecheck` & `npm test`

```text
> npm run typecheck -> typecheck_exit=0
> npm test -> 21 tests, 10 suites, 21 pass, 0 fail (test_exit=0)
```

### D. Perbandingan Dua Kali Eksekusi `npm run client` Beruntun

| Langkah | Output Run 1 (`PORT=3014`) | Output Run 2 (`PORT=3014`) |
|:--|:--|:--|
| 1 | `[client] OK GET /api/health -> 200` | `[client] OK GET /api/health -> 200` |
| 2 | `[client] OK GET /openapi.json -> OpenAPI 3.1.0` | `[client] OK GET /openapi.json -> OpenAPI 3.1.0` |
| 3 | `[client] OK GET /anggota tanpa token -> 401` | `[client] OK GET /anggota tanpa token -> 401` |
| 4 | `[client] OK POST /auth/register -> 201` *(email unik timestamp)* | `[client] OK POST /auth/register -> 201` *(email unik timestamp)* |
| 5 | `[client] OK POST /auth/login -> 200` | `[client] OK POST /auth/login -> 200` |
| 6 | `[client] OK GET /anggota (dengan token) -> 200` | `[client] OK GET /anggota (dengan token) -> 200` |
| 7 | `[client] OK GET /absensi/rekap (dengan token) -> 200` | `[client] OK GET /absensi/rekap (dengan token) -> 200` |
| Exit Code | `client_run1_exit=0` | `client_run2_exit=0` |

Kedua run berhasil idempoten tanpa konflik `409` karena `client.ts` memakai `emailUnik` berbasis `Date.now()`.

---

## 7. Kesimpulan

Seluruh poin Latihan Individu Pertemuan 14 (field opsional `keterangan`, keselarasan `429` OpenAPI dengan rate limiter aktual, `DELETE 204`/`404`, eksperimen `INTERNAL` dan `maxLength: 50`, serta perbandingan 2x `npm run client`) telah diuji dan dipulihkan sesuai kode final.  
**Status Latihan Individu Pertemuan 14:** **PASS**.

---

## Lampiran: Jawaban Kuis Formatif

1. **Dokumentasi deskriptif vs kontrak API:** Dokumentasi deskriptif hanya bacaan manusia; kontrak API (OpenAPI 3.1) dapat dibaca mesin untuk validasi skema dan pengujian otomatis client.
2. **Fungsi `components`:** Menyimpan skema, response, header, dan security scheme agar dapat dipakai ulang lewat `$ref`.
3. **Parameter query bertipe `string`:** Protokol HTTP selalu mengirim query parameter sebagai teks sebelum divalidasi dan dikonversi oleh server.
4. **Manfaat `$ref`:** Menghindari duplikasi definisi skema di banyak endpoint.
5. **Mengapa `code` lebih stabil daripada `message`:** `code` adalah enum tetap kontrak mesin; `message` bersifat informatif bagi manusia.
6. **Tujuan test unit contoh skema:** Memastikan seluruh `$ref` valid dan setiap `example` memenuhi skema komponennya.
7. **Pemetaan `/anggota/AGT001` → `/anggota/{id}`:** Kunci path OpenAPI menggunakan placeholder parameter `{id}`, bukan ID konkret.
8. **Akibat beda versi dokumen vs implementasi:** Client gagal mengurai response atau mengalami penolakan `400` tak terduga.
