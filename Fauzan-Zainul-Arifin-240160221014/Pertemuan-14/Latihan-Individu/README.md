# LATIHAN INDIVIDU — PERTEMUAN 14 (API BUKU)
## DOKUMENTASI OPENAPI 3.1 DAN CLIENT BERBASIS KONTRAK

- **Nama:** Fauzan Zainul Arifin
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Domain:** API Buku *(terisolasi dari mini project kelompok Manajemen Data Mahasiswa)*

---

## Cara Menjalankan

```powershell
npm install
npm test
npm run typecheck

# Demo client (jalankan server di terminal terpisah):
npm start
npm run client
```

---

## Hasil 6 Latihan Resmi

### 1. Field Opsional `penerbit`
- Ditambahkan pada `BukuBaru`, `Buku`, `validasiDataBuku`, contoh dokumen, dan test integrasi (`POST /api/buku` dengan `penerbit: "Prentice Hall"`).
- **Bukti:** unit test `menerima penerbit opsional pada skema dan validasi` dan integration test `POST /api/buku dengan penerbit` **PASS**.

### 2. Status `429` pada `POST /api/buku`
- Dicantumkan pada `dokumenOpenAPI.paths["/api/buku"].post.responses["429"]` dengan keterangan eksplisit sebagai contoh kontrak pembatasan laju (*belum diimplementasikan pada server latihan*).
- **Bukti:** unit test `mencantumkan status 429 pada POST /api/buku` **PASS**.

### 3. Contoh `ResponsError` dengan Kode `INTERNAL`
- `components.schemas.ResponsError.example.code` diubah menjadi `"INTERNAL"`.
- **Bukti:** unit test `menerima contoh ResponsError berkode INTERNAL` **PASS** (skema tetap menerima nilai tersebut karena berada di dalam `enum`).

### 4. `maxLength` Judul `50` pada Dokumen (Ketidaksesuaian Kontrak)
- `maxLength` `judul` pada `BukuBaru` dan `Buku` di `src/docs/openapi.ts` sengaja disetel `50`, sementara validasi backend (`src/validation/buku.validation.ts`) tetap `100`.
- **Bukti:** contoh pendek (`"Clean Code"`) tetap lolos `cocokSkema` (`true`), namun judul 60 karakter lolos validasi backend (`length: 60`) tetapi ditolak oleh skema dokumen (`false`).
- **Mengapa berbahaya:** test contoh saja tidak mendeteksi selisih batas ini; client yang mengandalkan dokumen akan menolak atau memotong input yang sebenarnya diterima server (atau sebaliknya).

### 5. Konsistensi `npm run client` (2x Eksekusi)
Kedua eksekusi terhadap server baru pada port `3014` menghasilkan output **identik 8 baris** (exit code `0`):

```text
1. Kontrak: OpenAPI 3.1.0, 3 path
2. Kesehatan: status 200
3. Buat buku: status 201
4. Daftar buku: status 200
5. Detail buku: status 200
6. Validasi gagal: status 400, skema error sesuai
7. Contoh skema benar: true
8. Contoh skema salah: false
```

### 6. Dokumentasi `DELETE /api/buku/{id}` (`204` dan `404`)
- Dicantumkan di `src/docs/openapi.ts` lengkap dengan parameter `id`, response `204`, dan `404`.
- **Catatan jujur:** endpoint `DELETE` **tidak diimplementasikan** pada server latihan (hanya didokumentasikan sesuai instruksi).
- **Bukti:** unit test `mendokumentasikan DELETE /api/buku/{id} beserta 204 dan 404` **PASS**.

---

## Ringkasan Pengujian
- `npm test`: `8 tests, 2 suites, 8 pass, 0 fail` (exit code `0`).
- `npm run typecheck`: 0 error (exit code `0`).
- `npm run client` (Run 1 & Run 2): identik, exit code `0`.

## Penggunaan AI sebagai Coding Assistant
AI digunakan untuk menyusun proyek latihan Buku terisolasi sesuai referensi resmi P14 dan mendokumentasikan keenam latihan. Seluruh klaim telah diverifikasi dengan eksekusi `npm test`, `npm run typecheck`, dan `npm run client`.
