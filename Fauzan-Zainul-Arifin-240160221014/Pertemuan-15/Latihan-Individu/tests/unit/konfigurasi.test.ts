import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../../src/config/env.ts";

describe("bacaKonfigurasi (Latihan P15)", () => {
  it("menerima konfigurasi default pada development", () => {
    const cfg = bacaKonfigurasi({});
    assert.equal(cfg.lingkungan, "development");
    assert.equal(cfg.port, 3015);
    assert.deepEqual(cfg.corsOrigin, ["http://localhost:5173"]);
    assert.equal(Object.isFrozen(cfg), true);
  });

  // Latihan 5: pengujian CORS_ORIGIN
  it("menerima CORS_ORIGIN valid dipisah koma", () => {
    const cfg = bacaKonfigurasi({ CORS_ORIGIN: "https://a.example.com, https://b.example.com/path" });
    assert.deepEqual(cfg.corsOrigin, ["https://a.example.com", "https://b.example.com"]);
  });

  it("mengembalikan array kosong jika CORS_ORIGIN kosong pada production", () => {
    const cfg = bacaKonfigurasi({ NODE_ENV: "production", DATABASE_URL: "file:./prod.db" });
    assert.deepEqual(cfg.corsOrigin, []);
  });

  it("menolak CORS_ORIGIN tidak valid dan wildcard *", () => {
    assert.throws(
      () => bacaKonfigurasi({ CORS_ORIGIN: "bukan-url,*" }),
      (err: unknown) => err instanceof KonfigurasiError && err.masalah.length === 2,
    );
  });

  it("menolak PORT 70000 dan mengumpulkan masalah bersama DATABASE_URL production", () => {
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "production", PORT: "70000" }),
      (err: unknown) =>
        err instanceof KonfigurasiError &&
        err.masalah.some((m) => m.includes("PORT")) &&
        err.masalah.some((m) => m.includes("DATABASE_URL")),
    );
  });

  it("menyamarkan kredensial pada DATABASE_URL", () => {
    assert.equal(
      samarkanDatabaseUrl("postgresql://user:rahasia@db.example.com:5432/app"),
      "postgresql://***@db.example.com:5432/app",
    );
  });
});
