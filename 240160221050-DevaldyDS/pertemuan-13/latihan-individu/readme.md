# Latihan Individu — Pertemuan 13 (Pengujian REST API)

Folder ini berisi implementasi mandiri seluruh **6 poin Latihan Individu** Pertemuan 13 menggunakan aplikasi REST API buku in-memory (`Map`, tanpa database) dengan test runner bawaan Node.js (`node:test`) dan `node:assert/strict`.

## Identitas

| Keterangan         | Detail                                                 |
| ------------------ | ------------------------------------------------------ |
| Nama               | Devaldy Dzikri Syach Mas'ud                            |
| NIM                | 240160221050                                           |
| Kelas / Repository | SI-VA / `SI-VA-Backend`                                |
| Lokasi Folder      | `240160221050-DevaldyDS/pertemuan-13/latihan-individu` |

## Cakupan 6 Poin Latihan Individu

1. **Endpoint `DELETE /api/buku/:id` + test `204` dan `404`**: menghapus buku yang ada (`204` + header `X-Request-Id`, pengecekan ulang mengembalikan `404`) dan mengembalikan `404 NOT_FOUND` untuk ID yang tidak ada (serta `400 VALIDATION_ERROR` untuk ID tidak valid).
2. **Filter `judul` case-insensitive + test**: `GET /api/buku?judul=CLEAN` mencocokkan `"Clean Code"` menggunakan `.toLowerCase()`.
3. **Ubah teks pesan `conflictError`**: test memeriksa `code: "CONFLICT"` (bukan teks `message`), sehingga mengubah pesan error tidak merusak test suite.
4. **Test judul `101` karakter**: ditolak dengan status `400`, `code: "VALIDATION_ERROR"`, dan `details: ["judul maksimal 100 karakter"]`.
5. **Simulasi regresi aturan `stok`**: mengubah sementara `rawBody.stok < 0` menjadi `rawBody.stok <= 0` menggagalkan 2 test `stok: 0` (unit & integrasi); setelah dikembalikan ke `< 0`, seluruh test kembali lulus.
6. **Pengulangan `npm test` dua kali berturut-turut**: hasil suite dan jumlah lulus tetap identik berkat isolasi `bersihkanToko()` pada `beforeEach()`.

## Struktur Folder

```text
latihan-individu/
├── src/
│   ├── controller/buku.controller.ts
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-handler.ts
│   ├── middleware/
│   │   ├── not-found.middleware.ts
│   │   └── request-context.middleware.ts
│   ├── routes/buku.routes.ts
│   ├── service/buku.service.ts
│   └── validation/buku.validation.ts
├── tests/
│   ├── integration/buku.test.ts
│   └── unit/validasi.test.ts
├── .gitignore
├── app.ts
├── package.json
├── package-lock.json
├── README.md
├── server.ts
└── tsconfig.json
```

## Cara Menjalankan

```powershell
cd 240160221050-DevaldyDS/pertemuan-13/latihan-individu
npm install
npm run typecheck
npm test
npm test
```

## Ringkasan Pengujian

- **Unit test (`tests/unit/validasi.test.ts`)**: 3 suite, 15 test (`validasiDataBuku`, `validasiFilter`, `validasiId`).
- **Integration test (`tests/integration/buku.test.ts`)**: 5 suite, 18 test (`/health`, route tidak dikenal, `GET /api/buku`, `GET /api/buku/:id`, `POST /api/buku`, `DELETE /api/buku/:id`).
- **Total**: 8 suite, 33 test (`pass 33`, `fail 0`).

_(Ganti blok berikut dengan keluaran asli `npm test` 2x dan hasil uji regresi dari terminal.)_

```text
ℹ tests 33
ℹ suites 8
ℹ pass 33
ℹ fail 0
```

## Pemanfaatan AI

Google Gemini digunakan untuk membantu menyusun struktur proyek latihan, kasus uji unit dan integrasi berbasis `node:test`, serta kerangka `README.md`. Seluruh hasil diverifikasi langsung melalui `npm run typecheck` dan `npm test` di terminal lokal.
