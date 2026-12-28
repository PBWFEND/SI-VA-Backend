import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi } from "../../src/config/env.ts";
import { hitungUptime, susunKesiapan } from "../../src/health/kesiapan.ts";
describe("kesiapan aplikasi", () => {
  it("menghitung uptime dalam detik penuh", () => { assert.equal(hitungUptime(1_000, 12_900), 11); assert.equal(hitungUptime(5_000, 1_000), 0); });
  it("menyusun status siap pada konfigurasi valid", () => {
    const konf = bacaKonfigurasi({ NODE_ENV: "test", PORT: "3015", APP_VERSION: "1.0.0" });
    const kesiapan = susunKesiapan(konf, 1_000, 6_000);
    assert.equal(kesiapan.status, "siap");
    assert.equal(kesiapan.uptimeDetik, 5);
  });
});
