# Aktivitas Kelompok Pertemuan 13

**Anggota Kelompok:**
- Muhammad Mulky 
- Rissa Srihandita  

## 1. Standar Assertion Kontrak Response

Setiap kasus uji menandai assertion yang diperiksa menggunakan kontrak response seragam:

| Assertion | Keterangan |
| :--- | :--- |
| **`status`** | Kode status HTTP (contoh: `200`, `201`, `204`, `400`, `404`, `409`, `500`, `503`). |
| **`code`** | Kode error standar dari `AppError` (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`). |
| **`details`** | Array/objek rincian field yang gagal validasi (khusus `400 VALIDATION_ERROR`). |
| **`requestId`** | Pengenal unik setiap request untuk pelacakan log (hadir di header/body response). |

---

## 2. Peta Kasus Uji per Endpoint

Untuk setiap endpoint utama, tercantum **1 kasus positif**, **2 kasus negatif dari client**, dan **1 kondisi dari server atau database**.

### A. `POST /api/buku` (Membuat Buku Baru)

| Kategori | Skenario Pengujian | Input / Kondisi | Assertion (`status`, `code`, `details`, `requestId`) | Mandiri? |
| :--- | :--- | :--- | :--- | :---: |
| **Positif** | Membuat buku dengan data valid | Body: `{ "judul": "Clean Code", "penulis": "Robert Martin", "stok": 5 }` | `status: 201`, `requestId: ada` (data baru tersimpan) | Ya (reset state di awal) |
| **Negatif (Client 1)** | Body tidak valid (field wajib kosong / tipe salah) | Body: `{ "judul": "", "stok": -1 }` | `status: 400`, `code: "VALIDATION_ERROR"`, `details: ada`, `requestId: ada` | Ya |
| **Negatif (Client 2)** | JSON rusak atau judul melebihi 100 karakter | Body JSON tidak valid / `judul` sepanjang 101 karakter | `status: 400`, `code: "VALIDATION_ERROR"`, `details: ada (bila validasi field)`, `requestId: ada` | Ya |
| **Server / Database** | Bentrok data unik (duplikat judul + penulis) atau kegagalan penyimpanan | Data dengan kombinasi `judul` & `penulis` yang sama sudah ada di penyimpanan (`Map`/DB), atau DB gagal menulis | • Duplikat: `status: 409`, `code: "CONFLICT"`, `requestId: ada`<br>• DB gagal: `status: 500`, `code: "INTERNAL"`, `requestId: ada` | Ya (disiapkan *seeding* lokal pada kasus ini) |

### B. `GET /api/buku` (Daftar & Filter Buku)

| Kategori | Skenario Pengujian | Input / Kondisi | Assertion (`status`, `code`, `details`, `requestId`) | Mandiri? |
| :--- | :--- | :--- | :--- | :---: |
| **Positif** | Mengambil daftar buku (kosong / dengan filter `minStok` & `judul`) | Query: tanpa parameter atau `?minStok=2&judul=clean` | `status: 200`, `requestId: ada` | Ya (state direset / *seed* lokal) |
| **Negatif (Client 1)** | Parameter `minStok` bukan bilangan | Query: `?minStok=abc` | `status: 400`, `code: "VALIDATION_ERROR"`, `details: ada`, `requestId: ada` | Ya |
| **Negatif (Client 2)** | Parameter `judul` melebihi 100 karakter atau berupa array | Query: `?judul=AAAA...(101)` atau `?judul=a&judul=b` | `status: 400`, `code: "VALIDATION_ERROR"`, `details: ada`, `requestId: ada` | Ya |
| **Server / Database** | Gangguan pembacaan sumber data / unhandled exception | Simulasi throw error tak terduga saat membaca `Map`/DB | `status: 500`, `code: "INTERNAL"`, `requestId: ada` | Ya |

### C. `GET /api/buku/:id` (Detail Buku)

| Kategori | Skenario Pengujian | Input / Kondisi | Assertion (`status`, `code`, `details`, `requestId`) | Mandiri? |
| :--- | :--- | :--- | :--- | :---: |
| **Positif** | Mengambil detail buku berdasarkan `id` yang ada | `id` buku valid (di-*seed* terlebih dahulu pada kasus ini) | `status: 200`, `requestId: ada` | Ya (*seed* mandiri sebelum GET) |
| **Negatif (Client 1)** | Parameter `id` bukan bilangan | `GET /api/buku/abc` | `status: 400`, `code: "VALIDATION_ERROR"`, `details: ada`, `requestId: ada` | Ya |
| **Negatif (Client 2)** | Parameter `id` tidak ditemukan | `GET /api/buku/9999` | `status: 404`, `code: "NOT_FOUND"`, `requestId: ada` | Ya |
| **Server / Database** | Timeout / kegagalan koneksi saat query berdasarkan `id` | Simulasi error database saat `ambilBuku(id)` | `status: 500`, `code: "INTERNAL"`, `requestId: ada` | Ya |

### D. `DELETE /api/buku/:id` (Menghapus Buku)

| Kategori | Skenario Pengujian | Input / Kondisi | Assertion (`status`, `code`, `details`, `requestId`) | Mandiri? |
| :--- | :--- | :--- | :--- | :---: |
| **Positif** | Menghapus buku yang ada | `id` buku valid (di-*seed* terlebih dahulu pada kasus ini) | `status: 204`, `requestId: ada` | Ya (*seed* mandiri sebelum DELETE) |
| **Negatif (Client 1)** | Parameter `id` bukan bilangan | `DELETE /api/buku/abc` | `status: 400`, `code: "VALIDATION_ERROR"`, `details: ada`, `requestId: ada` | Ya |
| **Negatif (Client 2)** | Parameter `id` tidak ditemukan | `DELETE /api/buku/9999` | `status: 404`, `code: "NOT_FOUND"`, `requestId: ada` | Ya |
| **Server / Database** | Kegagalan menghapus record di penyimpanan / DB | Simulasi error saat operasi delete pada repository/DB | `status: 500`, `code: "INTERNAL"`, `requestId: ada` | Ya |

---

## 3. Checklist Tinjauan Antarkelompok (Kemandirian Kasus Uji)

Gunakan tabel ini saat menukarkan peta kasus uji dengan kelompok lain:

- [ ] Setiap kasus uji tidak bergantung pada urutan eksekusi kasus lain.
- [ ] Kasus positif pada `GET /:id` dan `DELETE /:id` menyiapkan datanya sendiri (melalui *seeding* / `beforeEach` / *pre-request script* Postman) dan tidak meminjam `id` dari kasus lain.
- [ ] Kasus `409 CONFLICT` menyiapkan data duplikat secara mandiri atau mereset state setelah selesai.
- [ ] Kasus negatif client dan server memeriksa kontrak error seragam (`status`, `code`, `details` bila relevan, dan `requestId`).
- [ ] Menjalankan seluruh peta kasus uji dua kali berturut-turut menghasilkan status yang sama (**idempoten & deterministik**).

---

## 4. Penyimpanan sebagai Koleksi Postman

Agar peta kasus uji di atas dapat dijalankan ulang tanpa menulis ulang request:

1. Buat **Collection** baru di Postman bernama `API Buku - Peta Kasus Uji (Pertemuan 13)`.
2. Kelompokkan request ke dalam folder sesuai endpoint:
   - `POST /api/buku`
   - `GET /api/buku`
   - `GET /api/buku/:id`
   - `DELETE /api/buku/:id`
3. Gunakan **Environment** dengan variabel:
   - `baseUrl` (contoh: `http://localhost:3000`)
   - `bukuId` (diisi otomatis dari *Post-response script* saat seeding mandiri)
4. Tambahkan script assertion pada tab **Scripts → Post-response** di setiap request:

```javascript
pm.test("Memeriksa status dan requestId", function () {
  pm.expect(pm.response.code).to.eql(400); // sesuaikan per kasus uji
  const json = pm.response.json();
  pm.expect(json).to.have.property("code", "VALIDATION_ERROR");
  pm.expect(json).to.have.property("details");
  pm.expect(json).to.have.property("requestId");
});
```

5. Export koleksi dan environment ke folder repository:
   - `postman/api-buku.postman_collection.json`
   - `postman/local.postman_environment.json`