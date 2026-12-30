/**
 * Latihan 6 P12 (§17.6):
 * Menguji nilai environment yang salah dan memverifikasi pesan error yang muncul saat startup.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bacaKonfigurasi } from "../../Tugas-Ketahanan-Operasional/src/config/env.ts";

describe("P12 Latihan 6 — Validasi Nilai Environment Salah", () => {
  it("menampilkan pesan error lengkap saat PORT, LOG_LEVEL, dan SHUTDOWN_TIMEOUT_MS salah", () => {
    assert.throws(
      () => bacaKonfigurasi({ PORT: "99999", LOG_LEVEL: "trace", SHUTDOWN_TIMEOUT_MS: "5" }),
      (err: unknown) => {
        const msg = err instanceof Error ? err.message : "";
        return (
          msg.includes("PORT tidak valid") &&
          msg.includes("LOG_LEVEL tidak valid") &&
          msg.includes("SHUTDOWN_TIMEOUT_MS tidak valid")
        );
      }
    );
  });
});
