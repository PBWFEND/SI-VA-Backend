import test from "node:test";
import assert from "node:assert/strict";
import { validasiRegister, validasiLogin } from "../../src/validation/auth.validation.ts";
import { validasiDataBuku } from "../../src/validation/buku.validation.ts";
import { AppError } from "../../src/errors/app-error.ts";

test("validasiRegister menolak body kosong", () => {
  assert.throws(
    () => validasiRegister({}),
    (err: unknown) => err instanceof AppError && err.statusCode === 400,
  );
});

test("validasiRegister menerima data valid", () => {
  const data = validasiRegister({ nama: "Budi", email: "BUDI@Mail.com", password: "rahasia123" });
  assert.equal(data.email, "budi@mail.com");
  assert.equal(data.nama, "Budi");
});

test("validasiLogin menolak password kosong", () => {
  assert.throws(
    () => validasiLogin({ email: "a@b.com", password: "" }),
    (err: unknown) => err instanceof AppError && err.code === "VALIDATION_ERROR",
  );
});

test("validasiDataBuku menolak stok negatif", () => {
  assert.throws(
    () => validasiDataBuku({ judul: "Buku A", penulis: "Penulis", stok: -1 }),
    (err: unknown) => err instanceof AppError && err.details?.some((d) => d.includes("stok")),
  );
});

test("validasiDataBuku memberi default stok 0", () => {
  const data = validasiDataBuku({ judul: "Buku A", penulis: "Penulis" });
  assert.equal(data.stok, 0);
  assert.equal(data.penerbit, "");
});
