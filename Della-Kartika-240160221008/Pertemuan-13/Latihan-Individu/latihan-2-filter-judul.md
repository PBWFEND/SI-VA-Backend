# Latihan 2 — Filter Teks Tidak Sensitif Huruf Besar dan Kecil

## 1. Tujuan
Membuktikan bahwa filter pencarian teks pada endpoint daftar data memberikan hasil konsisten tanpa membedakan huruf kecil, huruf kapital, maupun campuran (*case-insensitive*).

## 2. Langkah Pengerjaan & Penyesuaian Resource
1. Project ini menggunakan resource `absensi` (bukan `buku`), sehingga tidak memiliki field `judul`.
2. Field teks yang benar-benar tersedia pada skema `Absensi` dan relasi `Anggota` adalah `status`, `keterangan`, `anggota.nama`, `anggota.prodi`, dan `anggota.nim`.
3. Menambahkan parameter query opsional `?search=` dan `?status=` pada `GET /api/absensi` (serta `/absensi`) yang divalidasi oleh `validasiQueryAbsensi()` di [absensiValidation.ts](../Tugas-Test-Suite-Endpoint/src/validation/absensiValidation.ts) dan diproses case-insensitive di [absensiService.ts](../Tugas-Test-Suite-Endpoint/src/service/absensiService.ts).
4. Menguji pencarian kata `"praktikum"`, `"PRAKTIKUM"`, dan `"PrAkTiKuM"` pada data seed yang berisi keterangan `"Hadir tepat waktu pada praktikum pagi"`.

## 3. Potongan Kode Implementasi & Pengujian
```typescript
// absensiService.ts
const keyword = filter.search.trim().toLowerCase();
return rows.filter((item) => {
  const fields = [item.status, item.keterangan ?? "", item.anggota?.nama ?? "", item.anggota?.prodi ?? "", item.anggota?.nim ?? ""];
  return fields.some((field) => field.toLowerCase().includes(keyword));
});
```
```typescript
// latihan.test.ts
const lowerRes = await fetch(`${baseUrl}/api/absensi?search=praktikum`);
const upperRes = await fetch(`${baseUrl}/api/absensi?search=PRAKTIKUM`);
const mixedRes = await fetch(`${baseUrl}/api/absensi?search=PrAkTiKuM`);
assert.deepEqual(lowerBody.data, upperBody.data);
assert.deepEqual(lowerBody.data, mixedBody.data);
```

## 4. Hasil & Bukti Pengujian
- `✔ Latihan 2 — Filter ?search pada GET /api/absensi tidak sensitif huruf besar/kecil` (`pass`).
- Ketiga variasi pencarian mengembalikan tepat 1 data identik (`id: 1`).

## 5. Kesimpulan
Penerapan query `?search=` dengan normalisasi `.toLowerCase()` menjamin pencarian teks pada API Absensi bersifat *case-insensitive* dan deterministik.
