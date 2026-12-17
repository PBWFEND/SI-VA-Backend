import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { susunLiveness, susunReadiness } from "../../src/health/kesiapan.ts";

describe("Unit Test — Health & Readiness", () => {
  it("menghitung uptimeDetik dan status liveness", () => {
    const res = susunLiveness(
      { namaAplikasi: "Sistem Informasi Perpustakaan", appVersion: "1.0.0" },
      1_000,
      4_000
    );
    assert.equal(res.status, "up");
    assert.equal(res.uptimeDetik, 3);
  });

  it("menandai status siap saat DB terhubung dan belum siap saat DB gagal", () => {
    assert.equal(susunReadiness({ nodeEnv: "production" }, true, 1_000, 2_000).status, "siap");
    assert.equal(susunReadiness({ nodeEnv: "production" }, false, 1_000, 2_000).status, "belum siap");
  });
});
