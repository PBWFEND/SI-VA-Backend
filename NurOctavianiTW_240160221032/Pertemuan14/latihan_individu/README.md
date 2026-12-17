# Latihan Individu — Pertemuan 14
## Field Opsional, Status `429`, Variasi `ResponsError`, Sinkronisasi Dokumen, dan Uji Client

**Nama:** Nur Octaviani Tri Wulandari  
**NIM:** 240160221032  
**Studi Kasus:** Sistem Informasi Perpustakaan

---

## 1. Penambahan Field Opsional `penerbit` pada `Buku` & `BukuBaru`

- Pada `prisma/schema.prisma`, model `Buku` ditambahkan kolom opsional `penerbit String?`.
- Pada `src/validation/perpustakaan.validation.ts`, `penerbit` divalidasi opsional (jika dikirim harus string 1–80 karakter) untuk `POST /buku` dan `PATCH /buku/:id`.
- Pada `src/docs/openapi.ts`, properti `penerbit` (`type: "string"`, `minLength: 1`, `maxLength: 80`) ditambahkan ke `Buku`, `BukuBaru`, dan `BukuUpdate` beserta contohnya agar tetap sinkron dengan kode validasi.

---

## 2. Dokumentasi Status `429` dan `DELETE` (`204`/`404`)

- Status `429 Too Many Requests` dengan kode `RATE_LIMITED` (`$ref: #/components/responses/ResponsRateLimited`) didokumentasikan pada `/auth/register`, `/auth/login`, `POST /buku`, dan `POST /anggota`.
- Operasi `DELETE /buku/{id}` dan `DELETE /anggota/{id}` didokumentasikan lengkap beserta status `204 No Content`, `400`, `401`, `403`, dan `404`.

---

## 3. Pengujian Variasi `ResponsError` & Sinkronisasi Validasi vs Dokumentasi

- Unit test (`tests/unit/dokumen.test.ts`) menguji variasi `ResponsError` (`VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL`), memeriksa validitas seluruh contoh di `components.schemas`, dan memastikan batas `maxLength`/`minimum` pada dokumen cocok dengan aturan validasi.
- Mengubah batas `maxLength` di dokumen saja tanpa mengubah aturan validasi berbahaya karena contoh yang pendek tetap lulus unit test, tetapi client akan memercayai batas yang salah terhadap perilaku aktual API. Oleh karena itu, perubahan aturan harus dilakukan serentak pada validasi, dokumen OpenAPI, dan test.

---

## 4. Eksekusi `npm run client` Dua Kali Berturut-turut

Client berbasis kontrak (`client.ts`) dijalankan dua kali terhadap server aktif pada port `3014`:
- Setiap run melakukan registrasi akun unik, login untuk memperoleh JWT, mempromosikan/menguji atau membaca `GET /api/health`, `GET /buku`, `GET /buku/{id}`, serta kasus negatif `GET /buku/999999` (`404 NOT_FOUND`) dan memvalidasi setiap status + skema terhadap `dokumenOpenAPI`.
- Kedua eksekusi selesai bersih (**exit code 0**) dengan seluruh pemeriksaan kontrak lulus.

> Bukti keluaran aktual `npm test` dan `npm run client` tercantum pada [README.md](../tugas_dokumentasi_api/README.md).
