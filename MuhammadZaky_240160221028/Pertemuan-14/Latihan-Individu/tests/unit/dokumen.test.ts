import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { validasiDataBuku } from "../../src/validation/buku.validation.ts";

const skema = dokumenOpenAPI.components.schemas;

describe("Dokumen OpenAPI Latihan P14", () => {
  // Latihan 1: field opsional penerbit pada BukuBaru, Buku, dan validasi
  it("menerima penerbit opsional pada skema dan validasi", () => {
    const contoh = skema.BukuBaru.example;
    assert.equal(cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, contoh, skema), true);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/Buku" }, skema.Buku.example, skema), true);
    const hasil = validasiDataBuku({ judul: "Clean Code", penulis: "Robert Martin", penerbit: "Prentice Hall" });
    assert.equal(hasil.penerbit, "Prentice Hall");
  });

  // Latihan 2: status 429 didokumentasikan pada POST /api/buku
  it("mencantumkan status 429 pada POST /api/buku", () => {
    assert.ok(dokumenOpenAPI.paths["/api/buku"]?.post?.responses["429"]);
  });

  // Latihan 3: contoh ResponsError memakai INTERNAL dan tetap lolos skema
  it("menerima contoh ResponsError berkode INTERNAL", () => {
    const contoh = skema.ResponsError.example as { code: string };
    assert.equal(contoh.code, "INTERNAL");
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, contoh, skema), true);
  });

  // Latihan 4: maxLength judul 50 di dokumen tetap meloloskan contoh pendek
  it("maxLength judul 50 di dokumen tetap meloloskan contoh tetapi berbeda dari backend (100)", () => {
    assert.equal(skema.BukuBaru.properties?.judul.maxLength, 50);
    assert.equal(cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, skema.BukuBaru.example, skema), true);
    // Judul 60 karakter masih lolos validasi backend (100) tetapi gagal skema dokumen (50)
    const judul60 = "A".repeat(60);
    assert.equal(validasiDataBuku({ judul: judul60, penulis: "Penulis" }).judul.length, 60);
    assert.equal(
      cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, { judul: judul60, penulis: "Penulis" }, skema),
      false,
    );
  });

  // Latihan 6: DELETE /api/buku/{id} didokumentasikan dengan 204 dan 404
  it("mendokumentasikan DELETE /api/buku/{id} beserta 204 dan 404", () => {
    const del = dokumenOpenAPI.paths["/api/buku/{id}"]?.delete;
    assert.ok(del);
    assert.ok(del.responses["204"]);
    assert.ok(del.responses["404"]);
  });
});
