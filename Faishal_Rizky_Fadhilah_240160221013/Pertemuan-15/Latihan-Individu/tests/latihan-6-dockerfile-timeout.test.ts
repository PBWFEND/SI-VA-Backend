/**
 * Latihan 6 P15 (§19.6):
 * Memverifikasi struktur Dockerfile multi-stage (npm ci, npm prune --omit=dev, USER node, HEALTHCHECK)
 * serta memvalidasi konfigurasi BATAS_TUTUP_MS=1.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bacaKonfigurasi } from "../../Tugas-Finalisasi-dan-Deployment/src/config/env.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dockerfilePath = path.resolve(__dirname, "../../Tugas-Finalisasi-dan-Deployment/Dockerfile");

describe("P15 Latihan 6 — Dockerfile Multi-Stage & Risiko BATAS_TUTUP_MS=1", () => {
  it("Dockerfile memuat npm ci, npm prune --omit=dev, USER node, dan HEALTHCHECK", () => {
    const df = readFileSync(dockerfilePath, "utf8");
    assert.ok(df.includes("npm ci"));
    assert.ok(df.includes("npm prune --omit=dev"));
    assert.ok(df.includes("USER node"));
    assert.ok(df.includes("HEALTHCHECK"));
  });

  it("BATAS_TUTUP_MS=1 diterima oleh parser tetapi berisiko memutus request lambat (>1ms)", () => {
    const cfg = bacaKonfigurasi({ BATAS_TUTUP_MS: "1" });
    assert.equal(cfg.batasTutupMs, 1);
  });
});
