# Tugas 3 — RESTful API Sistem Informasi Perpustakaan

**Nama:** Alya Ayu Meysha  
**NIM:** 240160221003  
**Mata Kuliah:** Pemrograman Berbasis Web Back End (SI-VA Backend)  
**Pertemuan:** 5  
**Port Default:** `3006`

---

## 1. Tujuan Tugas

Membangun RESTful API menggunakan Express.js untuk domain **Sistem Informasi Perpustakaan** (resource `buku` dan `anggota`) dengan menerapkan:

- Pemisahan `app.js` dan `server.js`;
- Kontrak endpoint CRUD lengkap (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`);
- Route parameter (`:id`) dan query parameter untuk filter (`judul`, `penulis`);
- Validasi request body dan penanganan error (`400 Bad Request`, `404 Not Found`, `500 Internal Server Error`);
- Status `204 No Content` pada operasi penghapusan (`DELETE`);
- Struktur respons JSON yang konsisten (`{ success, message, data? }`).

---

## 2. Struktur Project

```text
tugas-3/
├── .gitignore
├── app.js
├── server.js
├── package.json
├── package-lock.json
├── README.md
└── screenshot/
    ├── get 1000.png
    ├── get buku 1.png
    ├── get judul.png
    ├── get.png
    ├── patch.png
    ├── post b.png
    ├── post.png
    └── put.png
```

---

## 3. Cara Menjalankan

```bash
npm install
npm start
```

Server berjalan pada `http://localhost:3006` (sesuai `server.js`). Untuk mode pengembangan dengan auto-reload:

```bash
npm run dev
```

---

## 4. Kontrak Endpoint

### 4.1 Resource Buku (`/buku`)

| Method | Endpoint | Deskripsi | Status Sukses | Status Error |
|---|---|---|---|---|
| `GET` | `/buku` | Mengambil semua buku (mendukung query `?judul=...` dan `?penulis=...`) | `200 OK` | `400`, `500` |
| `GET` | `/buku/:id` | Mengambil detail buku berdasarkan ID | `200 OK` | `404` |
| `POST` | `/buku` | Menambahkan buku baru (`judul`, `penulis`, `tahun`, `stok`) | `201 Created` | `400` |
| `PUT` | `/buku/:id` | Mengganti seluruh field data buku | `200 OK` | `400`, `404` |
| `PATCH` | `/buku/:id` | Memperbarui sebagian field data buku | `200 OK` | `400`, `404` |
| `DELETE` | `/buku/:id` | Menghapus data buku | `204 No Content` | `404` |

### 4.2 Resource Anggota (`/anggota`)

| Method | Endpoint | Deskripsi | Status Sukses | Status Error |
|---|---|---|---|---|
| `GET` | `/anggota` | Mengambil semua data anggota | `200 OK` | `500` |
| `GET` | `/anggota/:id` | Mengambil detail anggota berdasarkan ID | `200 OK` | `404` |
| `POST` | `/anggota` | Menambahkan anggota baru (`nama`, `nim`, `jurusan`) | `201 Created` | `400` |
| `PUT` | `/anggota/:id` | Mengganti seluruh field data anggota | `200 OK` | `400`, `404` |
| `PATCH` | `/anggota/:id` | Memperbarui sebagian field data anggota | `200 OK` | `400`, `404` |
| `DELETE` | `/anggota/:id` | Menghapus data anggota | `204 No Content` | `404` |

---

## 5. Contoh Request dan Pengujian

```bash
# Mengambil seluruh buku
curl -i http://localhost:3006/buku

# Filter buku berdasarkan judul dan penulis
curl -i "http://localhost:3006/buku?judul=Node&penulis=Andi"

# Menambahkan buku baru
curl -i -X POST http://localhost:3006/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"Clean Code","penulis":"Robert C. Martin","tahun":2008,"stok":2}'

# Mengubah sebagian data buku
curl -i -X PATCH http://localhost:3006/buku/1 \
  -H "Content-Type: application/json" \
  -d '{"stok":10}'

# Menghapus buku
curl -i -X DELETE http://localhost:3006/buku/1

# Mengambil seluruh anggota
curl -i http://localhost:3006/anggota

# Menambahkan anggota baru
curl -i -X POST http://localhost:3006/anggota \
  -H "Content-Type: application/json" \
  -d '{"nama":"Imam Abdillah","nim":"240160221015","jurusan":"Sistem Informasi"}'
```

Bukti pengujian Postman tersimpan pada folder `screenshot/`.
