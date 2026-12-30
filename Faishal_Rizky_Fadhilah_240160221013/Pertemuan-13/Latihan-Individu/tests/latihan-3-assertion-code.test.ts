/**
 * Latihan 3 P13 (§19.3):
 * Membuktikan bahwa assertion berbasis `code` ("CONFLICT") tetap lulus meskipun teks `message` berubah.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const assertConflictContract = (resBody: { code: string; message: string }) => {
  assert.equal(resBody.code, "CONFLICT");
};

describe("P13 Latihan 3 — Stabilitas Assertion pada `code`", () => {
  it("tetap lulus ketika teks pesan konflik diubah", () => {
    const versiLama = { code: "CONFLICT", message: "Judul buku sudah ada" };
    const versiBaru = { code: "CONFLICT", message: "Data dengan judul yang sama telah terdaftar" };
    assertConflictContract(versiLama);
    assertConflictContract(versiBaru);
  });
});
