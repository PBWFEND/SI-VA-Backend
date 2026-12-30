import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cekKesiapan } from "../../src/health/kesiapan.ts";

describe("Unit Test — Health & Readiness P15", () => {
  it("mengembalikan 200 jika DB siap", async () => {
    const r = await cekKesiapan(async () => true);
    assert.equal(r.status, 200);
    assert.equal(r.ready, true);
  });

  it("mengembalikan 503 jika DB gagal tanpa mematikan proses", async () => {
    const r = await cekKesiapan(async () => {
      throw new Error("DB down");
    });
    assert.equal(r.status, 503);
    assert.equal(r.ready, false);
  });
});
