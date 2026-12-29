# Latihan 4 — Validasi Teks 101 Karakter

## 1. Tujuan
Memastikan input teks yang melampaui batas maksimal (101 karakter) ditolak oleh API dengan HTTP `400`, kode error validasi `VALIDATION_ERROR`, dan `details` sesuai kontrak response.

## 2. Langkah Pengerjaan & Penyesuaian Resource
1. Karena project menggunakan resource `absensi` (tidak memiliki field `judul`), field teks bebas yang paling relevan adalah `keterangan`.
2. Pada [absensiValidation.ts](../Tugas-Test-Suite-Endpoint/src/validation/absensiValidation.ts), ditetapkan aturan `MAX_KETERANGAN_LENGTH = 100` pada `validasiInputPostAbsensi()` dan `validasiInputPatchAbsensi()`.
3. Jika `keterangan.trim().length > 100`, fungsi validasi melempar `AppError.validationError("Keterangan absensi maksimal 100 karakter", { field: "keterangan", maxLength: 100, actualLength })`.
4. Membuat test unit dan test integrasi (`POST /api/absensi`) dengan input `"k".repeat(101)`.

## 3. Potongan Kode Pengujian
```typescript
const res = await fetch(`${baseUrl}/api/absensi`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    anggotaId: 1,
    tanggal: "2026-12-08T00:00:00.000Z",
    status: "Hadir",
    keterangan: "k".repeat(101),
  }),
});

assert.equal(res.status, 400);
const body = (await res.json()) as ErrorResponse;
assertRequestIdContract(res, body);
assert.equal(body.success, false);
assert.equal(body.code, "VALIDATION_ERROR");
assert.deepEqual(body.details, {
  field: "keterangan",
  maxLength: 100,
  actualLength: 101,
});
```

## 4. Hasil & Bukti Pengujian
- Unit test: `✔ menolak keterangan sepanjang 101 karakter dengan HTTP 400 dan details panjang` (`pass`).
- Integration test: `✔ Latihan 4 — Validasi field keterangan 101 karakter ditolak dengan HTTP 400 VALIDATION_ERROR` (`pass`).

## 5. Kesimpulan
Validasi batas panjang 100 karakter pada field `keterangan` berjalan baik di lapisan unit maupun integrasi HTTP, menolak input 101 karakter dengan HTTP `400 VALIDATION_ERROR`.
