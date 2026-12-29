# Test Suite Endpoint Utama — Sistem Informasi Absensi Mahasiswa

**Mahasiswa:** Marsya Nurdrianti  
**NIM:** 240160221022  
**Kelas:** SI-VA

Folder ini berisi test suite otomatis untuk backend Absensi yang berada pada folder `pertemuan-12/tugas`. Test menggunakan `node:test`, `node:assert/strict`, dan Fetch API bawaan Node.js.

## Endpoint yang diuji

| Endpoint | Positif | Negatif |
|---|---:|---:|
| `GET /api/absensi` | 1 | 2 |
| `GET /api/absensi/:id` | 1 | 2 |
| `POST /api/absensi` | 1 | 2 |
| **Jumlah kasus endpoint** | **3** | **6** |

Pengujian tambahan:
- Kontrak response error: memeriksa HTTP 400, `success=false`, `code=VALIDATION_ERROR`, `message`, `requestId`, dan header `X-Request-Id`.
- Repeatability: dua permintaan filter yang identik harus menghasilkan daftar ID dan jumlah data yang sama.
- Data uji dibuat dengan NIM unik dan dibersihkan setelah test, sehingga pengujian aman dijalankan berulang kali.

**Total: 11 test** (9 kasus endpoint + 1 kontrak response + 1 repeatability).

## Struktur folder

```text
tugas-test-suite/
├── package.json
├── README.md
├── test-endpoints.test.ts
└── postman/
    ├── collections/
    │   └── Absensi-Test-Suite.postman_collection.json
    └── environments/
        └── Absensi-Local.postman_environment.json
```

## Prasyarat

- Node.js versi 22 atau lebih baru (disarankan Node.js 24).
- Folder backend `pertemuan-12/tugas` tersedia sebagai folder saudara dari `pertemuan-13`.
- Database SQLite dan Prisma Client sudah disiapkan pada backend.

> Jalur import test saat ini mengasumsikan struktur `pertemuan-12` dan `pertemuan-13` berada di bawah folder induk yang sama. Jika nama folder berbeda, sesuaikan import di `test-endpoints.test.ts`.

## Cara menjalankan

### 1. Siapkan backend (cukup sekali)

Buka terminal pada folder backend `pertemuan-12/tugas`:

```bash
npm install
```

Jika belum memiliki `.env`, salin template:

```powershell
Copy-Item .env.example .env
```

Pastikan `.env` menggunakan konfigurasi lokal yang sesuai, misalnya:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3000
```

Generate Prisma Client:

```bash
npm run prisma:generate
```

Jika database belum memiliki tabel, jalankan migrasi sesuai petunjuk README backend:

```bash
npm run prisma:migrate
```

### 2. Jalankan test suite

Buka terminal baru pada folder `pertemuan-13/tugas-test-suite`, lalu jalankan:

```bash
npm test
```

Test membuat server Express sementara pada port acak, sehingga tidak perlu menjalankan `npm start` secara terpisah. Test terhubung ke database SQLite backend yang dikonfigurasi pada proyek.

## Hasil pengujian aktual (`npm test` dua kali)

Dijalankan pada `2026-12-29` dengan Node.js `v24.15.0` menggunakan database SQLite sementara `pertemuan-12/tugas/prisma/p13-test-temp.db` (migrasi `20261102101455_init`, dihapus setelah pengujian):

### Eksekusi 1
```text
ℹ tests 11
ℹ suites 4
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 685.7618
```

### Eksekusi 2
```text
ℹ tests 11
ℹ suites 4
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 715.196
```

Seluruh 11 test lulus pada kedua eksekusi (`GET /api/absensi`, `GET /api/absensi/:id`, `POST /api/absensi`, kontrak `requestId: "test-contract-001"`, dan repeatability).

**Catatan Newman:** Koleksi dan environment Postman sudah tersedia di `postman/collections/Absensi-Test-Suite.postman_collection.json` dan `postman/environments/Absensi-Local.postman_environment.json`, namun CLI **Newman belum dijalankan** pada lingkungan ini.

## Catatan

- Jangan commit `node_modules/`, `.env`, atau file database `*.db`.
- Test memakai data dengan NIM khusus `TEST-...` dan menghapus data yang dibuatnya saat selesai.
- Jalankan test pada database pengembangan/lokal, bukan database produksi.
- Jika test gagal karena `generated/client.ts` belum ada, jalankan `npm run prisma:generate` dari folder backend.
- Jika test gagal mengimpor backend, periksa kembali nama dan posisi folder `pertemuan-12` serta `pertemuan-13`.
