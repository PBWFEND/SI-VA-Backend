/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaPort } from "../../src/config/env.ts";

describe("bacaPort", () => {
  it("mengembalikan 3015 sebagai default", () => {
    assert.equal(bacaPort({}), 3015);
  });
  it("menolak PORT bukan angka", () => {
    assert.throws(() => bacaPort({ PORT: "abc" }));
  });
});
