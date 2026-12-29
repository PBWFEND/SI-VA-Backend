# SISTEM INFORMASI ABSENSI MAHASISWA — UTS MINI PROJECT BACKEND

Dokumentasi resmi RESTful API **Sistem Informasi Absensi Mahasiswa** yang dibangun menggunakan arsitektur berlapis (*Layered Architecture*) berbasis **Node.js**, **Express.js 5**, **TypeScript**, **Prisma ORM**, dan **SQLite**.

---

## 1. Identitas Mahasiswa

| Keterangan | Detail |
|---|---|
| **Nama Lengkap** | Marsya Nurdrianti |
| **NIM** | 240160221022 |
| **Kelas** | SI-VA |
| **Mata Kuliah** | Praktikum Backend Development |
| **Tugas** | UTS Mini Project Backend |
| **Studi Kasus** | Sistem Informasi Absensi Mahasiswa |
| **Direktori Proyek** | `Marsya-Nurdrianti-240160221022/Pertemuan-8/uts/240160221022-Marsya-Nurdrianti/` |

---

## 2. Deskripsi Proyek

Proyek ini merupakan implementasi RESTful API untuk pengelolaan pencatatan kehadiran mahasiswa (*Sistem Informasi Absensi Mahasiswa*). API ini menyediakan operasi *Create, Read, Update, and Delete* (CRUD) secara persisten ke database fisik SQLite melalui Prisma ORM v7.

Fitur utama yang diimplementasikan:
- Pencatatan absensi baru mahasiswa dengan validasi status kehadiran (`Hadir`, `Izin`, `Sakit`, `Alpa`).
- Pengambilan seluruh data absensi dilengkapi parameter penyaringan (*query filter*) berdasarkan NIM, Status, dan Tanggal.
- Pengambilan detail satu rekaman absensi berdasarkan ID dengan respon `404 Not Found` jika data tidak ditemukan.
- Pembaruan sebagian data (*partial update*) secara aman menggunakan HTTP `PATCH` dengan proteksi penolakan *payload* kosong dan *field* tidak dikenal.
- Penghapusan data absensi menggunakan HTTP `DELETE` dengan kode status standar `204 No Content` tanpa *response body*.
- Arsitektur berlapis yang memisahkan tanggung jawab rute, validasi kontroler, dan logika manipulasi basis data pada *service layer*.

---

## 3. Teknologi yang Digunakan

| Komponen | Paket / Runtime | Versi | Peran & Deskripsi |
|---|---|:---:|---|
| **Runtime** | Node.js | `>= 22.0.0` (uji pada `v24.15.0`) | Eksekusi TypeScript native via flag `--experimental-strip-types` |
| **Framework HTTP** | `express` | `^5.3.0` | Routing HTTP, manajemen middleware, dan penanganan permintaan |
| **ORM** | `@prisma/client` & `prisma` | `^7.10.1` | Object-Relational Mapping dan manajemen migrasi skema |
| **Database Adapter** | `@prisma/adapter-libsql` | `^7.10.1` | Driver adapter database SQLite modern untuk Prisma v7 |
| **Database Engine** | SQLite (`prisma/dev.db`) | File lokal | Penyimpanan basis data relasional persisten |
| **Environment Loader**| `dotenv` | `^18.0.9` | Pemuat konfigurasi variabel lingkungan `.env` |
| **Language Compiler** | `typescript` | `^7.0.2` | Pengecekan tipe statis (*static type checking*) |
| **HTTP Client Uji** | Native Fetch API | Bawaan Node.js | Pengujian integrasi otomatis dan persistensi server |

---

## 4. Struktur Folder Proyek

```text
240160221022-Marsya-Nurdrianti/
├── .env                           # Konfigurasi environment lokal (PORT, DATABASE_URL)
├── .env.example                   # Contoh konfigurasi environment
├── .gitignore                     # Aturan pengabaian file Git (node_modules, dev.db, .env)
├── README.md                      # Dokumentasi komprehensif proyek
├── package.json                   # Metadata proyek, scripts, dan deklarasi dependency
├── package-lock.json              # Penguncian versi dependency
├── tsconfig.json                  # Konfigurasi kompilator TypeScript
├── prisma.config.ts               # Konfigurasi Prisma v7 (schema, migrations, datasource)
├── client.ts                      # Root facade PrismaClient singleton
├── app.ts                         # Root facade Express app
├── server.ts                      # Root entry point eksekusi server
├── test-api.ts                    # Skrip pengujian otomatis 22 skenario integrasi REST API
├── test-persistence.ts            # Skrip pengujian otomatis persistensi SQLite restart siklus
├── prisma/
│   ├── dev.db                     # File database SQLite fisik lokal
│   ├── schema.prisma              # Definisi model data Prisma
│   └── migrations/                # Riwayat migrasi database
│       └── 20261102101455_init/
│           └── migration.sql
├── generated/                     # Kode klien hasil Prisma generate
└── src/
    ├── client.ts                  # Singleton PrismaClient dengan adapter SQLite
    ├── app.ts                     # Inisialisasi Express, middleware 404, dan global error handler
    ├── server.ts                  # HTTP listener dengan penanganan graceful shutdown
    ├── routes/
    │   └── absensi.routes.ts      # Definisi rute Express untuk endpoint /api/absensi
    ├── controller/
    │   └── absensi.controller.ts  # Validasi input typeof, penyusunan status code, & response
    └── service/
        └── absensi.service.ts     # Logika bisnis dan komunikasi data via Prisma ORM
```

---

## 5. Model Prisma (`schema.prisma`)

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated"
}

datasource db {
  provider = "sqlite"
}

model Absensi {
  id            Int      @id @default(autoincrement())
  nim           String
  namaMahasiswa String
  tanggal       DateTime
  waktuMasuk    String?
  status        String
  keterangan    String?

  @@map("absensi")
}
```

### Aturan Nilai Bidang:
- `id`: Bilangan bulat positif unik terbuat otomatis (*autoincrement*).
- `nim`: Nomor Induk Mahasiswa berupa string wajib diisi.
- `namaMahasiswa`: Nama lengkap mahasiswa berupa string wajib diisi.
- `tanggal`: Tanggal kehadiran mahasiswa format ISO / string tanggal valid.
- `waktuMasuk`: Jam absensi (misal `"08:00"`), opsional / bernilai null.
- `status`: Status kehadiran, wajib bernilai salah satu dari:
  - `Hadir`
  - `Izin`
  - `Sakit`
  - `Alpa`
- `keterangan`: Catatan tambahan (misal alasan izin atau sakit), opsional / string.

---

## 6. Petunjuk Instalasi dan Menjalankan Proyek

### A. Masuk ke Direktori Proyek
Buka terminal dan arahkan ke folder proyek UTS:
```powershell
cd Marsya-Nurdrianti-240160221022/Pertemuan-8/uts/240160221022-Marsya-Nurdrianti
```

### B. Konfigurasi Environment (`.env`)
Salin file template `.env.example` menjadi `.env` jika belum tersedia:
```powershell
Copy-Item .env.example .env
```
Isi konfigurasi pada file `.env`:
```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3000
```

### C. Instalasi Dependency
Instal paket yang diperlukan:
```powershell
npm install
```

### D. Migrasi Database dan Generate Prisma Client
Jalankan migrasi skema database SQLite dan generate client:
```powershell
npm run prisma:migrate
npm run prisma:generate
```

### E. Pemeriksaan Tipe TypeScript
Pastikan tidak ada kesalahan kompilasi tipe data:
```powershell
npx tsc --noEmit
```

### F. Menjalankan Server
Jalankan server aplikasi pada mode produksi atau pengembangan:
```powershell
# Menjalankan server
npm start

# Atau menjalankan dengan auto-reload (watch mode)
npm run dev
```
Server akan aktif pada `http://localhost:3000`.

---

## 7. Dokumentasi Endpoint REST API

Base URL API: `http://localhost:3000/api/absensi`

| Metode | URL Endpoint | Deskripsi | Status Berhasil | Status Error |
|---|---|---|:---:|:---:|
| **GET** | `/` | Informasi status API dan identitas mahasiswa | `200 OK` | - |
| **GET** | `/api/health` | Pemeriksaan konektivitas server & database | `200 OK` | `500 Internal Server Error` |
| **GET** | `/api/absensi` | Mengambil seluruh data absensi (opsi filter query) | `200 OK` | `400 Bad Request` |
| **GET** | `/api/absensi/:id` | Mengambil detail absensi berdasarkan ID | `200 OK` | `400 Bad Request`, `404 Not Found` |
| **POST** | `/api/absensi` | Menambahkan rekaman absensi baru | `201 Created` | `400 Bad Request` |
| **PATCH** | `/api/absensi/:id` | Memperbarui data absensi secara parsial | `200 OK` | `400 Bad Request`, `404 Not Found` |
| **DELETE**| `/api/absensi/:id` | Menghapus rekaman absensi berdasarkan ID | `204 No Content`| `400 Bad Request`, `404 Not Found` |

---

## 8. Contoh Format Request, Response, dan cURL

### 1. GET `/api/health` — Pemeriksaan Kesehatan Sistem
**Contoh cURL:**
```bash
curl -X GET http://localhost:3000/api/health
```
**Contoh Respon (200 OK):**
```json
{
  "success": true,
  "message": "API dan database terhubung"
}
```

---

### 2. POST `/api/absensi` — Menambahkan Data Absensi Baru
**Contoh cURL:**
```bash
curl -X POST http://localhost:3000/api/absensi \
  -H "Content-Type: application/json" \
  -d '{
    "nim": "240160221022",
    "namaMahasiswa": "Marsya Nurdrianti",
    "tanggal": "2026-11-02",
    "waktuMasuk": "07:55",
    "status": "Hadir",
    "keterangan": "Hadir tepat waktu di kelas Praktikum Backend"
  }'
```
**Contoh Respon (201 Created):**
```json
{
  "success": true,
  "message": "Data absensi berhasil ditambahkan",
  "data": {
    "id": 1,
    "nim": "240160221022",
    "namaMahasiswa": "Marsya Nurdrianti",
    "tanggal": "2026-11-02T00:00:00.000Z",
    "waktuMasuk": "07:55",
    "status": "Hadir",
    "keterangan": "Hadir tepat waktu di kelas Praktikum Backend"
  }
}
```

---

### 3. GET `/api/absensi` — Mengambil Semua Data Absensi
**Contoh cURL:**
```bash
# Mengambil seluruh data
curl -X GET http://localhost:3000/api/absensi

# Mengambil data dengan filter query
curl -X GET "http://localhost:3000/api/absensi?status=Hadir&nim=240160221022"
```
**Contoh Respon (200 OK):**
```json
{
  "success": true,
  "message": "Daftar absensi berhasil diambil",
  "total": 1,
  "data": [
    {
      "id": 1,
      "nim": "240160221022",
      "namaMahasiswa": "Marsya Nurdrianti",
      "tanggal": "2026-11-02T00:00:00.000Z",
      "waktuMasuk": "07:55",
      "status": "Hadir",
      "keterangan": "Hadir tepat waktu di kelas Praktikum Backend"
    }
  ]
}
```

---

### 4. GET `/api/absensi/:id` — Mengambil Detail Absensi
**Contoh cURL:**
```bash
curl -X GET http://localhost:3000/api/absensi/1
```
**Contoh Respon (200 OK):**
```json
{
  "success": true,
  "message": "Detail absensi berhasil diambil",
  "data": {
    "id": 1,
    "nim": "240160221022",
    "namaMahasiswa": "Marsya Nurdrianti",
    "tanggal": "2026-11-02T00:00:00.000Z",
    "waktuMasuk": "07:55",
    "status": "Hadir",
    "keterangan": "Hadir tepat waktu di kelas Praktikum Backend"
  }
}
```
**Jika ID Tidak Ditemukan (404 Not Found):**
```json
{
  "success": false,
  "message": "Data absensi dengan ID 999 tidak ditemukan"
}
```

---

### 5. PATCH `/api/absensi/:id` — Memperbarui Data Parsial
**Contoh cURL:**
```bash
curl -X PATCH http://localhost:3000/api/absensi/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Izin",
    "keterangan": "Izin menghadiri seminar akademik kampus"
  }'
```
**Contoh Respon (200 OK):**
```json
{
  "success": true,
  "message": "Data absensi berhasil diperbarui",
  "data": {
    "id": 1,
    "nim": "240160221022",
    "namaMahasiswa": "Marsya Nurdrianti",
    "tanggal": "2026-11-02T00:00:00.000Z",
    "waktuMasuk": "07:55",
    "status": "Izin",
    "keterangan": "Izin menghadiri seminar akademik kampus"
  }
}
```
**Jika Body Kosong (400 Bad Request):**
```json
{
  "success": false,
  "message": "Request body tidak boleh kosong. Minimal satu field harus disertakan untuk pembaruan"
}
```

---

### 6. DELETE `/api/absensi/:id` — Menghapus Data Absensi
**Contoh cURL:**
```bash
curl -i -X DELETE http://localhost:3000/api/absensi/1
```
**Respon (204 No Content):**
- HTTP Header Status: `204 No Content`
- Body: Kosong (*empty body*) sesuai spesifikasi standar RFC HTTP.

---

## 9. Penjelasan Kode Status HTTP (*HTTP Status Codes*)

| Kode Status | Kategori | Keterangan Penggunaan dalam Proyek |
|---|---|---|
| **`200 OK`** | Sukses | Permintaan `GET` atau `PATCH` berhasil diproses dan mengembalikan data yang diminta. |
| **`201 Created`** | Sukses Buat Data | Permintaan `POST` berhasil menyimpan entitas absensi baru ke database. |
| **`204 No Content`** | Sukses Tanpa Konten | Permintaan `DELETE` berhasil menghapus entitas tanpa perlu mengembalikan payload body. |
| **`400 Bad Request`** | Kesalahan Klien | Input request tidak lolos gerbang validasi (tipe data salah, nilai di luar ketentuan, field kosong, atau field tidak dikenal). |
| **`404 Not Found`** | Tidak Ditemukan | ID absensi yang dicari/diubah/dihapus tidak ditemukan di basis data atau endpoint URL tidak terdaftar. |
| **`500 Internal Server Error`** | Kesalahan Server | Terjadi kegagalan tak terduga pada server atau basis data tanpa membocorkan trace sensitif ke pengguna. |

---

## 10. Hasil Pengujian Otomatis (*Automated Testing*)

Proyek ini telah lulus verifikasi pengujian otomatis dengan dua skrip pengujian:

### A. Pengujian Integrasi API (22 Skenario)
Jalankan pengujian:
```powershell
node --experimental-strip-types test-api.ts
```
**Hasil:** `22/22 BERHASIL (PASS)` mencakup:
- Pengujian fungsional seluruh rute dasar dan CRUD (`/`, `/api/health`, `/api/absensi`).
- Pengujian negatif field kosong, format salah, status di luar ketentuan, payload asing, dan body kosong.
- Pengujian query filter (`status`, `nim`).
- Pengujian kebersihan status `204 No Content` dan verifikasi `404 Not Found` pasca penghapusan.

### B. Pengujian Persistensi Basis Data SQLite Siklus Restart (6 Tahap)
Jalankan pengujian:
```powershell
node --experimental-strip-types test-persistence.ts
```
**Hasil:** `6/6 TAHAP BERHASIL (PASS)` membuktikan:
- Data yang ditambahkan melalui `POST` tersimpan secara fisik ke file `prisma/dev.db`.
- Server Express sesi 1 dimatikan secara total (`server.close()`).
- Server Express sesi 2 dinyalakan ulang pada port baru.
- Data yang telah diinput sebelumnya **tetap utuh dan dapat diakses** pada server sesi 2, membuktikan basis data bersifat non-volatile.



---

## Tugas Ketahanan Operasional — SI-VA

**Nama:** Marsya Nurdrianti  
**NIM:** 240160221022  
**Project:** Sistem Informasi Absensi Mahasiswa

## Lapisan ketahanan yang diterapkan

1. `AppError` (`src/errors.ts`) menjadi bentuk error aplikasi dengan `statusCode`, `code`, `message`, dan opsional `details`. Kode utama: `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `DATABASE_ERROR`, dan `INTERNAL_ERROR`.
2. `notFound` dan `errorHandler` (`src/middleware.ts`) dipasang setelah seluruh route. Error JSON tidak valid, error aplikasi, dan error tak terduga diproses terpusat. Detail internal tidak dikirim ke client.
3. Pemetaan Prisma: `P2002` → 409 `CONFLICT`; `P2025` → 404 `NOT_FOUND`; `P2003` → 400 `VALIDATION_ERROR`; kode Prisma lain yang dikenali → 500 `DATABASE_ERROR`.
4. Logger JSON terstruktur (`src/logger.ts`) mencatat timestamp, level, event, request ID, status, dan durasi. Field yang mengandung password, token, authorization, cookie, secret, atau API key disamarkan menjadi `[REDACTED]`.
5. Middleware request (`src/middleware.ts`) menetapkan `X-Request-Id` dan mencatat durasi request dalam milidetik. Request ID dari client diterima hanya jika formatnya aman; selain itu dibuat UUID baru.
6. Konfigurasi (`src/config.ts`) memvalidasi `PORT` (1–65535), `DATABASE_URL` (SQLite `file:`), dan `LOG_LEVEL` (`info`, `warn`, `error`, `silent`).
7. Server (`src/server.ts`) menangani `SIGINT` dan `SIGTERM`, menutup HTTP server, memutus Prisma, dan memiliki batas waktu shutdown 10 detik. Kegagalan proses fatal dicatat dan memicu penghentian terkendali.

## Menjalankan project

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma generate
npm run dev
```

Jalankan pada terminal terpisah. `prisma/migrations/` harus ikut commit; `.env`, `node_modules/`, file database lokal, dan client hasil generate tidak boleh di-commit.

## Uji jalur sukses dan kegagalan

Contoh jalur sukses:

```bash
curl -i http://localhost:3000/api/health
curl -i http://localhost:3000/api/absensi
```

Contoh jalur kegagalan:

```bash
curl -i http://localhost:3000/api/absensi/999999
curl -i http://localhost:3000/rute-tidak-ada
curl -i -H 'Content-Type: application/json' -d '{invalid' http://localhost:3000/api/absensi
```

Pastikan respons kegagalan memiliki `success: false`, `code`, `message`, dan `requestId`; header `X-Request-Id` juga harus ada. Catat hasil nyata dari terminal dan log server di bawah ini sebelum membuat Pull Request.

| Skenario | Status yang diharapkan | Kode | Bukti log |
|---|---:|---|---|
| `GET /api/health` saat DB aktif | 200 | — | `http.request`, status 200 |
| `GET /api/absensi/999999` | 404 | `NOT_FOUND` | `http.error` bila error dilempar ke handler; request tetap tercatat |
| Endpoint tidak terdaftar | 404 | `NOT_FOUND` | `http.error` dan `http.request` |
| JSON tidak valid | 400 | `VALIDATION_ERROR` | `http.error` dan `http.request` |
| Duplikasi constraint Prisma (jika constraint tersedia) | 409 | `CONFLICT` | `http.error` dengan `prismaCode: P2002` |

**Catatan:** tabel di atas berisi ekspektasi pengujian, bukan klaim bahwa pengujian sudah dijalankan. Isi bukti log dan status aktual setelah menjalankan project pada komputer sendiri. Pada controller, validasi input yang dilakukan langsung menghasilkan `VALIDATION_ERROR`; error yang dilempar service diteruskan ke error handler terpusat.

## Uji redaksi logger

Pemanggilan logger internal yang membawa `password`, `token`, atau `authorization` seharusnya menampilkan `[REDACTED]`, bukan nilai aslinya. Jangan pernah mencatat seluruh header, body, atau objek user secara mentah.

## Uji environment dan shutdown

- Ubah `PORT=abc`, lalu jalankan server: proses harus gagal saat validasi konfigurasi dengan pesan yang jelas.
- Set `LOG_LEVEL=warn`: log event info tidak ditampilkan; warning dan error tetap ditampilkan.
- Jalankan server lalu tekan `Ctrl+C`: log `server.shutdown.started` dan `server.shutdown.completed` diharapkan muncul.

## Checklist sebelum push

- [ ] `npm install` berhasil.
- [ ] `npx prisma migrate dev` berhasil.
- [ ] `npx prisma generate` berhasil.
- [ ] Jalur sukses dan kegagalan diuji dan hasil aktual dicatat.
- [ ] `node_modules/`, `.env`, `prisma/dev.db`, dan `generated/` tidak ikut commit.
- [ ] `prisma/migrations/` tetap ikut commit.
- [ ] Commit dan push ke branch NIM, lalu buat Pull Request.


---

# 11. Dokumentasi OpenAPI dan Demo Integrasi Client

Dokumentasi API dibuat menggunakan **OpenAPI 3.1.0** dan disesuaikan dengan route serta validasi pada mini project Sistem Informasi Absensi Mahasiswa.

## Endpoint yang didokumentasikan

| Method | Endpoint | Fungsi | Status response |
|---|---|---|---|
| GET | `/api/health` | Memeriksa API dan koneksi database | 200, 500 |
| GET | `/api/absensi` | Mengambil daftar absensi; filter `nim`, `status`, `tanggal` | 200, 400, 500 |
| POST | `/api/absensi` | Menambahkan data absensi | 201, 400, 500 |
| GET | `/api/absensi/{id}` | Mengambil detail absensi | 200, 400, 404, 500 |
| PATCH | `/api/absensi/{id}` | Memperbarui data absensi secara parsial | 200, 400, 404, 500 |
| DELETE | `/api/absensi/{id}` | Menghapus data absensi | 204, 400, 404, 500 |

Dokumen kontrak berada pada `src/docs/openapi.ts`. Route dokumentasi berada pada `src/docs/docs.routes.ts`. Skema berulang seperti `Absensi`, `AbsensiCreate`, `AbsensiUpdate`, `StatusAbsensi`, dan `ErrorResponse` diletakkan pada `components.schemas` serta digunakan kembali melalui `$ref`.

## Skema error dan request ID

Response error menggunakan bentuk berikut:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Pesan kesalahan yang aman untuk client",
  "requestId": "id-request-dari-server"
}
```

`code` berisi kode stabil seperti `VALIDATION_ERROR`, `NOT_FOUND`, `DATABASE_ERROR`, atau `INTERNAL_ERROR`. `requestId` dikirim pada body error dan header `X-Request-Id`, sehingga request dapat dicari pada log server. Detail internal database dan stack trace tidak dikirim ke client.

## Cara menjalankan project

Pastikan menggunakan **Node.js 22.12 atau lebih baru**. Jalankan perintah dari folder project `Marsya-Nurdrianti-240160221022/pertemuan-14/tugas-dokumentasi-api`.

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm start
```

Server berjalan secara default pada `http://localhost:3000`. Jika database belum pernah dibuat, perintah migrasi akan membuat database lokal berdasarkan skema Prisma.

## Melihat dokumentasi API

Buka alamat berikut setelah server aktif:

- **Swagger UI:** http://localhost:3000/docs
- **Dokumen OpenAPI JSON:** http://localhost:3000/openapi.json

Swagger UI memuat kontrak yang sama dengan file OpenAPI yang disediakan oleh server.

## Menjalankan demo client

Biarkan server tetap berjalan, kemudian buka terminal kedua pada folder project dan jalankan:

```bash
npm run client
```

Client pada `api-client.ts` akan: (1) mengambil dokumen `/openapi.json`; (2) memeriksa versi dan struktur kontrak; (3) mengirim request `GET /api/health`; (4) mengirim request `GET /api/absensi`; (5) memastikan status HTTP tercantum pada kontrak; dan (6) memvalidasi field wajib serta tipe data response sebelum menggunakan data. Dua request tersebut merupakan minimal dua request yang diminta pada tugas.

Jika server menggunakan alamat/port berbeda, atur environment variable `BASE_URL`, contoh: `BASE_URL=http://localhost:3001 npm run client`.

## Hasil pengujian aktual (2026-12-29)

Dijalankan dengan Node.js `v24.15.0`, Prisma `7.10.1`, dan database SQLite sementara `prisma/p14-test-temp.db` (migrasi `20261102101455_init`, dihapus setelah pengujian):

- `npm run typecheck` → **PASS** (0 error TypeScript).
- `node --experimental-strip-types test-api.ts` → **22/22 PASS**.
- `node --experimental-strip-types test-persistence.ts` → **6/6 PASS**.
- Kontrak error `GET /api/absensi/abc` (header `x-request-id: p14-req-check`) → **`400`**, header `x-request-id: p14-req-check`, body:
  `{"success":false,"code":"VALIDATION_ERROR","message":"ID absensi harus berupa bilangan bulat positif","requestId":"p14-req-check"}`.
- `GET /docs` → **`200 text/html; charset=utf-8`**.
- Demo `api-client.ts` terhadap server lokal port `3414`:

```text
✓ Kontrak terbaca: Sistem Informasi Absensi Mahasiswa API v1.0.0
✓ GET /api/health: HTTP 200, schema response valid
✓ GET /api/absensi: HTTP 200, schema response valid
Jumlah data absensi yang diterima: 0
Demo integrasi selesai: minimal dua request berhasil diperiksa berdasarkan kontrak OpenAPI.
```

## Pemeriksaan sebelum pengumpulan

```bash
npm test
npm run typecheck
```

Pastikan hasil perintah dicatat berdasarkan keluaran aktual di komputer sebelum push. Jangan mengklaim test berhasil jika belum dijalankan. File `node_modules/`, `.env`, database lokal `*.db`, dan folder hasil generate `generated/` tidak boleh ikut di-commit. File `.env.example` dan folder `prisma/migrations/` tetap disimpan di repository.

## Catatan kesesuaian kontrak

Kontrak mencakup seluruh status yang digunakan oleh controller, service, dan middleware saat ini. Validasi langsung pada controller menghasilkan `400`, pencarian ID yang tidak tersedia menghasilkan `404`, dan kegagalan internal/database diteruskan ke error handler sebagai `500`. Operasi DELETE yang berhasil menghasilkan `204` tanpa response body. Request ID dilengkapi oleh middleware untuk semua response error.
