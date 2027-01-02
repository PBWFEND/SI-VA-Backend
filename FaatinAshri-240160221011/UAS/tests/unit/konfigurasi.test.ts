import test from "node:test";
import assert from "node:assert/strict";
import { bacaKonfigurasi, KonfigurasiError } from "../../src/config/env.ts";

test("konfigurasi memakai nilai bawaan yang valid", () => {
  const cfg = bacaKonfigurasi({ JWT_SECRET: "secret-test-yang-cukup-panjang" });
  assert.equal(cfg.lingkungan, "development");
  assert.equal(cfg.port, 3016);
  assert.equal(cfg.databaseUrl, "./data/app.db");
});

test("PORT tidak valid ditolak", () => {
  assert.throws(
    () => bacaKonfigurasi({ PORT: "abc", JWT_SECRET: "secret-test-yang-cukup-panjang" }),
    (err: unknown) => err instanceof KonfigurasiError && err.masalah.some((m) => m.includes("PORT")),
  );
});

test("JWT_SECRET kosong ditolak", () => {
  assert.throws(
    () => bacaKonfigurasi({ JWT_SECRET: "" }),
    (err: unknown) => err instanceof KonfigurasiError && err.masalah.some((m) => m.includes("JWT_SECRET")),
  );
});

test("NODE_ENV tidak dikenal ditolak", () => {
  assert.throws(
    () => bacaKonfigurasi({ NODE_ENV: "prod", JWT_SECRET: "secret-test-yang-cukup-panjang" }),
    (err: unknown) => err instanceof KonfigurasiError && err.masalah.some((m) => m.includes("NODE_ENV")),
  );
});
