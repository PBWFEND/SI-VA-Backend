# Praktikum Pertemuan 14 — Dokumentasi API dan Integrasi Client

Nama: **Marsya Nurdrianti**  
NIM: **240160221022**  
Folder pengumpulan: **240160221022-MarsyaNurdrianti/Pertemuan-14/**

Contoh API perpustakaan yang menyajikan dokumen OpenAPI 3.1 pada `/openapi.json` dan menampilkan daftar endpoint pada `/docs`. Client pada `client.ts` memakai dokumen yang sama sebagai kontrak: status response diperiksa terhadap daftar status yang terdokumentasi, lalu body dicek terhadap skema sebelum data dipakai. Penyimpanan memakai `Map` agar test dapat mengosongkannya tanpa database.

## Prasyarat dan Menjalankan

- Node.js 22.12+; Node.js 24 LTS direkomendasikan.
- npm.

```bash
npm install
npm test
npm run typecheck
npm run latihan
```

Server untuk demonstrasi manual berjalan pada port `3014`:

```bash
npm start
curl -i http://localhost:3014/openapi.json
```

Buka `http://localhost:3014/docs` untuk melihat daftar endpoint. Jalankan server pada terminal pertama, lalu jalankan client pada terminal kedua:

```bash
npm run client
```

## Struktur Berkas

| Berkas | Peran |
|:-------|:------|
| `src/docs/openapi.ts` | Dokumen OpenAPI berisi `info`, `servers`, `paths`, dan `components` |
| `src/docs/skema.ts` | Pemeriksa skema sederhana untuk `type`, `required`, batas nilai, dan `$ref` |
| `src/docs/halaman.ts` | Pembentuk halaman HTML dari dokumen yang sama |
| `src/routes/docs.routes.ts` | Route `/openapi.json` dan `/docs` |
| `client.ts` | Client yang memeriksa status dan skema sebelum memakai response |
| `test-latihan-14.ts` | Bukti pemeriksaan enam butir latihan individu |
| `tests/unit/dokumen.test.ts` | Contoh skema, batas nilai, rujukan, dan kelengkapan operasi |
| `tests/integration/integrasi.test.ts` | Kesesuaian response nyata dengan dokumen |
| `tests/helpers.ts` | Server port 0, `fetch`, pembacaan body, dan pengosongan penyimpanan |

## Alur Integrasi Client

1. Client membaca `/openapi.json` dan memastikan dokumen berbentuk objek.
2. Untuk setiap request, client memeriksa apakah status yang diterima tercantum pada operasi yang bersangkutan.
3. Body response dicek terhadap skema pada `components.schemas` memakai `$ref`.
4. Data yang lolos pemeriksaan baru dipakai; yang gagal menghentikan alur dengan pesan jelas.

## Endpoint yang Didokumentasikan

| Method dan path | Status sukses | Status error |
|:----------------|:--------------|:-------------|
| `GET /health` | 200 | — |
| `GET /api/buku` | 200 | 400 |
| `GET /api/buku/{id}` | 200 | 400, 404 |
| `POST /api/buku` | 201 | 400, 409 |
| `GET /openapi.json` | 200 | — |
| `GET /docs` | 200 | — |

## Hasil Latihan Individu Pertemuan 14

1. Menambahkan field opsional `penerbit` pada skema `Buku` dan `BukuBaru`, beserta validasi input dan contoh.
2. Mendokumentasikan status `429` pada `POST /api/buku`. Status ini merupakan dokumentasi latihan; rate limiter belum dipasang pada endpoint.
3. Mengubah contoh `ResponsError` menjadi `code: "INTERNAL"` dan memeriksa bahwa contoh lolos `cocokSkema()`.
4. Mengubah `maxLength` judul pada dokumen menjadi `50` tanpa mengubah validasi server yang masih menerima sampai `100` karakter. Ini sengaja menunjukkan risiko *contract drift*: input 80 karakter diterima server tetapi tidak sesuai kontrak dokumen.
5. Client membuat judul dengan akhiran timestamp agar `npm run client` dapat dijalankan dua kali tanpa konflik data. Jalankan server pada terminal pertama, kemudian jalankan `npm run client` dua kali pada terminal kedua.
6. Menambahkan dokumentasi `DELETE /api/buku/{id}` dengan status `204` tanpa body dan `404`. Endpoint DELETE hanya didokumentasikan, belum diimplementasikan.

Skrip bukti latihan: `npm run latihan` atau `node --experimental-strip-types test-latihan-14.ts`.

## Hasil Pengujian Aktual (2026-12-29)

Dijalankan dengan Node.js `v24.15.0` setelah `npm ci` (`78 packages`):

- `npm run typecheck` → **PASS** (0 error TypeScript).
- `npm test` → **`tests 24, pass 24, fail 0, skipped 0`** (`488.1393ms`).
- `npm run latihan` → **Exit `0`**: `Lulus: pemeriksaan latihan 1, 2, 3, 4, dan 6. Butir 5: jalankan client dua kali pada server aktif.`
- `client.ts` dijalankan **dua kali** terhadap server lokal port `3014`:

```text
--- CLIENT RUN 1 ---
1. Kontrak: OpenAPI 3.1.0, 5 path
2. Kesehatan: status 200
3. Buat buku: status 201
4. Daftar buku: status 200
5. Detail buku: status 200
6. Validasi gagal: status 400, skema error sesuai
7. Contoh skema benar: true
8. Contoh skema salah: false
--- CLIENT RUN 2 ---
1. Kontrak: OpenAPI 3.1.0, 5 path
2. Kesehatan: status 200
3. Buat buku: status 201
4. Daftar buku: status 200
5. Detail buku: status 200
6. Validasi gagal: status 400, skema error sesuai
7. Contoh skema benar: true
8. Contoh skema salah: false
```

## Batasan

Pemeriksa di `src/docs/skema.ts` hanya mencakup sebagian kata kunci JSON Schema. Kata kunci seperti `oneOf`, `pattern`, dan `format` tercantum pada dokumen tetapi tidak ikut diperiksa, sehingga hasil lulus tidak setara dengan validator OpenAPI penuh. Halaman `/docs` juga bukan Swagger UI; halaman ini dibentuk langsung dari dokumen supaya praktikum tetap berjalan tanpa paket tambahan. Swagger UI dapat memakai berkas JSON dari `/openapi.json` jika diperlukan pada mini project.
