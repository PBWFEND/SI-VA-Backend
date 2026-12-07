# Latihan Individu — Pertemuan 14 (Dokumentasi API dan Integrasi Client)

- **Nama**: Nabilla Natasya Putri
- **NIM**: 240160221029
- **Studi Kasus**: Sistem Informasi Absensi Organisasi/Mahasiswa

## Pembahasan 6 Soal Latihan Modul P14

1. **Penambahan/Validasi Field Opsional pada Skema Absensi (`keterangan`)**
   - Field `keterangan` didefinisikan dengan tipe `["string", "null"]` dan `maxLength: 255` pada `Absensi`, `AbsensiBaru`, dan `AbsensiUpdate` di `src/docs/openapi.ts`, tidak termasuk array `required`, serta diuji baik saat diisi maupun diabaikan melalui `cocokSkema()`.

2. **Dokumentasi Status `429` (`TOO_MANY_REQUESTS`) pada `POST`**
   - Endpoint `POST /absensi`, `POST /auth/register`, dan `POST /auth/login` mendokumentasikan respons `"429": { "$ref": "#/components/responses/TooManyRequests" }` sesuai konfigurasi `express-rate-limit` aktif di backend.

3. **Pengujian Contoh `ResponsError` dengan `code: "INTERNAL"`**
   - Enum `code` pada `components.schemas.ResponsError` menyertakan `"INTERNAL"`, dan contoh objek `{ success: false, code: "INTERNAL", message: "...", requestId: "..." }` lolos validasi `cocokSkema()`.

4. **Mengubah `maxLength` Hanya di Dokumen Tanpa Mengubah Validasi Server (Risiko *Contract Drift*)**
   - Apabila `maxLength` pada dokumen `AbsensiBaru.properties.nama` diturunkan sepihak menjadi `50` sementara server tetap menerima hingga `100` karakter, uji contoh (`example`) dengan string pendek masih terlihat lulus. Namun ketika server menerima input 80 karakter dari user nyata, client yang berpatokan pada dokumen akan menganggap kontrak menyimpang. Hal inilah yang membuktikan mengapa **integration test client-vs-server** wajib mendampingi unit test dokumen.

5. **Menjalankan `npm run client` Dua Kali Berturut-turut**
   - Setiap eksekusi `npm run client` memakai email & NIM berstempel waktu unik (`client.<timestamp>@example.com`), sehingga eksekusi berulang tidak bertabrakan dengan data `register` sebelumnya dan konsisten menghasilkan status `201`/`200`/`404` yang tervalidasi penuh terhadap `/openapi.json`.

6. **Dokumentasi Endpoint `DELETE /absensi/{id}` (`204` dan `404`)**
   - Operasi `delete` pada `/absensi/{id}` di `src/docs/openapi.ts` mendokumentasikan `"204"` tanpa body serta `"404": { "$ref": "#/components/responses/NotFound" }` beserta header `X-Request-Id`.

## Menjalankan Skrip Bukti Latihan
```bash
node --experimental-strip-types test-latihan-14.ts
```
