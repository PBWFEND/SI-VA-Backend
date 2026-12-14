# Tugas 2 — REST Endpoint dengan Express.js

**Nama:** Alya Ayu Meysha  
**NIM:** 240160221003  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)  
**Pertemuan:** 4  
**Port Default:** `3006`

---

## 1. Deskripsi

Project ini adalah implementasi REST API menggunakan **Node.js** dan **Express.js** untuk resource **Buku** dari rancangan **Sistem Informasi Perpustakaan** (Tugas 1).

Fitur yang diterapkan:

- Pemisahan `app.js` (konfigurasi Express, middleware, routing, error handling) dan `server.js` (menjalankan HTTP server);
- Middleware `express.json()` dan middleware logger;
- Route parameter (`:id`) dan query parameter (`?kategori=...`, `?tersedia=true|false`);
- Operasi `GET`, `POST`, `PUT`, dan `DELETE` dengan validasi input dan HTTP status code yang sesuai;
- Handler `404 Not Found` dan error middleware (`400` untuk JSON tidak valid, `500` untuk error server).

---

## 2. Struktur Project

```text
Tugas-2/
├── .gitignore
├── app.js
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

---

## 3. Cara Menjalankan

```bash
npm install
npm start
```

Server berjalan pada `http://localhost:3006`. Untuk mode pengembangan:

```bash
npm run dev
```

---

## 4. Daftar Endpoint

| Method | Endpoint | Keterangan | Status Sukses | Status Error |
|---|---|---|---|---|
| `GET` | `/` | Informasi API | `200 OK` | - |
| `GET` | `/health` | Cek status server | `200 OK` | - |
| `GET` | `/buku` | Daftar buku (mendukung `?kategori=...` dan `?tersedia=true\|false`) | `200 OK` | `400` |
| `GET` | `/buku/:id` | Detail buku berdasarkan ID | `200 OK` | `400`, `404` |
| `POST` | `/buku` | Menambahkan buku baru | `201 Created` | `400` |
| `PUT` | `/buku/:id` | Memperbarui data buku | `200 OK` | `400`, `404` |
| `DELETE` | `/buku/:id` | Menghapus data buku | `200 OK` | `400`, `404` |

---

## 5. Contoh Request dan Hasil Pengujian

Pengujian dijalankan langsung terhadap server `http://localhost:3006`:

1. `GET /` → **200 OK**  
   Mengembalikan informasi API dan daftar endpoint.
2. `GET /health` → **200 OK**  
   Response: `{"success":true,"status":"up"}`
3. `GET /buku` → **200 OK**  
   Menampilkan seluruh data buku awal (`total: 2`: *Atomic Habits* dan *Laskar Pelangi*).
4. `GET /buku?tersedia=true` → **200 OK**  
   Menampilkan buku dengan `jumlah_tersedia > 0` (`total: 1`, *Atomic Habits*).
5. `GET /buku?tersedia=false` → **200 OK**  
   Menampilkan buku dengan `jumlah_tersedia === 0` (`total: 1`, *Laskar Pelangi*).
6. `GET /buku?kategori=Novel` → **200 OK**  
   Menampilkan buku kategori *Novel* (`total: 1`, *Laskar Pelangi*).
7. `GET /buku/1` → **200 OK**  
   Menampilkan detail buku dengan `id: 1`.
8. `GET /buku/999` → **404 Not Found**  
   Response: `{"success":false,"message":"Buku tidak ditemukan"}`
9. `POST /buku` (body lengkap) → **201 Created**  
   Request:
   ```json
   {
     "kode_buku": "BK-003",
     "judul": "Clean Code",
     "kategori": "Pemrograman",
     "penerbit": "Prentice Hall",
     "tahun_terbit": 2008,
     "jumlah_tersedia": 3
   }
   ```
   Response menghasilkan data baru dengan `id: 3`.
10. `POST /buku` (body tidak lengkap: `{"judul":"Tanpa Field Lengkap"}`) → **400 Bad Request**  
    Response mengembalikan daftar field wajib yang belum diisi pada array `details`.
11. `PUT /buku/1` → **200 OK**  
    Memperbarui data buku `id: 1`.
12. `DELETE /buku/2` → **200 OK**  
    Menghapus buku `id: 2`.
13. `GET /endpoint-tidak-ada` → **404 Not Found**  
    Response: `{"success":false,"message":"Endpoint GET /endpoint-tidak-ada tidak ditemukan"}`
