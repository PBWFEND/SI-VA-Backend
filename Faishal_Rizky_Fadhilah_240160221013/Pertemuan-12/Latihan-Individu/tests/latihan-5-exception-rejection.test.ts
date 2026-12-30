/**
 * Latihan 5 P12 (§17.5):
 * Demonstrasi dan pengujian perilaku uncaughtException (exit non-zero) vs unhandledRejection
 * menggunakan child process agar tidak mengganggu proses utama.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

describe("P12 Latihan 5 — Demonstrasi uncaughtException vs unhandledRejection", () => {
  it("uncaughtException menghentikan proses dengan exit code 1", () => {
    const res = spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `process.on('uncaughtException', (err) => { console.log(JSON.stringify({ event: 'uncaughtException', msg: err.message })); process.exit(1); }); throw new Error('state rusak');`,
      ],
      { encoding: "utf8" }
    );
    assert.equal(res.status, 1);
    assert.equal(JSON.parse(res.stdout.trim()).event, "uncaughtException");
  });

  it("unhandledRejection dapat dicatat tanpa selalu memutus proses", () => {
    const res = spawnSync(
      process.execPath,
      [
        "--input-type=module",
        "-e",
        `process.on('unhandledRejection', (err) => { console.log(JSON.stringify({ event: 'unhandledRejection', msg: err.message })); }); Promise.reject(new Error('gagal async')); setTimeout(() => { console.log('ALIVE'); process.exit(0); }, 50);`,
      ],
      { encoding: "utf8" }
    );
    assert.equal(res.status, 0);
    assert.ok(res.stdout.includes("unhandledRejection"));
    assert.ok(res.stdout.includes("ALIVE"));
  });
});
