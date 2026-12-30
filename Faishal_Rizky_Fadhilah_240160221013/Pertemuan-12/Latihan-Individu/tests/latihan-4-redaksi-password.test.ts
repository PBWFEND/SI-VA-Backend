/**
 * Latihan 4 P12 (§17.4):
 * Memastikan konteks log yang memuat field `password` (termasuk nested object) tertulis [REDACTED].
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createLogger } from "../../Tugas-Ketahanan-Operasional/src/logger/logger.ts";

describe("P12 Latihan 4 — Redaksi Password pada Log", () => {
  it("mengganti nilai password dan passwordHash menjadi [REDACTED]", () => {
    const lines: string[] = [];
    const logger = createLogger("info", (line) => lines.push(line));
    logger.info("login attempt", {
      email: "faishal@example.com",
      password: "PasswordSangatRahasia123",
      nested: { passwordHash: "scrypt$abc$def", authorization: "Bearer secret" },
    });

    assert.equal(lines.length, 1);
    const parsed = JSON.parse(lines[0]);
    assert.equal(parsed.password, "[REDACTED]");
    assert.equal(parsed.nested.passwordHash, "[REDACTED]");
    assert.equal(parsed.nested.authorization, "[REDACTED]");
    assert.ok(!lines[0].includes("PasswordSangatRahasia123"));
  });
});
