import test from "node:test";
import assert from "node:assert/strict";
import {
  hitungUptime,
  susunKesiapan,
} from "../../src/health/kesiapan.ts";
import { bacaKonfigurasi } from "../../src/config/env.ts";

test("Uptime menghasilkan angka positif atau nol", () => {
  const uptime = hitungUptime();

  assert.equal(typeof uptime, "number");
  assert.ok(uptime >= 0);
});

test("Kesiapan menghasilkan status ready ketika konfigurasi valid", () => {
  const config = bacaKonfigurasi({});
  const hasil = susunKesiapan(config);

  assert.equal(hasil.status, "ready");
  assert.equal(hasil.version, "1.0.0");
  assert.equal(hasil.environment, "development");
  assert.equal(hasil.checks.config, true);
  assert.equal(hasil.checks.storage, true);
});

test("Kesiapan menghasilkan not_ready ketika storage tidak siap", () => {
  const config = bacaKonfigurasi({});
  const hasil = susunKesiapan(config, false);

  assert.equal(hasil.status, "not_ready");
  assert.equal(hasil.checks.storage, false);
});

test("Kesiapan memiliki informasi uptime", () => {
  const config = bacaKonfigurasi({});
  const hasil = susunKesiapan(config);

  assert.equal(typeof hasil.uptime, "number");
  assert.ok(hasil.uptime >= 0);
});