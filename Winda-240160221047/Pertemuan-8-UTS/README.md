# MINI PROJECT UTS — REST API PERPUSTAKAAN

**Nama:** Winda Nurhidayah  
**NIM:** 240160221047  
**Kelas:** SI-VA  
**Mata Kuliah:** Backend

## 1. Deskripsi Proyek

Mini Project UTS ini merupakan pengembangan REST API sederhana untuk mengelola data buku pada sebuah perpustakaan.

Aplikasi dibuat menggunakan Express.js sebagai backend dan Prisma ORM dengan database SQLite untuk menyimpan data. Sistem menyediakan fitur CRUD (Create, Read, Update, Delete), sehingga pengguna dapat menambahkan, melihat, mengubah, dan menghapus data buku melalui endpoint API.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- Postman untuk pengujian API

## 3. Struktur Folder Proyek

```text
Pertemuan-8-UTS/
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── Screenshot/
│   ├── DELETE buku.png
│   ├── GET detail buku.png
│   ├── GET healty.png
│   ├── GET home.png
│   ├── GET semua buku.png
│   ├── GET setelah delete buku.png
│   ├── PACTH buku.png
│   └── POST buku.png
│
├── src/
│   ├── controller/
│   │   └── buku.controller.ts
│   ├── routes/
│   │   └── buku.routes.ts
│   └── service/
│       └── buku.service.ts
│
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── package-lock.json
├── package.json
├── prisma7.config.ts
├── README.md
└── server.ts

```

## 4. Penjelasan Struktur Folder

| File/Folder | Keterangan |
|---|---|
| `prisma/migrations/` | Menyimpan riwayat perubahan struktur database. |
| `prisma/schema.prisma` | Mendefinisikan model atau struktur tabel database. |
| `src/controller/` | Mengatur proses permintaan dan respons pengguna. |
| `src/routes/` | Mengatur alamat endpoint API. |
| `src/service/` | Mengatur proses pengolahan data melalui Prisma. |
| `Screenshot/` | Menyimpan bukti hasil pengujian API menggunakan Postman. |
| `.env.example` | Contoh konfigurasi lingkungan yang digunakan proyek. |
| `.gitignore` | Mengatur file dan folder yang tidak perlu dimasukkan ke Git. |
| `app.ts` | Mengatur middleware, routes, dan error handler. |
| `client.ts` | Menghubungkan aplikasi dengan database menggunakan Prisma Client. |
| `server.ts` | Menjalankan server aplikasi. |
| `prisma7.config.ts` | Mengatur konfigurasi Prisma. |
| `package.json` | Menyimpan informasi proyek dan perintah yang digunakan. |
| `README.md` | Dokumentasi proyek. |

## 5. Model Database

Proyek ini menggunakan model `Buku` dengan struktur sebagai berikut:

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | Int | Primary key dan auto increment |
| judul | String | Judul buku |
| penulis | String | Nama penulis buku |
| tahun | Int | Tahun terbit buku |
| stok | Int | Jumlah stok buku |

## 6. Fitur API

API Perpustakaan memiliki beberapa fitur utama:

1. Menampilkan seluruh data buku.
2. Menampilkan detail buku berdasarkan ID.
3. Menambahkan data buku baru.
4. Mengubah data buku berdasarkan ID.
5. Menghapus data buku berdasarkan ID.

## 7. Daftar Endpoint API

**Base URL:** `http://localhost:3010`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Menampilkan pesan bahwa API berjalan. |
| GET | `/health` | Mengecek status server. |
| GET | `/buku` | Menampilkan seluruh data buku. |
| GET | `/buku/:id` | Menampilkan detail buku berdasarkan ID. |
| POST | `/buku` | Menambahkan data buku. |
| PATCH | `/buku/:id` | Mengubah data buku. |
| DELETE | `/buku/:id` | Menghapus data buku. |

## 8. Validasi Data

Validasi dilakukan pada proses penambahan dan perubahan data buku.

Ketentuan validasi:

- Judul harus berupa teks dan tidak boleh kosong.
- Penulis harus berupa teks dan tidak boleh kosong.
- Tahun harus berupa angka bulat antara 1000 sampai 2100.
- Stok harus berupa angka bulat dan tidak boleh kurang dari 0.
- ID buku harus berupa angka bulat positif.
- PATCH harus memiliki minimal satu data yang ingin diubah.

## 9. Status HTTP

| Status | Keterangan |
|---|---|
| 200 OK | Permintaan berhasil. |
| 201 Created | Data berhasil ditambahkan. |
| 204 No Content | Data berhasil dihapus. |
| 400 Bad Request | Data atau permintaan tidak valid. |
| 404 Not Found | Data atau endpoint tidak ditemukan. |
| 500 Internal Server Error | Terjadi kesalahan pada server. |

## 10. Cara Menjalankan Proyek

### A. Instalasi Dependency

Buka terminal pada folder proyek, kemudian jalankan:

```bash
npm install
```

### B. Menjalankan Migration

```bash
npm run prisma:migrate
```

### C. Generate Prisma Client

```bash
npm run prisma:generate
```

### D. Menjalankan Server

```bash
npm run dev
```

Jika berhasil, terminal akan menampilkan:

```text
Server berjalan di http://localhost:3010
```

API dapat diakses melalui Postman menggunakan alamat:

`http://localhost:3010`

## 11. Pengujian API Menggunakan Postman

Pengujian dilakukan menggunakan aplikasi Postman untuk memastikan setiap endpoint berjalan sesuai fungsinya.

### 1. GET Halaman Utama

- Method: `GET`
- URL: `http://localhost:3010/`

Hasil pengujian menampilkan pesan bahwa API Perpustakaan berhasil dijalankan.

```json
{
  "pesan": "API Perpustakaan berhasil dijalankan"
}
```

### 2. GET Health Check

- Method: `GET`
- URL: `http://localhost:3010/health`

Hasil pengujian menunjukkan status server dalam keadaan OK.

```json
{
  "status": "OK"
}
```

### 3. POST Menambahkan Buku

- Method: `POST`
- URL: `http://localhost:3010/buku`
- Body → raw → JSON:

```json
{
  "judul": "Belajar Pemrograman",
  "penulis": "Winda",
  "tahun": 2024,
  "stok": 10
}
```

Hasil pengujian menunjukkan data buku berhasil ditambahkan dengan status `201 Created`.

### 4. GET Seluruh Buku

- Method: `GET`
- URL: `http://localhost:3010/buku`

Hasil pengujian menampilkan seluruh data buku yang tersimpan di database.

### 5. GET Detail Buku

- Method: `GET`
- URL: `http://localhost:3010/buku/1`

Hasil pengujian menampilkan detail buku berdasarkan ID.

### 6. PATCH Mengubah Buku

- Method: `PATCH`
- URL: `http://localhost:3010/buku/1`
- Body → raw → JSON:

```json
{
  "stok": 15
}
```

Hasil pengujian menunjukkan stok buku berhasil diperbarui menjadi 15 dengan status `200 OK`.

### 7. DELETE Menghapus Buku

- Method: `DELETE`
- URL: `http://localhost:3010/buku/1`

Hasil pengujian menunjukkan data buku berhasil dihapus dengan status `204 No Content`.

### 8. GET Setelah Penghapusan

- Method: `GET`
- URL: `http://localhost:3010/buku`

Setelah proses penghapusan dilakukan, hasil pengujian menunjukkan bahwa data buku yang sebelumnya dihapus sudah tidak ditampilkan lagi.

## 12. Pengujian API Menggunakan cURL

Selain menggunakan Postman, pengujian API juga dilakukan menggunakan perintah cURL melalui terminal PowerShell.

### 1. GET Halaman Utama

Perintah:

```powershell
curl.exe http://localhost:3010/
```

Hasil:

```json
{
  "pesan": "API Perpustakaan berhasil dijalankan"
}
```

### 2. GET Health Check

Perintah:

```powershell
curl.exe http://localhost:3010/health
```

Hasil:

```json
{
  "status": "OK"
}
```

### 3. GET Seluruh Buku

Perintah:

```powershell
curl.exe http://localhost:3010/buku
```

Hasil setelah proses penghapusan:

```json
[]
```

### 4. POST Menambahkan Buku

Perintah:

```powershell
curl.exe -X POST http://localhost:3010/buku -H "Content-Type: application/json" --data-raw '{"judul":"Belajar Pemrograman","penulis":"Winda","tahun":2024,"stok":10}'
```

Hasil:

```json
{
  "id": 2,
  "judul": "Belajar Pemrograman",
  "penulis": "Winda",
  "tahun": 2024,
  "stok": 10
}
```

Data buku berhasil ditambahkan dengan ID 2.

### 5. GET Detail Buku

Perintah:

```powershell
curl.exe http://localhost:3010/buku/2
```

Setelah data buku dihapus, hasil pengujian:

```json
{
  "pesan": "Buku tidak ditemukan"
}
```

### 6. PATCH Mengubah Buku

Perintah:

```powershell
curl.exe -X PATCH http://localhost:3010/buku/2 -H "Content-Type: application/json" --data-raw '{"stok":15}'
```

Perintah ini digunakan untuk mengubah stok buku menjadi 15.

### 7. DELETE Menghapus Buku

Perintah:

```powershell
curl.exe -X DELETE http://localhost:3010/buku/2
```

Perintah ini digunakan untuk menghapus data buku berdasarkan ID 2.

Setelah proses penghapusan dilakukan, hasil GET seluruh buku menunjukkan bahwa data sudah tidak tersedia lagi.

Pengujian menggunakan cURL dilakukan untuk memeriksa fungsi setiap endpoint, mulai dari menampilkan data, menambahkan data, mengubah data, hingga menghapus data buku.

## 13. Dokumentasi Screenshot Pengujian

Screenshot berikut merupakan dokumentasi hasil pengujian API menggunakan Postman.

### 1. GET Halaman Utama

![GET Home](Screenshot/GET%20home.png)

### 2. GET Health Check

![GET Health](Screenshot/GET%20healty.png)

### 3. POST Menambahkan Buku

![POST Buku](Screenshot/POST%20buku.png)

### 4. GET Seluruh Buku

![GET Semua Buku](Screenshot/GET%20semua%20buku.png)

### 5. GET Detail Buku

![GET Detail Buku](Screenshot/GET%20detail%20buku.png)

### 6. PATCH Mengubah Buku

![PATCH Buku](Screenshot/PACTH%20buku.png)

### 7. DELETE Menghapus Buku

![DELETE Buku](Screenshot/DELETE%20buku.png)

### 8. GET Setelah Penghapusan

![GET Setelah Delete](Screenshot/GET%20setelah%20delete%20buku.png)

## 14. Kesimpulan

Berdasarkan Mini Project UTS yang telah dibuat, REST API Perpustakaan dikembangkan menggunakan Express.js, TypeScript, Prisma ORM, dan SQLite.

Aplikasi memiliki fitur CRUD untuk mengelola data buku serta menggunakan struktur berlapis yang memisahkan routes, controller, dan service. Selain itu, terdapat validasi input, penggunaan status HTTP, serta middleware untuk menangani endpoint yang tidak ditemukan dan kesalahan pada server.

Pengujian menggunakan Postman dan cURL dilakukan untuk memastikan setiap endpoint dapat menjalankan fungsinya sesuai kebutuhan.