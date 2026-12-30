/**
 * Latihan 6 P13 (§19.6):
 * Menjalankan suite test dua kali berturut-turut via spawnSync dan memverifikasi hasil deterministik.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const targetTest = path.resolve(__dirname, "./latihan-1-delete-buku.test.ts");

describe("P13 Latihan 6 — Eksekusi Berulang & Determinisme", () => {
  it("dua eksekusi berturut-turut keduanya lulus dengan exit code 0", () => {
    const cleanEnv = { ...process.env };
    delete cleanEnv.NODE_TEST_CONTEXT;

    const r1 = spawnSync(
      process.execPath,
      ["--test", "--test-reporter=spec", "--experimental-strip-types", targetTest],
      { env: cleanEnv, encoding: "utf8" }
    );
    const r2 = spawnSync(
      process.execPath,
      ["--test", "--test-reporter=spec", "--experimental-strip-types", targetTest],
      { env: cleanEnv, encoding: "utf8" }
    );
    assert.equal(r1.status, 0);
    assert.equal(r2.status, 0);
    assert.match(r1.stdout, /fail 0/);
    assert.match(r2.stdout, /fail 0/);
  });
});
