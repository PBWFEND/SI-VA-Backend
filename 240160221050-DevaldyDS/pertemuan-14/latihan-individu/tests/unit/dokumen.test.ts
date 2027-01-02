import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.js";
import { selesaikanRespons, temukanErrorSkema } from "../../src/docs/skema.js";

describe("Dokumen OpenAPI Latihan Individu", () => {
  it("memiliki versi 3.1.0 dan operationId unik", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    const ids = new Set<string>();
    for (const ops of Object.values(dokumenOpenAPI.paths)) {
      for (const op of Object.values(ops)) {
        assert.equal(ids.has(op.operationId), false);
        ids.add(op.operationId);
      }
    }
  });

  it("menyelesaikan $ref response dan menolak skema Buku yang tidak valid", () => {
    const resolved = selesaikanRespons(
      { $ref: "#/components/responses/ErrorResponse" },
      dokumenOpenAPI.components.responses,
    );
    assert.ok(resolved);

    const err = temukanErrorSkema(
      { $ref: "#/components/schemas/Buku" },
      { id: "salah", judul: "A" },
      dokumenOpenAPI.components.schemas,
    );
    assert.ok(err.length > 0);
  });
});
