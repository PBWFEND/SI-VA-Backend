/**
 * Latihan 3 P12 (§17.3):
 * Membandingkan keluaran log LOG_LEVEL=warn vs LOG_LEVEL=debug.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createLogger } from "../../Tugas-Ketahanan-Operasional/src/logger/logger.ts";

describe("P12 Latihan 3 — Perbandingan LOG_LEVEL=warn vs LOG_LEVEL=debug", () => {
  it("LOG_LEVEL=warn menyembunyikan debug dan info, LOG_LEVEL=debug mencetak semuanya", () => {
    const warnLines: string[] = [];
    const debugLines: string[] = [];

    const warnLogger = createLogger("warn", (line) => warnLines.push(line));
    const debugLogger = createLogger("debug", (line) => debugLines.push(line));

    for (const lg of [warnLogger, debugLogger]) {
      lg.debug("detail query");
      lg.info("request masuk");
      lg.warn("ambang lambat");
      lg.error("gagal db");
    }

    assert.equal(warnLines.length, 2);
    assert.equal(debugLines.length, 4);
    assert.deepEqual(warnLines.map((l) => JSON.parse(l).level), ["warn", "error"]);
    assert.deepEqual(debugLines.map((l) => JSON.parse(l).level), ["debug", "info", "warn", "error"]);
  });
});
