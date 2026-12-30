/**
 * Latihan 5 P15 (§19.5):
 * Memverifikasi variabel baru CORS_ORIGIN dibaca oleh bacaKonfigurasi dan tercantum di .env.example.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bacaKonfigurasi } from "../../Tugas-Finalisasi-dan-Deployment/src/config/env.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envExamplePath = path.resolve(__dirname, "../../Tugas-Finalisasi-dan-Deployment/.env.example");

describe("P15 Latihan 5 — Variabel CORS_ORIGIN", () => {
  it("dibaca di bacaKonfigurasi() dan wajib pada production", () => {
    const cfg = bacaKonfigurasi({ NODE_ENV: "production", DATABASE_URL: "file:./prisma/dev.db", CORS_ORIGIN: "https://si-va.example.com" });
    assert.equal(cfg.corsOrigin, "https://si-va.example.com");
    assert.throws(
      () => bacaKonfigurasi({ NODE_ENV: "production", DATABASE_URL: "file:./prisma/dev.db", CORS_ORIGIN: "" }),
      /CORS_ORIGIN wajib diisi/
    );
  });

  it("tercantum pada .env.example", () => {
    const content = readFileSync(envExamplePath, "utf8");
    assert.ok(content.includes("CORS_ORIGIN="));
  });
});
