/**
 * Latihan 2 P15 (§19.2):
 * Membuktikan preflight NODE_ENV=production gagal ketika berkas dist/server.js belum ada.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const preflightScript = path.resolve(__dirname, "../../Tugas-Finalisasi-dan-Deployment/scripts/preflight.ts");

describe("P15 Latihan 2 — Preflight gagal saat dist/server.js tidak ada", () => {
  it("melaporkan pesan dist/server.js belum tersedia dan exit code 1", () => {
    const res = spawnSync(process.execPath, ["--experimental-strip-types", preflightScript], {
      env: {
        ...process.env,
        NODE_ENV: "production",
        DATABASE_URL: "file:./prisma/dev.db",
        CORS_ORIGIN: "https://app.example.com",
      },
      encoding: "utf8",
    });
    assert.equal(res.status, 1);
    assert.ok(res.stderr.includes("dist/server.js"));
  });
});
