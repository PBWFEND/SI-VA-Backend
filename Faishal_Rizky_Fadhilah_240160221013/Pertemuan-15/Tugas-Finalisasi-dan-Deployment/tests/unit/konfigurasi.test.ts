import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bacaKonfigurasi, samarkanDatabaseUrl } from "../../src/config/env.ts";

describe("Unit Test — Konfigurasi Environment P15", () => {
  it("melaporkan seluruh kesalahan sekaligus (PORT=70000, missing prod vars)", () => {
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "production", PORT: "70000", DATABASE_URL: "", CORS_ORIGIN: "" }),
      /PORT tidak valid[\s\S]*DATABASE_URL wajib diisi[\s\S]*CORS_ORIGIN wajib diisi/
    );
  });

  it("menyamarkan kredensial pada DATABASE_URL", () => {
    const masked = samarkanDatabaseUrl("postgresql://admin:supersecret@db.local:5432/app");
    assert.equal(masked, "postgresql://admin:***@db.local:5432/app");
    assert.ok(!masked.includes("supersecret"));
  });
});
