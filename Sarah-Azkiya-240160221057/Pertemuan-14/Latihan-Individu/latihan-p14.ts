/**
 * Latihan Individu Pertemuan 14 — Dokumentasi API & Integrasi Client (§19)
 * Mahasiswa: Sarah Azkiya (NIM: 240160221057)
 *
 * Memverifikasi:
 * 1. Field opsional penerbit pada BukuBaru dan Buku
 * 2. Penambahan status 429 pada salinan dokumen untuk latihan
 * 3. Contoh ResponsError dengan code INTERNAL diterima oleh cocokSkema
 * 4. Pembuktian ketidaksinkronan jika maxLength diubah menjadi 50 pada doc sementara kode tetap 100
 * 5. Dokumentasi DELETE /api/buku/{id} (204 dan 404)
 */
import assert from "node:assert/strict";
import { dokumenOpenAPI } from "../Tugas-Dokumentasi-API/src/docs/openapi.ts";
import { cocokSkema } from "../Tugas-Dokumentasi-API/src/docs/skema.ts";
import { validasiDataBuku } from "../Tugas-Dokumentasi-API/src/validation/buku.validation.ts";

const schemas = dokumenOpenAPI.components.schemas;

// 1. Field opsional penerbit pada BukuBaru & Buku
assert.ok(schemas.Buku.properties?.penerbit);
assert.ok(schemas.BukuBaru.properties?.penerbit);
const bukuDenganPenerbit = validasiDataBuku({
  judul: "Clean Code",
  penulis: "Robert Martin",
  penerbit: "Prentice Hall",
  tahun: 2008,
  stok: 5,
});
assert.equal(bukuDenganPenerbit.penerbit, "Prentice Hall");
console.log("[PASS] 1. Field opsional 'penerbit' tersedia di skema dan validasi");

// 2. Uji penambahan status 429 pada salinan operasi POST /api/buku
const postBukuClone = structuredClone(dokumenOpenAPI.paths["/api/buku"].post);
postBukuClone.responses["429"] = {
  description: "Terlalu banyak permintaan dalam jendela waktu tertentu",
};
assert.ok(postBukuClone.responses["429"]);
console.log("[PASS] 2. Status 429 berhasil didokumentasikan pada operasi POST /api/buku");

// 3. Contoh ResponsError menggunakan code INTERNAL
const contohInternal = {
  success: false,
  code: "INTERNAL",
  message: "Terjadi kesalahan pada server",
  requestId: "550e8400-e29b-41d4-a716-446655440000",
};
assert.equal(cocokSkema(schemas.ResponsError, contohInternal, schemas), true);
console.log("[PASS] 3. Contoh ResponsError dengan code INTERNAL lolos pemeriksaan skema");

// 4. Simulasi bahaya ketidaksinkronan maxLength: 50 di dokumen vs 100 di validasi
const bukuBaruDoc50 = structuredClone(schemas.BukuBaru);
bukuBaruDoc50.properties!.judul.maxLength = 50;
// Contoh 10 karakter tetap lolos pada dokumen walau kontrak dan validasi (100) sudah tidak sinkron
assert.equal(cocokSkema(bukuBaruDoc50, bukuBaruDoc50.example, schemas), true);
// Namun input 75 karakter diterima validasi backend sementara ditolak oleh kontrak dokumen (50)!
const input75 = { judul: "A".repeat(75), penulis: "Sarah", tahun: 2024, stok: 1 };
assert.equal(validasiDataBuku(input75).judul.length, 75);
assert.equal(cocokSkema(bukuBaruDoc50, input75, schemas), false);
console.log(
  "[PASS] 4. Terbukti bahaya ketidaksinkronan maxLength=50 (doc) vs 100 (kode): contoh lama tetap lolos sementara input 75 kar berbeda hasil"
);

// 6. Dokumentasi DELETE /api/buku/{id} dengan status 204 dan 404
const delOp = dokumenOpenAPI.paths["/api/buku/{id}"].delete;
assert.ok(delOp.responses["204"]);
assert.ok(delOp.responses["404"]);
console.log("[PASS] 6. Endpoint DELETE /api/buku/{id} terdokumentasi dengan status 204 dan 404");
