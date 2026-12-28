import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema, selesaikanRef } from "../../src/docs/skema.ts";

const skema = dokumenOpenAPI.components.schemas;

describe("Dokumen OpenAPI Mahasiswa API (unit)", () => {
  it("memiliki struktur inti OpenAPI 3.1.0 lengkap", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.info.title.includes("Mahasiswa"));
    assert.ok(dokumenOpenAPI.info.version.length > 0);
    assert.ok(dokumenOpenAPI.servers.length >= 1);
    assert.ok(dokumenOpenAPI.tags.length >= 3);
    assert.ok(dokumenOpenAPI.paths["/api/mahasiswa"]);
    assert.ok(dokumenOpenAPI.paths["/api/mahasiswa/{id}"]);
    assert.ok(dokumenOpenAPI.paths["/auth/register"]);
    assert.ok(dokumenOpenAPI.paths["/auth/login"]);
  });

  it("seluruh $ref di components.responses dan contoh schema dapat diselesaikan", () => {
    for (const [nama, resp] of Object.entries(dokumenOpenAPI.components.responses ?? {})) {
      const refSchema = resp.content?.["application/json"]?.schema;
      assert.ok(refSchema?.$ref, `components.responses.${nama} harus memakai $ref`);
      const resolved = selesaikanRef(refSchema, skema);
      assert.ok(resolved.properties, `Target $ref untuk ${nama} tidak valid`);
    }

    assert.equal(
      cocokSkema({ $ref: "#/components/schemas/ResponsError" }, skema.ResponsError.example, skema),
      true,
    );
  });

  it("menolak payload MahasiswaCreate yang melanggar required/batas nilai", () => {
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/MahasiswaCreate" },
        { nim: "240160221014", nama: "Fauzan Zainul Arifin", prodi: "Sistem Informasi", angkatan: 2024 },
        skema,
      ),
      true,
    );
    assert.equal(
      cocokSkema(
        { $ref: "#/components/schemas/MahasiswaCreate" },
        { nim: "123", nama: "A", prodi: "SI", angkatan: 1990 },
        skema,
      ),
      false,
    );
  });
});
