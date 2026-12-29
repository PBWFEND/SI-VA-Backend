# Tugas Dokumentasi API & Demo Integrasi — Pertemuan 14

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## Cara Menjalankan

### 1. Instalasi & Pengujian
```powershell
npm install
npm test
```

### 2. Menjalankan Server
```powershell
npm start
```
Server akan berjalan pada `http://localhost:3014`.

### 3. Melihat Dokumentasi API
Buka di browser saat server menyala:
- **Halaman Dokumentasi HTML:** `http://localhost:3014/docs`
- **Dokumen OpenAPI JSON:** `http://localhost:3014/openapi.json`

### 4. Menjalankan Client Demo Integrasi
Buka terminal baru (pastikan server tetap menyala), lalu jalankan:
```powershell
cd Rissa_240160221041\Pertemuan_14\Tugas
npm run client
```
Client akan membaca dokumen OpenAPI dari `/openapi.json`, mengirim request ke endpoint utama, serta memeriksa status HTTP dan skema response menggunakan `cocokSkema` sebelum data dipakai.

---

## Cakupan Endpoint Utama

1. **`GET /api/buku`** — Menampilkan daftar buku dengan filter opsional (`judul`, `minStok`).
   - Response: `200`, `400`, `500`
2. **`POST /api/buku`** — Membuat buku baru dengan request body JSON (`judul`, `penulis`, opsional `penerbit` dan `stok`).
   - Response: `201`, `400`, `409`, `429`, `500`
3. **`GET /api/buku/{id}`** — Menampilkan detail satu buku berdasarkan path parameter `id`.
   - Response: `200`, `400`, `404`, `500`
4. **`DELETE /api/buku/{id}`** — Menghapus satu buku berdasarkan path parameter `id`.
   - Response: `204`, `400`, `404`, `500`

Setiap response error menggunakan skema **`ResponsError`** yang memuat `success`, `code` (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `INTERNAL`), `message`, dan `requestId` (sama dengan header `X-Request-Id`).

---

## Bukti Pengujian & Screenshot

### 1. Hasil `npm test` (24/24 Pass)
![1](./screenshot/1.png)

### 2. Halaman Dokumentasi HTML (`http://localhost:3014/docs`)
![2](./screenshot/2-1.png)
![2](./screenshot/2-2.png)
![2](./screenshot/2-3.png)

### 3. Skema Error pada `http://localhost:3014/openapi.json`
![3](./screenshot/3.png)

### 4. Hasil `npm run client`
![4](./screenshot/4.png)