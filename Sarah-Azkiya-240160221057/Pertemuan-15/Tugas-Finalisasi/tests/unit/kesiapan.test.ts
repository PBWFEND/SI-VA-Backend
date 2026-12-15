import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi } from "../../src/config/env.ts";
import { susunKesiapan, susunLiveness } from "../../src/health/kesiapan.ts";

describe("Unit Test — Liveness & Readiness", () => {
  it("menghitung uptimeDetik dan status siap ketika database aktif", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "test",
      APP_VERSION: "1.2.0",
      JWT_SECRET: "a".repeat(32),
    });
    const mulai = 1_000_000;
    const sekarang = 1_045_000;
    const hasil = susunKesiapan(cfg, mulai, true, sekarang);

    assert.equal(hasil.status, "siap");
    assert.equal(hasil.uptimeDetik, 45);
    assert.equal(hasil.database, "terhubung");
    assert.equal(hasil.versi, "1.2.0");
  });

  it("melaporkan status belum_siap ketika database terputus", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "production",
      DATABASE_URL: "file:./prisma/dev.db",
      JWT_SECRET: "a".repeat(32),
    });
    const hasil = susunKesiapan(cfg, 1000, false, 6000);
    assert.equal(hasil.status, "belum_siap");
    assert.equal(hasil.database, "terputus");

    const live = susunLiveness("1.0.0");
    assert.equal(live.status, "up");
  });
});
