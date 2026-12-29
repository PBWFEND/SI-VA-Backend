# Latihan 3 — Pengujian Conflict Error (`CONFLICT`)

## 1. Tujuan
Membuktikan bahwa assertion pengujian sebaiknya memeriksa `statusCode` (`409`) dan kode error (`CONFLICT`), bukan bergantung pada kalimat teks `message` yang sewaktu-waktu dapat diubah.

## 2. Langkah Pengerjaan
1. Memeriksa helper `AppError.conflict()` di [AppError.ts](../Tugas-Test-Suite-Endpoint/src/errors/AppError.ts) yang mengembalikan `statusCode: 409` dan `code: "CONFLICT"`, serta pemetaan Prisma `P2002` di [prismaErrorMapper.ts](../Tugas-Test-Suite-Endpoint/src/errors/prismaErrorMapper.ts).
2. Menyiapkan test yang hanya memeriksa `res.status === 409`, `body.code === "CONFLICT"`, dan `body.message.length > 0` tanpa mengunci teks kalimat tertentu.
3. Mengubah sementara teks default pada `AppError.conflict()` menjadi `"Pesan konflik diubah sementara untuk uji Latihan 3"`.
4. Menjalankan `npm test` dan mengamati apakah seluruh test tetap lulus.
5. Mengembalikan teks default ke `"Data sudah ada atau terjadi konflik"` dan menjalankan ulang `npm test`.

## 3. Potongan Kode Pengujian
```typescript
const res = await fetch(`http://127.0.0.1:${port}/conflict-check`);
assert.equal(res.status, 409);

const body = (await res.json()) as ErrorResponse;
assertRequestIdContract(res, body);
assert.equal(body.success, false);
assert.equal(body.code, "CONFLICT");
assert.ok(body.message.length > 0);
```

## 4. Hasil & Bukti Pengujian
- **Saat pesan `AppError.conflict` diubah sementara:**
  `npm test` tetap berakhir dengan **exit code 0 (`pass 35, fail 0`)**, termasuk `✔ Latihan 3 — Pengujian Conflict Error memeriksa code CONFLICT` dan `✔ memetakan Prisma P2002 nyata pada test.db menjadi 409 CONFLICT`.
- **Setelah pesan dikembalikan ke semula:**
  `npm test` kembali lulus seluruhnya (**`pass 35, fail 0`**).

## 5. Kesimpulan
Menguji `code: "CONFLICT"` dan HTTP status `409` membuat test suite lebih tahan terhadap perubahan copywriting pesan error UI/API tanpa mengorbankan akurasi validasi kontrak.
