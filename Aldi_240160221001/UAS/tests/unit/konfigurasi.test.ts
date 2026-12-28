import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../../src/config/env.ts";

describe("bacaKonfigurasi (Tugas Utama P15)", () => {
  it("menerima default pada development dan membekukan objek", () => {
    const cfg = bacaKonfigurasi({});
    assert.equal(cfg.lingkungan, "development");
    assert.equal(cfg.port, 3015);
    assert.equal(Object.isFrozen(cfg), true);
  });

  it("mengumpulkan seluruh masalah production secara bersamaan", () => {
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "production", PORT: "70000", LOG_LEVEL: "verbose", CORS_ORIGIN: "*" }),
      (err: unknown) =>
        err instanceof KonfigurasiError &&
        err.masalah.some((m) => m.includes("PORT")) &&
        err.masalah.some((m) => m.includes("LOG_LEVEL")) &&
        err.masalah.some((m) => m.includes("CORS_ORIGIN")) &&
        err.masalah.some((m) => m.includes("DATABASE_URL")) &&
        err.masalah.some((m) => m.includes("JWT_SECRET")),
    );
  });

  it("menerima konfigurasi production yang lengkap dan valid", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "production",
      PORT: "8080",
      DATABASE_URL: "file:/app/data/production.db",
      JWT_SECRET: "secret_production_minimal_32_karakter_panjang_123",
      CORS_ORIGIN: "https://akademik.unsap.ac.id",
    });
    assert.equal(cfg.lingkungan, "production");
    assert.equal(cfg.port, 8080);
    assert.deepEqual(cfg.corsOrigin, ["https://akademik.unsap.ac.id"]);
  });

  it("menyamarkan user/password pada DATABASE_URL", () => {
    assert.equal(
      samarkanDatabaseUrl("postgresql://admin:supersecret@db.host:5432/siva"),
      "postgresql://***@db.host:5432/siva",
    );
    assert.equal(samarkanDatabaseUrl("file:./prisma/dev.db"), "file:./prisma/dev.db");
  });
});
