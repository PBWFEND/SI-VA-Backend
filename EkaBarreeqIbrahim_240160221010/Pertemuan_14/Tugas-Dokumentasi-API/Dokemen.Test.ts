import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

const daftar = dokumenOpenAPI.components.schemas;

describe("dokumenOpenAPI", () => {
  it("memakai spesifikasi OpenAPI 3.1.0 dan metadata lengkap", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.info.title.length > 0);
    assert.ok(dokumenOpenAPI.servers.length > 0);
    assert.ok(dokumenOpenAPI.tags.length > 0);
  });

  it("semua contoh pada components.schemas sesuai dengan skemanya", () => {
    for (const [nama, skema] of Object.entries(daftar)) {
      if (skema.example !== undefined) {
        assert.equal(cocokSkema(skema, skema.example, daftar), true, `Contoh pada ${nama} tidak valid`);
      }
    }
  });

  it("contoh ResponsError dengan code INTERNAL tetap diterima skema", () => {
    const contohInternal = {
      success: false,
      code: "INTERNAL",
      message: "Terjadi kesalahan internal",
      requestId: "550e8400-e29b-41d4-a716-446655440000",
    };
    assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, contohInternal, daftar), true);
  });

  it("menolak MenuBaru tanpa field wajib harga", () => {
    assert.equal(cocokSkema({ $ref: "#/components/schemas/MenuBaru" }, { nama: "Teh", kategori: "Minuman" }, daftar), false);
  });
});