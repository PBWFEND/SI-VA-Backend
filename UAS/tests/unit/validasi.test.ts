import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { validasiDataMenu } from "../../src/validation/menu.validation.ts";

describe("validasiDataMenu UAS", () => {
  it("menerima input valid dan melakukan trim", () => {
    assert.deepEqual(validasiDataMenu({ nama: "  Nasi Uduk ", kategori: "Makanan", harga: 14000, stok: 10 }), {
      nama: "Nasi Uduk", kategori: "Makanan", harga: 14000, stok: 10,
    });
  });
  it("menolak harga negatif atau nol", () => {
    assert.throws(() => validasiDataMenu({ nama: "Teh", kategori: "Minuman", harga: 0 }), (e: unknown) => e instanceof AppError && e.code === "VALIDATION_ERROR");
  });
  it("menolak stok negatif", () => {
    assert.throws(() => validasiDataMenu({ nama: "Teh", kategori: "Minuman", harga: 5000, stok: -1 }), (e: unknown) => e instanceof AppError && e.code === "VALIDATION_ERROR");
  });
});
