import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validasiBukuBaru } from "../../src/validation/buku.validation.ts";

describe("Unit Test — validasiBukuBaru", () => {
  it("menerima payload valid termasuk stok 0", () => {
    const res = validasiBukuBaru({ judul: "Clean Code", penulis: "Robert Martin", stok: 0 });
    assert.equal(res.details.length, 0);
    assert.equal(res.data?.judul, "Clean Code");
  });

  it("menolak judul 101 karakter (Latihan §19.4)", () => {
    const res = validasiBukuBaru({ judul: "A".repeat(101), penulis: "Faishal", stok: 1 });
    assert.ok(res.details.length > 0);
  });

  it("menolak stok negatif dan body bukan objek", () => {
    assert.ok(validasiBukuBaru({ judul: "Node", penulis: "Faishal", stok: -1 }).details.length > 0);
    assert.ok(validasiBukuBaru(null).details.length > 0);
  });
});
