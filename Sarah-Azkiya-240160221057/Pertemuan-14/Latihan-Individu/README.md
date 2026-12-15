# Latihan Individu — Dokumentasi API dan Integrasi Client (Pertemuan 14)

- **Nama:** Sarah Azkiya
- **NIM:** 240160221057
- **Studi Kasus:** Sistem Informasi Perpustakaan

---

## Penyelesaian 6 Poin Latihan (§19)

1. **Field opsional `penerbit` pada `BukuBaru` & `Buku`:**
   Ditambahkan pada schema Prisma (`penerbit String?`), validasi [`buku.validation.ts`](../Tugas-Dokumentasi-API/src/validation/buku.validation.ts), dan skema OpenAPI [`openapi.ts`](../Tugas-Dokumentasi-API/src/docs/openapi.ts).
2. **Status `429` pada `POST /api/buku`:**
   Diuji pada [`latihan-p14.ts`](./latihan-p14.ts) untuk memastikan format respons `429` dapat ditambahkan ke definisi operasi `POST /api/buku`.
3. **Contoh `ResponsError` dengan code `INTERNAL`:**
   Diverifikasi dengan `cocokSkema` bahwa objek error `{ success: false, code: "INTERNAL", message: ..., requestId: ... }` valid menurut `enum` skema `ResponsError`.
4. **Bahaya perubahan `maxLength` judul menjadi `50` hanya pada dokumen:**
   Diperlihatkan dalam [`latihan-p14.ts`](./latihan-p14.ts): contoh bawaan (`"Clean Code"`, 10 karakter) tetap lolos unit test skema walau `maxLength` di dokumen diturunkan ke `50`, sementara validasi kode masih menerima `100` karakter. Akibatnya input 75 karakter diterima server namun melanggar kontrak dokumentasi bagi client.
5. **Menjalankan `npm run client` dua kali berturut-turut:**
   Kedua eksekusi menghasilkan keluaran identik: mengambil `/openapi.json`, memverifikasi `GET /api/health` (200), `GET /api/buku` (200), dan `GET /api/buku/999999` (404 `NOT_FOUND`).
6. **Endpoint `DELETE /api/buku/{id}` (`204` dan `404`):**
   Terdokumentasi lengkap pada `paths["/api/buku/{id}"].delete` dan diverifikasi dalam [`latihan-p14.ts`](./latihan-p14.ts).

---

## Hasil Pengujian Aktual

- **`node --experimental-strip-types latihan-p14.ts`:** 5/5 pemeriksaan PASS.
- **`npm run client` (Run 1 & Run 2):** Keduanya sukses memvalidasi seluruh status dan skema response terhadap `/openapi.json`.
