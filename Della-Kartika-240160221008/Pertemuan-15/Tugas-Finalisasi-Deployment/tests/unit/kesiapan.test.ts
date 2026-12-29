import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hitungUptime, susunKesiapan } from "../../src/health/kesiapan.ts";

describe("Unit Test — Liveness Uptime & Readiness Helper", () => {
  it("menghitung uptime dalam detik bulat non-negatif", () => {
    assert.equal(hitungUptime(10_000, 15_900), 5);
    assert.equal(hitungUptime(20_000, 10_000), 0);
  });

  it("mengembalikan status 'siap' ketika konfigurasi dan database tersedia", () => {
    const hasil = susunKesiapan(
      { PORT: 3015, APP_VERSION: "1.0.0", NODE_ENV: "production" },
      1_000,
      13_400,
      true
    );

    assert.deepEqual(hasil, {
      status: "siap",
      uptimeDetik: 12,
      versi: "1.0.0",
      lingkungan: "production",
      pemeriksaan: {
        konfigurasi: true,
        database: true,
      },
    });
  });

  it("mengembalikan status 'belum' ketika pemeriksaan database gagal", () => {
    const hasil = susunKesiapan(
      { PORT: 3015, APP_VERSION: "1.0.0", NODE_ENV: "production" },
      1_000,
      5_000,
      false
    );

    assert.equal(hasil.status, "belum");
    assert.deepEqual(hasil.pemeriksaan, {
      konfigurasi: true,
      database: false,
    });
  });
});
