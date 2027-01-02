import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validasiDataBukuBaru,
  validasiDataBukuUpdate,
  validasiParamId,
  validasiQueryMinStok,
} from "../../src/validation/buku.validation.js";

describe("Validasi input buku", () => {
  it("menerima data buku baru valid dan men-trim spasi serta default stok 0", () => {
    const hasil = validasiDataBukuBaru({
      judul: "  Clean Code  ",
      penulis: "  Robert C. Martin ",
      tahun: 2008,
    });
    assert.equal(hasil.ok, true);
    if (hasil.ok) {
      assert.deepEqual(hasil.data, {
        judul: "Clean Code",
        penulis: "Robert C. Martin",
        tahun: 2008,
        stok: 0,
      });
    }
  });

  it("menolak field asing, tahun bukan integer, dan stok negatif", () => {
    const hasil = validasiDataBukuBaru({
      judul: "AB",
      penulis: "X",
      tahun: "2008",
      stok: -1,
      extra: true,
    });
    assert.equal(hasil.ok, false);
    if (!hasil.ok) {
      assert.ok(hasil.details.length >= 4);
    }
  });

  it("menolak body PATCH kosong dan menerima pembaruan parsial valid", () => {
    assert.equal(validasiDataBukuUpdate({}).ok, false);
    const hasil = validasiDataBukuUpdate({ stok: 10 });
    assert.equal(hasil.ok, true);
    if (hasil.ok) assert.deepEqual(hasil.data, { stok: 10 });
  });

  it("memvalidasi parameter id dan query minStok secara ketat", () => {
    assert.deepEqual(validasiParamId("1"), { ok: true, data: 1 });
    assert.equal(validasiParamId("0").ok, false);
    assert.equal(validasiParamId("abc").ok, false);
    assert.deepEqual(validasiQueryMinStok(undefined), { ok: true, data: undefined });
    assert.deepEqual(validasiQueryMinStok("0"), { ok: true, data: 0 });
    assert.equal(validasiQueryMinStok("-5").ok, false);
    assert.equal(validasiQueryMinStok(["1", "2"]).ok, false);
  });
});
