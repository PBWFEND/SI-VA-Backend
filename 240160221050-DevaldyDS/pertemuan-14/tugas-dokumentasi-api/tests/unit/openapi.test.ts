import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.js";
import {
  cocokSkema,
  selesaikanRespons,
  temukanErrorSkema,
} from "../../src/docs/skema.js";

const kumpulkanRef = (obj: unknown, hasil: string[] = []): string[] => {
  if (obj === null || typeof obj !== "object") return hasil;
  if (Array.isArray(obj)) {
    obj.forEach((item) => kumpulkanRef(item, hasil));
    return hasil;
  }
  const record = obj as Record<string, unknown>;
  if (typeof record.$ref === "string") {
    hasil.push(record.$ref);
  }
  for (const nilai of Object.values(record)) {
    kumpulkanRef(nilai, hasil);
  }
  return hasil;
};

describe("Struktur dokumen OpenAPI 3.1", () => {
  it("memiliki versi openapi 3.1.0 dan seluruh bagian wajib", () => {
    assert.equal(dokumenOpenAPI.openapi, "3.1.0");
    assert.ok(dokumenOpenAPI.info.title.length > 0);
    assert.ok(dokumenOpenAPI.info.version.length > 0);
    assert.ok(dokumenOpenAPI.servers.length > 0);
    assert.ok(dokumenOpenAPI.tags.length > 0);
    assert.ok(Object.keys(dokumenOpenAPI.paths).length > 0);
    assert.ok(Object.keys(dokumenOpenAPI.components.schemas).length > 0);
    assert.ok(Object.keys(dokumenOpenAPI.components.responses).length > 0);
  });

  it("setiap operasi memiliki tags, summary, operationId unik, dan responses", () => {
    const operationIds = new Set<string>();

    for (const [path, methods] of Object.entries(dokumenOpenAPI.paths)) {
      for (const [method, op] of Object.entries(methods)) {
        assert.ok(op.tags.length > 0, `${method} ${path} wajib memiliki tags`);
        assert.ok(op.summary.length > 0, `${method} ${path} wajib memiliki summary`);
        assert.ok(op.operationId.length > 0, `${method} ${path} wajib memiliki operationId`);
        assert.equal(
          operationIds.has(op.operationId),
          false,
          `operationId duplikat: ${op.operationId}`,
        );
        operationIds.add(op.operationId);
        assert.ok(
          Object.keys(op.responses).length > 0,
          `${method} ${path} wajib memiliki responses`,
        );
      }
    }
  });

  it("seluruh $ref pada dokumen dapat diselesaikan", () => {
    const daftarRef = kumpulkanRef(dokumenOpenAPI);
    assert.ok(daftarRef.length > 0);

    for (const ref of daftarRef) {
      if (ref.startsWith("#/components/schemas/")) {
        const nama = ref.slice("#/components/schemas/".length);
        assert.ok(
          nama in dokumenOpenAPI.components.schemas,
          `Skema tidak ditemukan untuk $ref: ${ref}`,
        );
      } else if (ref.startsWith("#/components/responses/")) {
        const nama = ref.slice("#/components/responses/".length);
        assert.ok(
          nama in dokumenOpenAPI.components.responses,
          `Response tidak ditemukan untuk $ref: ${ref}`,
        );
      } else {
        assert.fail(`Format $ref tidak dikenal: ${ref}`);
      }
    }
  });
});

describe("Kesesuaian contoh terhadap skema OpenAPI", () => {
  it("seluruh example pada components.schemas memenuhi skemanya", () => {
    for (const [nama, skema] of Object.entries(dokumenOpenAPI.components.schemas)) {
      if (skema.example !== undefined) {
        const errors = temukanErrorSkema(
          { $ref: `#/components/schemas/${nama}` },
          skema.example,
          dokumenOpenAPI.components.schemas,
        );
        assert.deepEqual(errors, [], `Contoh skema ${nama} tidak valid`);
      }
    }
  });

  it("seluruh example pada components.responses memenuhi skemanya", () => {
    for (const [nama, resp] of Object.entries(dokumenOpenAPI.components.responses)) {
      const jsonMedia = resp.content?.["application/json"];
      if (jsonMedia?.example !== undefined) {
        const errors = temukanErrorSkema(
          jsonMedia.schema,
          jsonMedia.example,
          dokumenOpenAPI.components.schemas,
        );
        assert.deepEqual(errors, [], `Contoh response ${nama} tidak valid`);
      }
    }
  });

  it("seluruh example pada paths (requestBody & responses) memenuhi skemanya", () => {
    for (const [path, methods] of Object.entries(dokumenOpenAPI.paths)) {
      for (const [method, op] of Object.entries(methods)) {
        const reqMedia = op.requestBody?.content["application/json"];
        if (reqMedia?.example !== undefined) {
          const errors = temukanErrorSkema(
            reqMedia.schema,
            reqMedia.example,
            dokumenOpenAPI.components.schemas,
          );
          assert.deepEqual(errors, [], `Contoh request ${method} ${path} tidak valid`);
        }

        for (const [status, mentah] of Object.entries(op.responses)) {
          const resp = selesaikanRespons(mentah, dokumenOpenAPI.components.responses);
          assert.ok(resp, `Response ${status} pada ${method} ${path} gagal diselesaikan`);
          const jsonMedia = resp.content?.["application/json"];
          if (jsonMedia?.example !== undefined) {
            const errors = temukanErrorSkema(
              jsonMedia.schema,
              jsonMedia.example,
              dokumenOpenAPI.components.schemas,
            );
            assert.deepEqual(
              errors,
              [],
              `Contoh response ${status} pada ${method} ${path} tidak valid`,
            );
          }
        }
      }
    }
  });
});

describe("Pemeriksa skema (cocokSkema)", () => {
  it("menolak objek tanpa field wajib, tipe salah, atau field asing", () => {
    const refBuku = { $ref: "#/components/schemas/Buku" };
    assert.equal(
      cocokSkema(refBuku, { judul: "Clean Code", penulis: "Robert", tahun: 2008, stok: 1 }, dokumenOpenAPI.components.schemas),
      false,
    );
    assert.equal(
      cocokSkema(refBuku, { id: "1", judul: "Clean Code", penulis: "Robert", tahun: 2008, stok: 1 }, dokumenOpenAPI.components.schemas),
      false,
    );
    assert.equal(
      cocokSkema(
        refBuku,
        { id: 1, judul: "Clean Code", penulis: "Robert", tahun: 2008, stok: 1, ekstra: true },
        dokumenOpenAPI.components.schemas,
      ),
      false,
    );
  });

  it("menolak string dan integer di luar batas min/max", () => {
    const refBukuBaru = { $ref: "#/components/schemas/BukuBaru" };
    assert.equal(
      cocokSkema(
        refBukuBaru,
        { judul: "AB", penulis: "Robert Martin", tahun: 2008, stok: 1 },
        dokumenOpenAPI.components.schemas,
      ),
      false,
    );
    assert.equal(
      cocokSkema(
        refBukuBaru,
        { judul: "Clean Code", penulis: "Robert Martin", tahun: 999, stok: -1 },
        dokumenOpenAPI.components.schemas,
      ),
      false,
    );
  });
});
