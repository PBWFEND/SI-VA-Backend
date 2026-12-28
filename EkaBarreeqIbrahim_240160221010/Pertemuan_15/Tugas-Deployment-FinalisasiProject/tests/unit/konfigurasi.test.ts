import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../../src/config/env.ts";
describe("bacaKonfigurasi", () => {
  it("menerima konfigurasi default pada development", () => {
    const k = bacaKonfigurasi({});
    assert.equal(k.lingkungan, "development");
    assert.equal(k.port, 3015);
    assert.equal(Object.isFrozen(k), true);
  });
  it("menolak NODE_ENV salah tulis seperti prod", () => { assert.throws(() => bacaKonfigurasi({ NODE_ENV: "prod" }), (e: unknown) => e instanceof KonfigurasiError); });
  it("mewajibkan DATABASE_URL pada production", () => { assert.throws(() => bacaKonfigurasi({ NODE_ENV: "production", PORT: "3015" }), (e: unknown) => e instanceof KonfigurasiError && e.masalah.some((m) => m.includes("DATABASE_URL"))); });
  it("menolak PORT di luar rentang 1-65535", () => { assert.throws(() => bacaKonfigurasi({ PORT: "70000" }), (e: unknown) => e instanceof KonfigurasiError); });
  it("menyamarkan kredensial pada DATABASE_URL", () => { assert.equal(samarkanDatabaseUrl("postgres://user:secret@db.example.com:5432/ewarung"), "postgres://***@db.example.com:5432/ewarung"); });
});
