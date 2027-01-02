import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi, KonfigurasiError } from "../../src/config/env.js";

describe("Latihan Individu P15", () => {
  it("menolak PORT=70000", () => {
    assert.throws(() => bacaKonfigurasi({ PORT: "70000" }), KonfigurasiError);
  });

  it("membaca CORS_ORIGIN dengan nilai bawaan *", () => {
    const cfg = bacaKonfigurasi({});
    assert.equal(cfg.corsOrigin, "*");
    const custom = bacaKonfigurasi({ CORS_ORIGIN: "https://app.example.com" });
    assert.equal(custom.corsOrigin, "https://app.example.com");
  });
});
