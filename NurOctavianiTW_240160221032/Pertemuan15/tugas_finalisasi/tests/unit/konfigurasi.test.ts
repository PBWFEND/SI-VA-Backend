import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bacaKonfigurasi,
  KonfigurasiError,
  samarkanDatabaseUrl,
} from "../../src/config/env.ts";

const secretValid = "0123456789abcdef0123456789abcdef";

describe("Unit Test — Validasi Konfigurasi Environment", () => {
  it("membaca dan membekukan konfigurasi valid secara eksplisit", () => {
    const cfg = bacaKonfigurasi({
      NODE_ENV: "development",
      PORT: "3015",
      JWT_SECRET: secretValid,
      CORS_ORIGIN: "http://localhost:5173,https://app.perpus.test",
    });

    assert.equal(cfg.port, 3015);
    assert.deepEqual(cfg.corsOrigins, ["http://localhost:5173", "https://app.perpus.test"]);
    assert.equal(Object.isFrozen(cfg), true);
  });

  it("melaporkan seluruh masalah sekaligus pada KonfigurasiError saat production tidak lengkap", () => {
    assert.throws(
      () =>
        bacaKonfigurasi({
          NODE_ENV: "production",
          PORT: "70000",
          JWT_SECRET: "pendek",
          DATABASE_URL: "",
          CORS_ORIGIN: "",
        }),
      (err: unknown) => {
        assert.ok(err instanceof KonfigurasiError);
        assert.ok(err.masalah.length >= 4);
        assert.ok(err.masalah.some((m) => m.includes("DATABASE_URL")));
        assert.ok(err.masalah.some((m) => m.includes("PORT")));
        assert.ok(err.masalah.some((m) => m.includes("JWT_SECRET")));
        assert.ok(err.masalah.some((m) => m.includes("CORS_ORIGIN")));
        return true;
      }
    );
  });

  it("menyamarkan kredensial akun pada DATABASE_URL tanpa mengubah format non-kredensial", () => {
    assert.equal(
      samarkanDatabaseUrl("postgresql://admin:rahasia123@db.host:5432/perpus"),
      "postgresql://***@db.host:5432/perpus"
    );
    assert.equal(samarkanDatabaseUrl("file:./prisma/dev.db"), "file:./prisma/dev.db");
  });
});
