/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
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
