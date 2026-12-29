# Latihan 1 — Pengujian Endpoint DELETE

## 1. Tujuan
Memastikan endpoint penghapusan data (`DELETE /api/absensi/:id`) menghapus data yang ditemukan dengan respons HTTP `204 No Content` tanpa body JSON, dan mengembalikan HTTP `404 Not Found` apabila data tidak ditemukan.

## 2. Langkah Pengerjaan & Penyesuaian Resource
1. Memeriksa route pada project utama di [absensiRoutes.ts](../Tugas-Test-Suite-Endpoint/src/routes/absensiRoutes.ts) dan [app.ts](../Tugas-Test-Suite-Endpoint/src/app.ts).
2. Resource yang tersedia adalah `absensi`, dengan endpoint `DELETE /api/absensi/:id` (dan `/absensi/:id`). Tidak dibuat resource `buku` baru karena tidak ada di project.
3. Menulis test integrasi pada [latihan.test.ts](../Tugas-Test-Suite-Endpoint/tests/integration/latihan.test.ts) serta [absensi.test.ts](../Tugas-Test-Suite-Endpoint/tests/integration/absensi.test.ts) untuk menguji:
   - Penghapusan ID valid (`id = 2`) menghasilkan HTTP `204` dan body teks kosong (`""`).
   - Permintaan ulang `GET /api/absensi/2` setelah dihapus mengembalikan HTTP `404` untuk memastikan data benar-benar terhapus di `test.db`.
   - Penghapusan ID yang tidak ada (`9999`) menghasilkan HTTP `404` dengan kode `NOT_FOUND`.

## 3. Potongan Kode Pengujian
```typescript
it("Latihan 1 — DELETE /api/absensi/:id mengembalikan 204 tanpa body dan 404 saat data tidak ditemukan", async () => {
  const deleteOk = await fetch(`${baseUrl}/api/absensi/2`, { method: "DELETE" });
  assert.equal(deleteOk.status, 204);
  assert.equal(await deleteOk.text(), "");

  const afterDelete = await fetch(`${baseUrl}/api/absensi/2`);
  assert.equal(afterDelete.status, 404);

  const deleteMissing = await fetch(`${baseUrl}/api/absensi/9999`, { method: "DELETE" });
  assert.equal(deleteMissing.status, 404);
  const bodyMissing = (await deleteMissing.json()) as ErrorResponse;
  assertRequestIdContract(deleteMissing, bodyMissing);
  assert.equal(bodyMissing.code, "NOT_FOUND");
});
```

## 4. Hasil & Bukti Pengujian
- `✔ Latihan 1 — DELETE /api/absensi/:id mengembalikan 204 tanpa body dan 404 saat data tidak ditemukan` (`pass`).
- `✔ [Positif] menghapus data absensi dengan 204 tanpa body dan data tidak lagi ditemukan` (`pass`).
- `✔ [Negatif 1] mengembalikan 404 NOT_FOUND (Prisma P2025) saat menghapus ID tidak ada` (`pass`).

## 5. Kesimpulan
Endpoint `DELETE /api/absensi/:id` bekerja sesuai kontrak REST API: menghapus record di database dengan status `204` tanpa body, serta mengembalikan `404 NOT_FOUND` bila ID tidak tersedia.
