/**
 * Latihan 1 P15 (§19.1):
 * Menjalankan scripts/preflight.ts tanpa NODE_ENV (development -> exit 0)
 * dan dengan NODE_ENV=production tanpa dist/env (exit 1).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const preflightScript = path.resolve(__dirname, "../../Tugas-Finalisasi-dan-Deployment/scripts/preflight.ts");

describe("P15 Latihan 1 — Preflight dev vs production", () => {
  it("tanpa NODE_ENV keluar dengan status 0, dengan NODE_ENV=production (tanpa env/dist) keluar dengan status 1", () => {
    const devEnv = { ...process.env };
    delete devEnv.NODE_ENV;
    const rDev = spawnSync(process.execPath, ["--experimental-strip-types", preflightScript], {
      env: devEnv,
      encoding: "utf8",
    });

    const prodEnv = { ...process.env, NODE_ENV: "production", DATABASE_URL: "", CORS_ORIGIN: "" };
    const rProd = spawnSync(process.execPath, ["--experimental-strip-types", preflightScript], {
      env: prodEnv,
      encoding: "utf8",
    });

    assert.equal(rDev.status, 0);
    assert.equal(JSON.parse(rDev.stdout.trim()).status, "ok");
    assert.equal(rProd.status, 1);
    assert.ok(rProd.stderr.includes("[PREFLIGHT GAGAL]"));
  });
});
