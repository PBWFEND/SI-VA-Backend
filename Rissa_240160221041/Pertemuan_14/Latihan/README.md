# Latihan Individu — Pertemuan 14

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## Cara Menjalankan

```powershell
npm install
npm test
```

Untuk menjalankan server dan client:

```powershell
# Terminal 1 (Server)
npm start

# Terminal 2 (Client)
npm run client
```

Akses dokumentasi di browser:
- **OpenAPI JSON:** `http://localhost:3014/openapi.json`
- **Penampil HTML:** `http://localhost:3014/docs`

---

## Hasil Latihan Individu (Poin 1–6)

### 1. Menambahkan field opsional `penerbit` pada skema `BukuBaru` dan `Buku`
Field opsional `penerbit` telah ditambahkan pada:
- `src/docs/openapi.ts`: di `contohBuku`, properti skema `Buku` dan `BukuBaru` (tidak dimasukkan ke `required`), serta contoh `requestBody` pada `POST /api/buku`.
- `src/validation/buku.validation.ts`: di tipe `DataBuku` (`penerbit?: string`) dan logika validasi pada `validasiDataBuku` (teks 1–100 karakter jika dikirim).

![1](./screenshot/1.png)

---

### 2. Menambahkan status `429` pada `POST /api/buku`
Status `429` ditambahkan pada `paths["/api/buku"].post.responses` di `src/docs/openapi.ts` sebagai contoh dokumentasi pembatasan laju request (*rate limiting*), meskipun endpoint belum menerapkan rate limiter di server.

![2](./screenshot/2.png)

---

### 3. Mengubah contoh `ResponsError` menjadi `INTERNAL`
`contohError` pada `src/docs/openapi.ts` diubah menjadi:
```ts
const contohError = {
  success: false,
  code: "INTERNAL",
  message: "Terjadi kesalahan pada server",
  requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
};
```
**Pengamatan:** Saat `npm test` dijalankan, seluruh test tetap lulus (24/24 pass). Test `contoh ResponsError sesuai dengan skemanya` tetap menerima nilai tersebut karena `"INTERNAL"` termasuk di dalam `enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"]` pada skema `ResponsError`, dan field `details` bersifat opsional (tidak ada di `required`).

![3](./screenshot/3.png)

---

### 4. Mengubah `maxLength` judul pada dokumen menjadi `50`
Pada `src/docs/openapi.ts`, nilai `maxLength` untuk properti `judul` di skema `Buku` dan `BukuBaru` diubah sementara dari `100` menjadi `50`.

- **Mengapa test contoh tetap lulus?** Karena `contohBuku.judul` adalah `"Clean Code"` (panjang **10 karakter**), sehingga tetap memenuhi syarat `maxLength: 50`.
- **Mengapa hal ini berbahaya?** Terjadi ketidaksesuaian (*drift*) antara dokumentasi dan implementasi server. Client mengira batas maksimal judul adalah 50 karakter, padahal validasi backend di `buku.validation.ts` masih menerima hingga 100 karakter. Test contoh tidak menangkap ketidaksesuaian ini karena hanya menguji satu data pendek.

![4](./screenshot/4.png)

---

### 5. Menjalankan `npm run client` dua kali dan membandingkan keluaran
Output yang dihasilkan dari dua kali eksekusi berurutan (tanpa me-restart server):

- **Eksekusi ke-1:** Berhasil menyelesaikan seluruh 8 langkah, termasuk `3. Buat buku: status 201` (menyimpan `"Clean Code"` ke `Map` di memori).
- **Eksekusi ke-2:** Berhenti pada langkah ke-3 dengan pesan `client gagal: Response tidak sesuai dengan skema ResponsBuku`. Hal ini terjadi karena server mengembalikan **409 Conflict** (`ResponsError`) untuk data duplikat `"Clean Code"`, sementara `client.ts` memvalidasi response sukses terhadap skema `ResponsBuku`.

![5](./screenshot/5.png)

---

### 6. Menambahkan endpoint `DELETE /api/buku/{id}` pada dokumen OpenAPI
Operasi `delete` ditambahkan pada `paths["/api/buku/{id}"]` (sejajar dengan `get`) di `src/docs/openapi.ts` dengan parameter path `id` serta response status `204` (berhasil dihapus) dan `404` (buku tidak ditemukan), tanpa mengimplementasikan route maupun controller `DELETE` di server.

![5](./screenshot/5.png)

---