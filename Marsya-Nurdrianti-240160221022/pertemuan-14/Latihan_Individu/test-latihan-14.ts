
import assert from "node:assert/strict";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema } from "./src/docs/skema.ts";
import { validasiDataBuku } from "./src/validation/buku.validation.ts";

const schemas = dokumenOpenAPI.components.schemas;

// 1. Field penerbit opsional tersedia di skema dan validasi.
assert.ok(Object.hasOwn(schemas.Buku.properties ?? {}, "penerbit"));
assert.ok(Object.hasOwn(schemas.BukuBaru.properties ?? {}, "penerbit"));
assert.equal(validasiDataBuku({ judul: "Belajar API", penulis: "Marsya" }).penerbit, undefined);
assert.equal(validasiDataBuku({ judul: "Belajar API", penulis: "Marsya", penerbit: "Informatika" }).penerbit, "Informatika");

// 2. Status 429 didokumentasikan pada POST /api/buku.
assert.ok(Object.hasOwn(dokumenOpenAPI.paths["/api/buku"]?.post?.responses ?? {}, "429"));
assert.ok((schemas.ResponsError.properties?.code?.enum as string[]).includes("TOO_MANY_REQUESTS"));

// 3. Contoh ResponsError menggunakan code INTERNAL dan lolos pemeriksaan skema.
const contohError = schemas.ResponsError.example;
assert.equal((contohError as { code: string }).code, "INTERNAL");
assert.equal(cocokSkema(schemas.ResponsError, contohError, schemas), true);

// 4. Dokumen membatasi judul 50 karakter, sedangkan validasi server tetap 100.
assert.equal(schemas.BukuBaru.properties?.judul?.maxLength, 50);
assert.doesNotThrow(() => validasiDataBuku({ judul: "x".repeat(80), penulis: "Marsya" }));

// 5. Client memakai judul berbasis timestamp agar dua eksekusi tidak bentrok.
// Pemeriksaan dua eksekusi dilakukan melalui npm run client saat server aktif.
console.log("Butir 5: client menggunakan judul unik berbasis Date.now(); jalankan npm run client dua kali.");

// 6. DELETE hanya didokumentasikan dengan 204 tanpa body dan 404.
const hapus = dokumenOpenAPI.paths["/api/buku/{id}"]?.delete;
assert.ok(hapus);
assert.ok(Object.hasOwn(hapus.responses, "204"));
assert.equal(hapus.responses["204"]?.content, undefined);
assert.ok(Object.hasOwn(hapus.responses, "404"));

console.log("Lulus: pemeriksaan latihan 1, 2, 3, 4, dan 6. Butir 5: jalankan client dua kali pada server aktif.");
