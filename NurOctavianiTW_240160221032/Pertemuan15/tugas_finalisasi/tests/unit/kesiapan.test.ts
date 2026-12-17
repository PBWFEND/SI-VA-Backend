import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { susunLiveness, susunReadiness } from "../../src/health/kesiapan.ts";

describe("Unit Test — Liveness & Readiness", () => {
  it("menghitung uptimeDetik dan status liveness dengan waktu deterministik", () => {
    const hasil = susunLiveness(
      { namaAplikasi: "Sistem Informasi Perpustakaan", appVersion: "1.5.0" },
      1_000,
      3_500
    );
    assert.equal(hasil.status, "up");
    assert.equal(hasil.uptimeDetik, 2.5);
    assert.equal(hasil.versi, "1.5.0");
  });

  it("mengembalikan status siap saat database terhubung dan belum siap saat gagal", () => {
    const siap = susunReadiness({ nodeEnv: "production" }, true, 1_000, 2_000);
    assert.equal(siap.status, "siap");
    assert.equal(siap.database, "terhubung");

    const belum = susunReadiness({ nodeEnv: "production" }, false, 1_000, 2_000);
    assert.equal(belum.status, "belum siap");
    assert.equal(belum.database, "gagal");
  });
});
